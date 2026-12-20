import { eq } from 'drizzle-orm';
import { createAuth, type Auth } from '../auth/auth';
import { getConfig } from '../config';
import type { Db } from '../db/client';
import { newId } from '../db/ids';
import * as schema from '../db/schema';
import { nextSeq, writeTransaction } from '../db/sequence';
import { startOfLocalDay } from '../time';
import { SEED_OPERATORS, SEED_PROMISE_TEXT } from './data';

const MINUTE = 60_000;
const WINDOW_MINUTES = 180;

export interface SeedOptions {
  db: Db;
  /** The current time, Unix milliseconds. Injectable for tests. */
  now?: number;
  timeZone?: string;
  auth?: Auth;
  log?: (message: string) => void;
}

export type SeedResult = { seeded: true } | { seeded: false; reason: string };

/**
 * Loads the demo data, only when the database is empty (no operators). Operators are created
 * through Better Auth's sign-up API; the rest follows R3-R5, R8 and R10 exactly, so it matches
 * what the case logic will write. All calls happen today, in the 3 hours before `now`, compressed
 * into the time since local midnight when that is shorter.
 */
export async function seed(options: SeedOptions): Promise<SeedResult> {
  const { db } = options;
  const now = options.now ?? Date.now();
  const timeZone = options.timeZone ?? getConfig().appTimeZone;
  const log = options.log ?? (() => {});

  if (db.select({ id: schema.user.id }).from(schema.user).limit(1).get()) {
    const reason = 'The database is not empty, so the seed was skipped.';
    log(reason);
    return { seeded: false, reason };
  }

  // Operators first, through the real sign-up, so the passwords are hashed as for real operators.
  const auth = options.auth ?? createAuth(db);
  for (const operator of SEED_OPERATORS) {
    await auth.api.signUpEmail({ body: { ...operator } });
  }
  const operatorId = (email: string) => {
    const row = db
      .select({ id: schema.user.id })
      .from(schema.user)
      .where(eq(schema.user.email, email))
      .get();
    if (!row) throw new Error(`Seed operator ${email} was not created.`);
    return row.id;
  };
  const eva = operatorId('eva@jstalk.test');
  const tomas = operatorId('tomas@jstalk.test');

  // Map a minute (0..180) of the script onto the real window ending shortly before `now`.
  const sinceMidnight = now - startOfLocalDay(now, timeZone);
  const span = Math.min(WINDOW_MINUTES * MINUTE, sinceMidnight);
  const windowStart = now - span;
  const at = (minute: number) => Math.round(windowStart + (minute / WINDOW_MINUTES) * span);

  try {
    writeTransaction(db, (tx) => {
      const addCustomer = (name: string, phoneNumber: string, createdAt: number) => {
        const id = newId('cus');
        tx.insert(schema.customers).values({ id, phoneNumber, name, createdAt }).run();
        return id;
      };
      const addCall = (call: {
        customerId: string;
        type: 'answered' | 'missed' | 'voicemail';
        startedAt: number;
        durationSeconds?: number;
        operatorId?: string;
        note?: string;
        caseId?: string;
      }) => {
        const id = newId('call');
        tx.insert(schema.calls)
          .values({
            id,
            seq: nextSeq(tx),
            customerId: call.customerId,
            type: call.type,
            startedAt: call.startedAt,
            durationSeconds: call.durationSeconds ?? null,
            operatorId: call.operatorId ?? null,
            note: call.note ?? null,
            caseId: call.caseId ?? null,
            createdAt: call.startedAt,
          })
          .run();
        return id;
      };
      const addCase = (c: {
        customerId: string;
        openReason: 'missed' | 'voicemail' | 'promise';
        ownerId?: string;
        openedAt: number;
      }) => {
        const id = newId('case');
        tx.insert(schema.cases)
          .values({ id, ownerId: null, ...c })
          .run();
        return id;
      };
      const addEvent = (e: {
        caseId: string;
        type: (typeof schema.caseEvents.$inferInsert)['type'];
        createdAt: number;
        operatorId?: string;
        callId?: string;
        text?: string;
      }) => {
        tx.insert(schema.caseEvents)
          .values({
            id: newId('evt'),
            seq: nextSeq(tx),
            caseId: e.caseId,
            type: e.type,
            operatorId: e.operatorId ?? null,
            targetOperatorId: null,
            callId: e.callId ?? null,
            text: e.text ?? null,
            createdAt: e.createdAt,
          })
          .run();
      };

      // Customers are created at their first call, in script order.
      const anna = addCustomer('Anna Kowalska', '+48601234567', at(5));
      const petr = addCustomer('Petr Dvořák', '+420602345678', at(20));
      const marek = addCustomer('Marek Novák', '+48698111222', at(60));
      const ola = addCustomer('Ola Wiśniewska', '+48733444555', at(120));

      // Anna: three missed calls, one case, nobody owns it (R3, R4).
      const annaCall1 = at(5);
      const annaCase = addCase({ customerId: anna, openReason: 'missed', openedAt: annaCall1 });
      const annaFirst = addCall({
        customerId: anna,
        type: 'missed',
        startedAt: annaCall1,
        caseId: annaCase,
      });
      addEvent({ caseId: annaCase, type: 'opened', createdAt: annaCall1, callId: annaFirst });

      // Petr: missed, Eva takes the case, then an answered call linked to the open case (R3, R10, R5).
      const petrMissedAt = at(20);
      const petrCase = addCase({ customerId: petr, openReason: 'missed', openedAt: petrMissedAt });
      const petrMissed = addCall({
        customerId: petr,
        type: 'missed',
        startedAt: petrMissedAt,
        caseId: petrCase,
      });
      addEvent({ caseId: petrCase, type: 'opened', createdAt: petrMissedAt, callId: petrMissed });
      tx.update(schema.cases).set({ ownerId: eva }).where(eq(schema.cases.id, petrCase)).run();
      addEvent({ caseId: petrCase, type: 'taken', createdAt: at(25), operatorId: eva });
      addCall({
        customerId: petr,
        type: 'answered',
        startedAt: at(30),
        durationSeconds: 18,
        operatorId: eva,
        note: 'call me in 15 min',
        caseId: petrCase,
      });

      // Anna's later missed calls join her case (R4). Rows are inserted in time order.
      const annaJoins = (minute: number) => {
        const startedAt = at(minute);
        const callId = addCall({ customerId: anna, type: 'missed', startedAt, caseId: annaCase });
        addEvent({ caseId: annaCase, type: 'call_joined', createdAt: startedAt, callId });
      };
      annaJoins(40);

      // Marek: solved on first touch, opens nothing (R5).
      addCall({
        customerId: marek,
        type: 'answered',
        startedAt: at(60),
        durationSeconds: 120,
        operatorId: tomas,
        note: 'delivery date confirmed',
      });

      annaJoins(95);

      // Ola: answered call with no case, then Tomáš logs a promise one minute later (R5, R8).
      addCall({
        customerId: ola,
        type: 'answered',
        startedAt: at(120),
        durationSeconds: 180,
        operatorId: tomas,
      });
      const promiseAt = at(121);
      const olaCase = addCase({
        customerId: ola,
        openReason: 'promise',
        ownerId: tomas,
        openedAt: promiseAt,
      });
      addEvent({ caseId: olaCase, type: 'opened', createdAt: promiseAt, operatorId: tomas });
      addEvent({
        caseId: olaCase,
        type: 'promise',
        createdAt: promiseAt,
        operatorId: tomas,
        text: SEED_PROMISE_TEXT,
      });
    });
  } catch (error) {
    // Atomic as a whole: the data rolled back, so remove the operators sign-up created.
    for (const { email } of SEED_OPERATORS) {
      db.delete(schema.user).where(eq(schema.user.email, email)).run();
    }
    throw error;
  }

  log('Seed loaded: 2 operators, 4 customers, 7 calls, 3 open cases.');
  return { seeded: true };
}
