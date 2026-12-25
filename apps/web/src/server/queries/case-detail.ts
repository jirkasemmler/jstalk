import { and, desc, eq, inArray, isNotNull, sql } from 'drizzle-orm';
import type {
  AllowedActions,
  CaseDetail,
  CasePromise,
  LatestVoicemail,
  OperatorRef,
} from '@jstalk/contract';
import type { Db } from '../db/client';
import * as schema from '../db/schema';
import type { Tx } from '../db/sequence';
import { findOpenCase } from '../case-core/cases';
import { ApiError } from '../http/errors';

/** A database or a transaction handle, so the queries also run inside a write. */
export type DbLike = Db | Tx;

export interface CaseState {
  ownerId: string | null;
  closedAt: number | null;
}

export interface AllowedActionsContext {
  customerHasOpenCase: boolean;
  isLastClosedCase: boolean;
}

export const isoOf = (ms: number): string => new Date(ms).toISOString();

/** R27 · What the action endpoints would accept, as a pure function of the case and its customer. */
export function computeAllowedActions(
  caseState: CaseState,
  ctx: AllowedActionsContext,
): AllowedActions {
  if (caseState.closedAt === null) {
    return {
      take: caseState.ownerId === null,
      handOver: caseState.ownerId !== null,
      close: true,
      addNote: true,
      logPromise: true,
      reopen: false,
      callBack: true,
    };
  }
  return {
    take: false,
    handOver: false,
    close: false,
    addNote: false,
    logPromise: false,
    reopen: !ctx.customerHasOpenCase && ctx.isLastClosedCase,
    callBack: false,
  };
}

/** R23 · The customer's closed case with the latest `closedAt`; ties go to the higher `id`. */
export function findLastClosedCase(db: DbLike, customerId: string): schema.CaseRow | null {
  return (
    db
      .select()
      .from(schema.cases)
      .where(
        and(eq(schema.cases.customerId, customerId), sql`${schema.cases.closedAt} IS NOT NULL`),
      )
      .orderBy(desc(schema.cases.closedAt), desc(schema.cases.id))
      .limit(1)
      .get() ?? null
  );
}

/** Operators by id, as `OperatorRef`s. */
export function operatorRefs(db: DbLike, ids: Array<string | null>): Map<string, OperatorRef> {
  const wanted = [...new Set(ids.filter((id): id is string => id !== null))];
  if (wanted.length === 0) return new Map();
  const rows = db
    .select({ id: schema.user.id, name: schema.user.name })
    .from(schema.user)
    .where(inArray(schema.user.id, wanted))
    .all();
  return new Map(rows.map((row) => [row.id, row]));
}

function refOf(map: Map<string, OperatorRef>, id: string | null): OperatorRef | null {
  if (id === null) return null;
  return map.get(id) ?? null;
}

/** R20 · Number of incoming calls linked to the case, of any type. Call backs don't count. */
export function callCountOf(db: DbLike, caseId: string): number {
  return (
    db
      .select({ n: sql<number>`count(*)` })
      .from(schema.calls)
      .where(and(eq(schema.calls.caseId, caseId), eq(schema.calls.direction, 'incoming')))
      .get()?.n ?? 0
  );
}

/** R21 · The case's `promise` event with the highest `seq`, or null. */
export function latestPromiseOf(db: DbLike, caseId: string): CasePromise | null {
  const event = db
    .select()
    .from(schema.caseEvents)
    .where(and(eq(schema.caseEvents.caseId, caseId), eq(schema.caseEvents.type, 'promise')))
    .orderBy(desc(schema.caseEvents.seq))
    .limit(1)
    .get();
  if (!event) return null;
  const operator = refOf(operatorRefs(db, [event.operatorId]), event.operatorId);
  if (!operator) return null;
  return { text: event.text ?? '', operator, createdAt: isoOf(event.createdAt) };
}

/** 4.5 · The case's newest voicemail with a message: latest `startedAt`, then highest `seq`. */
export function latestVoicemailOf(db: DbLike, caseId: string): LatestVoicemail | null {
  const call = db
    .select()
    .from(schema.calls)
    .where(
      and(
        eq(schema.calls.caseId, caseId),
        eq(schema.calls.type, 'voicemail'),
        isNotNull(schema.calls.note),
      ),
    )
    .orderBy(desc(schema.calls.startedAt), desc(schema.calls.seq))
    .limit(1)
    .get();
  return call ? { text: call.note!, at: isoOf(call.startedAt) } : null;
}

/** Builds the `CaseDetail` of a case row. */
export function detailOfRow(db: DbLike, row: schema.CaseRow): CaseDetail {
  const open = findOpenCase(db, row.customerId);
  const ctx: AllowedActionsContext = {
    customerHasOpenCase: open !== null,
    isLastClosedCase:
      row.closedAt !== null && findLastClosedCase(db, row.customerId)?.id === row.id,
  };
  const operators = operatorRefs(db, [row.ownerId, row.closedById]);
  return {
    id: row.id,
    customerId: row.customerId,
    status: row.closedAt === null ? 'open' : 'closed',
    openReason: row.openReason,
    openedAt: isoOf(row.openedAt),
    owner: refOf(operators, row.ownerId),
    closedAt: row.closedAt === null ? null : isoOf(row.closedAt),
    closedBy: refOf(operators, row.closedById),
    outcome: row.outcome,
    callCount: callCountOf(db, row.id),
    latestPromise: latestPromiseOf(db, row.id),
    allowedActions: computeAllowedActions(row, ctx),
  };
}

/** One `CaseDetail` with owner, closer, call count, latest promise and allowed actions. */
export function loadCaseDetail(db: DbLike, caseId: string): CaseDetail {
  const row = db.select().from(schema.cases).where(eq(schema.cases.id, caseId)).get();
  if (!row) throw new ApiError('not_found', 'The case does not exist.');
  return detailOfRow(db, row);
}
