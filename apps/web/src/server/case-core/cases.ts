import { and, eq, isNull } from 'drizzle-orm';
import { newId } from '@/server/db/ids';
import { caseEvents, cases, customers, type CaseEventRow, type CaseRow } from '@/server/db/schema';
import type { Db } from '@/server/db/client';
import { nextSeq, type Tx } from '@/server/db/sequence';

/** R1 · Finds a customer by normalised number, or creates it on first sight. */
export function findOrCreateCustomer(tx: Tx, phoneNumber: string, now: number) {
  const existing = tx.select().from(customers).where(eq(customers.phoneNumber, phoneNumber)).get();
  if (existing) return existing;
  const row = { id: newId('cus'), phoneNumber, name: null, createdAt: now };
  tx.insert(customers).values(row).run();
  return row;
}

/** The customer's case with `closedAt` null, or null. Runs on the database or in a transaction. */
export function findOpenCase(db: Db | Tx, customerId: string): CaseRow | null {
  return (
    db
      .select()
      .from(cases)
      .where(and(eq(cases.customerId, customerId), isNull(cases.closedAt)))
      .get() ?? null
  );
}

export interface AppendCaseEventInput {
  caseId: string;
  type: CaseEventRow['type'];
  operatorId: string | null;
  targetOperatorId?: string | null;
  callId?: string | null;
  text?: string | null;
  createdAt: number;
}

/** Inserts one `case_events` row with the next `seq` (R40). */
export function appendCaseEvent(tx: Tx, input: AppendCaseEventInput): CaseEventRow {
  const row: CaseEventRow = {
    id: newId('evt'),
    seq: nextSeq(tx),
    caseId: input.caseId,
    type: input.type,
    operatorId: input.operatorId,
    targetOperatorId: input.targetOperatorId ?? null,
    callId: input.callId ?? null,
    text: input.text ?? null,
    createdAt: input.createdAt,
  };
  tx.insert(caseEvents).values(row).run();
  return row;
}

export interface OpenCaseInput {
  customerId: string;
  openReason: CaseRow['openReason'];
  openedAt: number;
  ownerId: string | null;
  /** The operator on the `opened` event; null for a case opened by a call. */
  operatorId: string | null;
  callId?: string | null;
}

/** Inserts a case and its `opened` event (`createdAt` = `openedAt`). */
export function openCase(tx: Tx, input: OpenCaseInput): CaseRow {
  const row: CaseRow = {
    id: newId('case'),
    customerId: input.customerId,
    openReason: input.openReason,
    ownerId: input.ownerId,
    openedAt: input.openedAt,
    closedAt: null,
    closedById: null,
    outcome: null,
  };
  tx.insert(cases).values(row).run();
  appendCaseEvent(tx, {
    caseId: row.id,
    type: 'opened',
    operatorId: input.operatorId,
    callId: input.callId ?? null,
    createdAt: input.openedAt,
  });
  return row;
}

/** True when the error is the `cases_one_open_per_customer` unique index rejecting an insert (R41). */
export function isOpenCaseConflict(error: unknown): boolean {
  for (let e: unknown = error; e instanceof Error; e = e.cause) {
    const code = (e as { code?: unknown }).code;
    if (
      code === 'SQLITE_CONSTRAINT_UNIQUE' &&
      (/cases\.customer_id/.test(e.message) || e.message.includes('cases_one_open_per_customer'))
    ) {
      return true;
    }
  }
  return false;
}
