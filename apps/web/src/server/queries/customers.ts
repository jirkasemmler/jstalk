import { isNull, max } from 'drizzle-orm';
import type { CustomerListItem } from '@jstalk/contract';
import type { Db } from '../db/client';
import * as schema from '../db/schema';
import { isoOf } from './case-detail';

/** Ignores case and diacritics. `ł` has no Unicode decomposition, so it is replaced by hand. */
const fold = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('ł', 'l');

/** Spec 4.1 rule 3 · By name, or by the digits of the number when the text looks like one. */
function matcher(
  search: string,
): (customer: { name: string | null; phoneNumber: string }) => boolean {
  const name = fold(search);
  // The separators of contract rule R1. The pattern needs a digit, so `-` alone matches no number.
  const cleaned = search.replace(/[ \-./()]/g, '');
  const digits = /^\+?\d+$/.test(cleaned) ? cleaned.replace('+', '') : null;
  return (customer) =>
    // A lone combining accent folds to nothing, which every name would include.
    (name !== '' && customer.name !== null && fold(customer.name).includes(name)) ||
    (digits !== null && customer.phoneNumber.includes(digits));
}

/**
 * Every customer, most recent call first (ties by `id`), customers without a call last.
 * `search` is already trimmed; an empty one returns everybody. It is matched here and not in SQL,
 * because SQLite cannot ignore diacritics.
 */
export function listCustomers(db: Db, search = ''): CustomerListItem[] {
  const lastCalls = new Map(
    db
      .select({ customerId: schema.calls.customerId, startedAt: max(schema.calls.startedAt) })
      .from(schema.calls)
      .groupBy(schema.calls.customerId)
      .all()
      .map((r) => [r.customerId, r.startedAt]),
  );
  const waiting = new Set(
    db
      .select({ customerId: schema.cases.customerId })
      .from(schema.cases)
      .where(isNull(schema.cases.closedAt))
      .all()
      .map((r) => r.customerId),
  );
  const customers = db.select().from(schema.customers).all();
  const found = search === '' ? customers : customers.filter(matcher(search));

  const lastCallOf = (id: string) => lastCalls.get(id) ?? -Infinity;
  return found
    .sort((a, b) => {
      const [left, right] = [lastCallOf(a.id), lastCallOf(b.id)];
      if (left !== right) return left > right ? -1 : 1;
      return a.id < b.id ? -1 : 1;
    })
    .map((c) => {
      const lastCall = lastCalls.get(c.id);
      return {
        id: c.id,
        phoneNumber: c.phoneNumber,
        name: c.name,
        lastCallAt: lastCall == null ? null : isoOf(lastCall),
        hasOpenCase: waiting.has(c.id),
      };
    });
}
