import { eq } from 'drizzle-orm';
import type { CustomerResponse } from '@jstalk/contract';
import type { Db } from '../db/client';
import * as schema from '../db/schema';
import { ApiError } from '../http/errors';
import { findOpenCase } from '../case-core/cases';
import { detailOfRow, findLastClosedCase } from './case-detail';

export function loadCustomer(db: Db, customerId: string): CustomerResponse {
  const customer = db
    .select()
    .from(schema.customers)
    .where(eq(schema.customers.id, customerId))
    .get();
  if (!customer) throw new ApiError('not_found', 'The customer does not exist.');

  const open = findOpenCase(db, customerId);
  const lastClosed = findLastClosedCase(db, customerId);
  return {
    customer: { id: customer.id, phoneNumber: customer.phoneNumber, name: customer.name },
    openCase: open ? detailOfRow(db, open) : null,
    lastClosedCase: lastClosed ? detailOfRow(db, lastClosed) : null,
    // R27 · promise needs no open case (R8); R23 · reopen needs a last closed case.
    canLogPromise: open === null,
    canReopen: open === null && lastClosed !== null,
  };
}
