import { eq } from 'drizzle-orm';
import type { TimelineItem, TimelineResponse } from '@jstalk/contract';
import type { Db } from '../db/client';
import * as schema from '../db/schema';
import { ApiError } from '../http/errors';
import { findOpenCase } from '../case-core/cases';
import { isoOf, operatorRefs } from './case-detail';

/** R24 and R25 · The customer's calls and case events, newest first, split at the open case. */
export function loadTimeline(db: Db, customerId: string): TimelineResponse {
  const customer = db
    .select({ id: schema.customers.id })
    .from(schema.customers)
    .where(eq(schema.customers.id, customerId))
    .get();
  if (!customer) throw new ApiError('not_found', 'The customer does not exist.');

  const open = findOpenCase(db, customerId);
  const calls = db.select().from(schema.calls).where(eq(schema.calls.customerId, customerId)).all();
  const events = db
    .select({ event: schema.caseEvents })
    .from(schema.caseEvents)
    .innerJoin(schema.cases, eq(schema.cases.id, schema.caseEvents.caseId))
    .where(eq(schema.cases.customerId, customerId))
    .all()
    .map((r) => r.event);

  const operators = operatorRefs(db, [
    ...calls.map((c) => c.operatorId),
    ...events.flatMap((e) => [e.operatorId, e.targetOperatorId]),
  ]);
  const ref = (id: string | null) => (id ? (operators.get(id) ?? null) : null);

  const sortable: Array<{ at: number; seq: number; item: TimelineItem }> = [];

  for (const call of calls) {
    const inOpenCase =
      open !== null &&
      (call.caseId === open.id || (call.caseId === null && call.startedAt >= open.openedAt));
    sortable.push({
      at: call.startedAt,
      seq: call.seq,
      item: {
        kind: 'call',
        id: call.id,
        at: isoOf(call.startedAt),
        caseId: call.caseId,
        section: inOpenCase ? 'open_case' : 'earlier',
        call: {
          direction: call.direction,
          type: call.type,
          durationSeconds: call.durationSeconds,
          operator: ref(call.operatorId),
          note: call.note,
        },
      },
    });
  }

  for (const event of events) {
    sortable.push({
      at: event.createdAt,
      seq: event.seq,
      item: {
        kind: 'event',
        id: event.id,
        at: isoOf(event.createdAt),
        caseId: event.caseId,
        section: open !== null && event.caseId === open.id ? 'open_case' : 'earlier',
        event: {
          type: event.type,
          operator: ref(event.operatorId),
          targetOperator: ref(event.targetOperatorId),
          callId: event.callId,
          text: event.text,
        },
      },
    });
  }

  sortable.sort((a, b) => b.at - a.at || b.seq - a.seq);
  return { openCaseId: open?.id ?? null, items: sortable.map((s) => s.item) };
}
