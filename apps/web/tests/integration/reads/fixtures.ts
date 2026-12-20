import { getDb } from '@/server/db/client';
import { newId } from '@/server/db/ids';
import * as schema from '@/server/db/schema';
import { nextSeq } from '@/server/db/sequence';
import { createOperator } from '../../helpers';

type Events = (typeof schema.caseEvents.$inferInsert)['type'];

let counter = 0;

/** Writes the rows R3-R14 would write, directly, so the read tests do not depend on 2.1.1 or 2.1.2. */
export const fixtures = {
  async operator(name: string, email = `op${++counter}@jstalk.test`) {
    return createOperator(name, email, 'operator-pass-1');
  },

  customer(name: string | null = null) {
    const id = newId('cus');
    getDb()
      .insert(schema.customers)
      .values({ id, phoneNumber: `+4200${String(++counter).padStart(8, '0')}`, name, createdAt: 0 })
      .run();
    return id;
  },

  case(c: {
    customerId: string;
    openedAt: number;
    openReason?: 'missed' | 'voicemail' | 'promise';
    ownerId?: string | null;
    closedAt?: number | null;
    closedById?: string | null;
    outcome?: string | null;
    id?: string;
  }) {
    const id = c.id ?? newId('case');
    getDb()
      .insert(schema.cases)
      .values({
        id,
        customerId: c.customerId,
        openReason: c.openReason ?? 'missed',
        ownerId: c.ownerId ?? null,
        openedAt: c.openedAt,
        closedAt: c.closedAt ?? null,
        closedById: c.closedById ?? null,
        outcome: c.outcome ?? null,
      })
      .run();
    return id;
  },

  call(c: {
    customerId: string;
    type: 'answered' | 'missed' | 'voicemail';
    startedAt: number;
    caseId?: string | null;
    operatorId?: string;
    durationSeconds?: number;
    note?: string;
  }) {
    const id = newId('call');
    getDb()
      .insert(schema.calls)
      .values({
        id,
        seq: nextSeq(getDb()),
        customerId: c.customerId,
        type: c.type,
        startedAt: c.startedAt,
        durationSeconds: c.type === 'answered' ? (c.durationSeconds ?? 0) : null,
        operatorId: c.type === 'answered' ? c.operatorId! : null,
        note: c.type === 'answered' ? (c.note ?? null) : null,
        caseId: c.caseId ?? null,
        createdAt: c.startedAt,
      })
      .run();
    return id;
  },

  event(e: {
    caseId: string;
    type: Events;
    createdAt: number;
    operatorId?: string;
    targetOperatorId?: string;
    callId?: string;
    text?: string;
  }) {
    const id = newId('evt');
    getDb()
      .insert(schema.caseEvents)
      .values({
        id,
        seq: nextSeq(getDb()),
        caseId: e.caseId,
        type: e.type,
        operatorId: e.operatorId ?? null,
        targetOperatorId: e.targetOperatorId ?? null,
        callId: e.callId ?? null,
        text: e.text ?? null,
        createdAt: e.createdAt,
      })
      .run();
    return id;
  },
};
