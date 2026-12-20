import { eq } from 'drizzle-orm';
import { getDb } from '@/server/db/client';
import { openCase } from '@/server/case-core';
import { cases, customers } from '@/server/db/schema';
import { newId } from '@/server/db/ids';
import { writeTransaction } from '@/server/db/sequence';

/** Inserts a customer, with a case closed at `closedAt` (close belongs to 2.1.2). */
export function insertClosedCase(phoneNumber: string, openedAt: number, closedAt: number) {
  return writeTransaction(getDb(), (tx) => {
    const customer = { id: newId('cus'), phoneNumber, name: null, createdAt: openedAt };
    tx.insert(customers).values(customer).run();
    const row = openCase(tx, {
      customerId: customer.id,
      openReason: 'missed',
      openedAt,
      ownerId: null,
      operatorId: null,
    });
    tx.update(cases).set({ closedAt }).where(eq(cases.id, row.id)).run();
    return { customerId: customer.id, caseId: row.id };
  });
}

/** Sets a case's owner directly (take belongs to 2.1.2). */
export function setOwner(caseId: string, ownerId: string) {
  getDb().update(cases).set({ ownerId }).where(eq(cases.id, caseId)).run();
}
