import { and, eq, isNull } from 'drizzle-orm';
import type { CallBackRequest, CaseResponse } from '@jstalk/contract';
import { appendCaseEvent, findOpenCase, isOpenCaseConflict, openCase } from '@/server/case-core';
import type { Db } from '@/server/db/client';
import { newId } from '@/server/db/ids';
import { calls, cases, customers, user, type CaseRow } from '@/server/db/schema';
import { nextSeq, writeTransaction, type Tx } from '@/server/db/sequence';
import { ApiError } from '@/server/http/errors';
import { findLastClosedCase, loadCaseDetail } from '@/server/queries/case-detail';

/** The signed-in operator who acts. */
export interface ActingOperator {
  id: string;
}

export interface CaseActionDeps {
  /** Replaceable in tests, to force the R8 index conflict. */
  openCase: typeof openCase;
}

const defaultDeps: CaseActionDeps = { openCase };

/** 404 for an unknown case, 409 `case_closed` for a closed one (the shared first checks). */
function loadCase(tx: Tx, caseId: string): CaseRow {
  const row = tx.select().from(cases).where(eq(cases.id, caseId)).get();
  if (!row) throw new ApiError('not_found', 'The case does not exist.');
  return row;
}

function loadOpenCase(tx: Tx, caseId: string): CaseRow {
  const row = loadCase(tx, caseId);
  if (row.closedAt !== null) throw new ApiError('case_closed', 'The case is closed.');
  return row;
}

const respond = (tx: Tx, caseId: string): CaseResponse => ({ case: loadCaseDetail(tx, caseId) });

/** Sets the owner of an unowned case; false when someone else got there first (R10). */
function claim(tx: Tx, caseId: string, operatorId: string): boolean {
  const updated = tx
    .update(cases)
    .set({ ownerId: operatorId })
    .where(and(eq(cases.id, caseId), isNull(cases.ownerId)))
    .returning({ id: cases.id })
    .all();
  return updated.length === 1;
}

/** An operator who promises or calls back on an unowned case becomes its owner first (R9). */
function takeIfUnowned(tx: Tx, row: CaseRow, operatorId: string, now: number) {
  if (row.ownerId === null && claim(tx, row.id, operatorId)) {
    appendCaseEvent(tx, { caseId: row.id, type: 'taken', operatorId, createdAt: now });
  }
}

/** R8 · Promise for a customer with no open case: opens a case owned by the operator. */
export function logCustomerPromise(
  db: Db,
  operator: ActingOperator,
  customerId: string,
  text: string,
  now: number,
  deps: CaseActionDeps = defaultDeps,
): CaseResponse {
  return writeTransaction(db, (tx) => {
    const customer = tx.select().from(customers).where(eq(customers.id, customerId)).get();
    if (!customer) throw new ApiError('not_found', 'The customer does not exist.');

    const alreadyOpen = (): ApiError | null => {
      const open = findOpenCase(tx, customerId);
      return open
        ? new ApiError('case_already_open', 'The customer already has an open case.', {
            caseId: open.id,
          })
        : null;
    };
    const early = alreadyOpen();
    if (early) throw early;

    let row: CaseRow;
    try {
      row = deps.openCase(tx, {
        customerId,
        openReason: 'promise',
        openedAt: now,
        ownerId: operator.id,
        operatorId: operator.id,
      });
    } catch (error) {
      // R41 · A concurrent writer opened a case between the check and the insert.
      if (!isOpenCaseConflict(error)) throw error;
      throw (
        alreadyOpen() ?? new ApiError('case_already_open', 'The customer already has an open case.')
      );
    }
    appendCaseEvent(tx, {
      caseId: row.id,
      type: 'promise',
      operatorId: operator.id,
      text,
      createdAt: now,
    });
    return respond(tx, row.id);
  });
}

/** R9 · Promise on an open case; an unowned case is taken first. */
export function logCasePromise(
  db: Db,
  operator: ActingOperator,
  caseId: string,
  text: string,
  now: number,
): CaseResponse {
  return writeTransaction(db, (tx) => {
    const row = loadOpenCase(tx, caseId);
    takeIfUnowned(tx, row, operator.id, now);
    appendCaseEvent(tx, {
      caseId: row.id,
      type: 'promise',
      operatorId: operator.id,
      text,
      createdAt: now,
    });
    return respond(tx, row.id);
  });
}

/**
 * Spec 4.3 · A simulated call to the waiting customer. It writes one outgoing call and never opens
 * or closes a case. The `seq` is taken after the `taken` event, so the call shows above it.
 */
export function recordCallBack(
  db: Db,
  operator: ActingOperator,
  caseId: string,
  { result, note }: CallBackRequest,
  now: number,
): CaseResponse {
  return writeTransaction(db, (tx) => {
    const row = loadOpenCase(tx, caseId);
    takeIfUnowned(tx, row, operator.id, now);
    tx.insert(calls)
      .values({
        id: newId('call'),
        seq: nextSeq(tx),
        customerId: row.customerId,
        direction: 'outgoing',
        type: result,
        startedAt: now,
        operatorId: operator.id,
        note: note ?? null,
        caseId: row.id,
        createdAt: now,
      })
      .run();
    return respond(tx, row.id);
  });
}

/** R10 · Take an unowned case. */
export function takeCase(db: Db, operator: ActingOperator, caseId: string, now: number) {
  return writeTransaction(db, (tx) => {
    const row = loadOpenCase(tx, caseId);
    if (row.ownerId !== null || !claim(tx, row.id, operator.id)) {
      throw new ApiError('case_already_owned', 'The case already has an owner.');
    }
    appendCaseEvent(tx, { caseId: row.id, type: 'taken', operatorId: operator.id, createdAt: now });
    return respond(tx, row.id);
  });
}

/** R11 · Note on an open case. */
export function addNote(
  db: Db,
  operator: ActingOperator,
  caseId: string,
  text: string,
  now: number,
) {
  return writeTransaction(db, (tx) => {
    const row = loadOpenCase(tx, caseId);
    appendCaseEvent(tx, {
      caseId: row.id,
      type: 'note',
      operatorId: operator.id,
      text,
      createdAt: now,
    });
    return respond(tx, row.id);
  });
}

/** R12 · Hand an owned case to another operator; the checks run in the contract's order. */
export function handOverCase(
  db: Db,
  operator: ActingOperator,
  caseId: string,
  targetId: string,
  now: number,
) {
  return writeTransaction(db, (tx) => {
    const row = loadOpenCase(tx, caseId);
    if (row.ownerId === null) {
      throw new ApiError('case_unowned', 'The case has no owner. Take it instead.');
    }
    const target = tx.select({ id: user.id }).from(user).where(eq(user.id, targetId)).get();
    if (!target) throw new ApiError('unknown_operator', 'No operator with this id exists.');
    if (target.id === operator.id) {
      throw new ApiError('handover_to_self', 'You cannot hand a case over to yourself.');
    }
    if (target.id === row.ownerId) {
      throw new ApiError('already_owner', 'This operator already owns the case.');
    }
    tx.update(cases).set({ ownerId: target.id }).where(eq(cases.id, row.id)).run();
    appendCaseEvent(tx, {
      caseId: row.id,
      type: 'handed_over',
      operatorId: operator.id,
      targetOperatorId: target.id,
      createdAt: now,
    });
    return respond(tx, row.id);
  });
}

/** R13 · Close a case. `outcome` arrives trimmed; empty is stored as null. */
export function closeCase(
  db: Db,
  operator: ActingOperator,
  caseId: string,
  outcome: string | undefined,
  now: number,
) {
  return writeTransaction(db, (tx) => {
    const row = loadOpenCase(tx, caseId);
    const text = outcome === undefined || outcome === '' ? null : outcome;
    tx.update(cases)
      .set({ closedAt: now, closedById: operator.id, outcome: text })
      .where(eq(cases.id, row.id))
      .run();
    appendCaseEvent(tx, {
      caseId: row.id,
      type: 'closed',
      operatorId: operator.id,
      text,
      createdAt: now,
    });
    return respond(tx, row.id);
  });
}

/** R14 · Reopen the customer's last closed case, when no other case is open. */
export function reopenCase(db: Db, operator: ActingOperator, caseId: string, now: number) {
  return writeTransaction(db, (tx) => {
    const row = loadCase(tx, caseId);
    if (row.closedAt === null) throw new ApiError('case_not_closed', 'The case is not closed.');
    const open = findOpenCase(tx, row.customerId);
    if (open) {
      throw new ApiError('other_case_open', 'The customer has another open case.', {
        caseId: open.id,
      });
    }
    if (findLastClosedCase(tx, row.customerId)?.id !== row.id) {
      throw new ApiError(
        'not_last_closed_case',
        "Only the customer's last closed case can reopen.",
      );
    }
    tx.update(cases)
      .set({ closedAt: null, closedById: null, outcome: null })
      .where(eq(cases.id, row.id))
      .run();
    appendCaseEvent(tx, {
      caseId: row.id,
      type: 'reopened',
      operatorId: operator.id,
      createdAt: now,
    });
    return respond(tx, row.id);
  });
}
