import { and, asc, eq, isNull, ne, isNotNull } from 'drizzle-orm';
import type { CaseListItem } from '@jstalk/contract';
import type { Db } from '../db/client';
import * as schema from '../db/schema';
import {
  callCountOf,
  computeAllowedActions,
  isoOf,
  latestPromiseOf,
  latestVoicemailOf,
  operatorRefs,
} from './case-detail';

export type OwnerFilter = 'me' | 'none' | 'others';

/** R22 · Open cases, longest wait first (`openedAt`, then `id`), optionally filtered by owner. */
export function listCases(db: Db, operatorId: string, owner?: OwnerFilter): CaseListItem[] {
  const filter =
    owner === 'none'
      ? isNull(schema.cases.ownerId)
      : owner === 'me'
        ? eq(schema.cases.ownerId, operatorId)
        : owner === 'others'
          ? and(isNotNull(schema.cases.ownerId), ne(schema.cases.ownerId, operatorId))
          : undefined;

  const rows = db
    .select({ case: schema.cases, customer: schema.customers })
    .from(schema.cases)
    .innerJoin(schema.customers, eq(schema.customers.id, schema.cases.customerId))
    .where(and(isNull(schema.cases.closedAt), filter))
    .orderBy(asc(schema.cases.openedAt), asc(schema.cases.id))
    .all();

  const operators = operatorRefs(
    db,
    rows.map((r) => r.case.ownerId),
  );
  return rows.map(({ case: c, customer }) => ({
    id: c.id,
    customer: { id: customer.id, phoneNumber: customer.phoneNumber, name: customer.name },
    waitingSince: isoOf(c.openedAt),
    callCount: callCountOf(db, c.id),
    latestPromise: latestPromiseOf(db, c.id),
    openReason: c.openReason,
    latestVoicemail: latestVoicemailOf(db, c.id),
    owner: c.ownerId ? (operators.get(c.ownerId) ?? null) : null,
    // An open case: the flags do not depend on the customer's other cases.
    allowedActions: computeAllowedActions(c, {
      customerHasOpenCase: true,
      isLastClosedCase: false,
    }),
  }));
}
