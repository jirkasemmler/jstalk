import type { RecordCallRequest, RecordCallResponse } from '@jstalk/contract';
import { eq } from 'drizzle-orm';
import { ApiError } from '@/server/http/errors';
import type { Db } from '@/server/db/client';
import { newId } from '@/server/db/ids';
import { calls, user } from '@/server/db/schema';
import { nextSeq, writeTransaction } from '@/server/db/sequence';
import { decideCallEffect } from './effect';
import {
  appendCaseEvent,
  findOpenCase,
  findOrCreateCustomer,
  isOpenCaseConflict,
  openCase,
} from './cases';
import { normalisePhone } from './phone';

/** R7 · A `startedAt` further ahead of the server clock than this is rejected. */
export const MAX_FUTURE_START_MS = 5 * 60 * 1000;

export interface RecordCallDeps {
  /** Replaceable in tests, to force the R41 retry. */
  openCase: typeof openCase;
}

function invalid(path: string, message: string): ApiError {
  return new ApiError('validation_error', 'The body is not valid.', {
    issues: [{ code: 'custom', path: [path], message }],
  });
}

/**
 * R1-R7 and R41 for one call, in one immediate transaction. `now` is Unix milliseconds.
 * Throws `ApiError` (`validation_error`, `unknown_operator`); anything else rolls back as a 500.
 */
export function recordCall(
  db: Db,
  input: RecordCallRequest,
  now: number,
  deps: RecordCallDeps = { openCase },
): RecordCallResponse {
  const phoneNumber = normalisePhone(input.from);
  if (phoneNumber === null) throw invalid('from', 'Not a valid phone number.');

  const startedAt = input.startedAt === undefined ? now : Date.parse(input.startedAt);
  if (startedAt > now + MAX_FUTURE_START_MS) {
    throw invalid('startedAt', 'The call cannot start more than 5 minutes in the future.');
  }

  return writeTransaction(db, (tx) => {
    let operator: { id: string; name: string } | null = null;
    if (input.type === 'answered' && input.operatorId !== undefined) {
      operator =
        tx
          .select({ id: user.id, name: user.name })
          .from(user)
          .where(eq(user.id, input.operatorId))
          .get() ?? null;
      if (!operator) throw new ApiError('unknown_operator', 'No operator with this id exists.');
    }

    const customer = findOrCreateCustomer(tx, phoneNumber, now);
    const call = {
      id: newId('call'),
      seq: nextSeq(tx),
      customerId: customer.id,
      direction: 'incoming' as const,
      type: input.type,
      startedAt,
      durationSeconds: input.type === 'answered' ? input.durationSeconds : null,
      operatorId: operator?.id ?? null,
      note: input.type === 'missed' ? null : (input.note ?? null),
      caseId: null as string | null,
      createdAt: now,
    };
    tx.insert(calls).values(call).run();

    let openCaseRow = findOpenCase(tx, customer.id);
    let effect = decideCallEffect(input.type, openCaseRow);
    let caseId = openCaseRow?.id ?? null;

    if (effect === 'opened') {
      try {
        // A rejected insert fails only its own statement, so the transaction stays usable.
        caseId = deps.openCase(tx, {
          customerId: customer.id,
          openReason: input.type as 'missed' | 'voicemail',
          openedAt: startedAt,
          ownerId: null,
          operatorId: null,
          callId: call.id,
        }).id;
      } catch (error) {
        if (!isOpenCaseConflict(error)) throw error;
        // R41 · Someone opened a case between the check and the insert: join it.
        openCaseRow = findOpenCase(tx, customer.id);
        if (!openCaseRow) throw error;
        effect = 'joined';
        caseId = openCaseRow.id;
      }
    }
    if (effect === 'joined' && caseId) {
      appendCaseEvent(tx, {
        caseId,
        type: 'call_joined',
        operatorId: null,
        callId: call.id,
        createdAt: startedAt,
      });
    }
    if (caseId) {
      tx.update(calls).set({ caseId }).where(eq(calls.id, call.id)).run();
      call.caseId = caseId;
    }

    return {
      call: {
        id: call.id,
        customerId: customer.id,
        direction: call.direction,
        type: call.type,
        startedAt: new Date(startedAt).toISOString(),
        durationSeconds: call.durationSeconds,
        operator,
        note: call.note,
        caseId: call.caseId,
      },
      customer: { id: customer.id, phoneNumber: customer.phoneNumber, name: customer.name },
      caseEffect: effect,
      caseId,
    };
  });
}
