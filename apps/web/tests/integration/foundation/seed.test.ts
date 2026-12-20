import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sql } from 'drizzle-orm';
import { afterAll, describe, expect, it } from 'vitest';
import { createAuth } from '@/server/auth/auth';
import { createDb, type Db } from '@/server/db/client';
import { migrateDb } from '@/server/db/migrate';
import * as schema from '@/server/db/schema';
import { seed } from '@/server/seed/seed';
import { localDateString, startOfLocalDay } from '@/server/time';

const TZ = 'Europe/Prague';
const dir = mkdtempSync(join(tmpdir(), 'jstalk-seed-'));
const dbs: Db[] = [];

function freshDb(): Db {
  const db = createDb(join(dir, `seed-${dbs.length}.db`));
  migrateDb(db);
  dbs.push(db);
  return db;
}

afterAll(() => {
  for (const db of dbs) db.$client.close();
  rmSync(dir, { recursive: true, force: true });
});

const counts = (db: Db) =>
  Object.fromEntries(
    ['user', 'account', 'customers', 'calls', 'cases', 'case_events', 'sequence'].map((table) => [
      table,
      db.get<{ n: number }>(sql.raw(`SELECT count(*) AS n FROM ${table}`)).n,
    ]),
  );

// 12:00 local (CET, UTC+1) on 21 Dec 2026
const noon = Date.UTC(2026, 11, 21, 11, 0, 0);

describe('seed', () => {
  it('AC3 · loads the rows of section 2.7 into an empty database', async () => {
    const db = freshDb();
    const result = await seed({ db, now: noon, timeZone: TZ, auth: createAuth(db) });
    expect(result).toEqual({ seeded: true });

    const users = db.select().from(schema.user).all();
    expect(users.map((u) => u.name).sort()).toEqual(['Eva Nováková', 'Tomáš Svoboda']);
    const eva = users.find((u) => u.email === 'eva@jstalk.test')!;
    const tomas = users.find((u) => u.email === 'tomas@jstalk.test')!;

    const customers = db.select().from(schema.customers).all();
    expect(customers).toHaveLength(4);
    const byPhone = (phone: string) => customers.find((c) => c.phoneNumber === phone)!;
    const anna = byPhone('+48601234567');
    const petr = byPhone('+420602345678');
    const marek = byPhone('+48698111222');
    const ola = byPhone('+48733444555');

    const calls = db.select().from(schema.calls).all();
    expect(calls).toHaveLength(7);
    const callsOf = (id: string) => calls.filter((c) => c.customerId === id);
    expect(callsOf(anna.id).map((c) => c.type)).toEqual(['missed', 'missed', 'missed']);
    expect(
      callsOf(petr.id)
        .map((c) => c.type)
        .sort(),
    ).toEqual(['answered', 'missed']);
    expect(callsOf(marek.id).map((c) => c.type)).toEqual(['answered']);
    expect(callsOf(ola.id).map((c) => c.type)).toEqual(['answered']);

    const cases = db.select().from(schema.cases).all();
    expect(cases).toHaveLength(3);
    expect(cases.every((c) => c.closedAt === null)).toBe(true);
    const caseOf = (customerId: string) => cases.find((c) => c.customerId === customerId)!;
    const annaCase = caseOf(anna.id);
    const petrCase = caseOf(petr.id);
    const olaCase = caseOf(ola.id);
    expect(cases.find((c) => c.customerId === marek.id)).toBeUndefined();

    expect(annaCase).toMatchObject({ openReason: 'missed', ownerId: null });
    expect(petrCase).toMatchObject({ openReason: 'missed', ownerId: eva.id });
    expect(olaCase).toMatchObject({ openReason: 'promise', ownerId: tomas.id });

    // Calls linked to a case: Anna's 3 and Petr's 2; Marek's and Ola's call have none (R5).
    expect(calls.filter((c) => c.caseId !== null)).toHaveLength(5);
    expect(callsOf(anna.id).every((c) => c.caseId === annaCase.id)).toBe(true);
    expect(callsOf(petr.id).every((c) => c.caseId === petrCase.id)).toBe(true);
    expect(callsOf(marek.id)[0]!.caseId).toBeNull();
    expect(callsOf(ola.id)[0]!.caseId).toBeNull();

    const petrAnswered = callsOf(petr.id).find((c) => c.type === 'answered')!;
    expect(petrAnswered).toMatchObject({
      durationSeconds: 18,
      operatorId: eva.id,
      note: 'call me in 15 min',
    });
    expect(callsOf(marek.id)[0]).toMatchObject({
      durationSeconds: 120,
      operatorId: tomas.id,
      note: 'delivery date confirmed',
    });
    expect(callsOf(ola.id)[0]).toMatchObject({ durationSeconds: 180, operatorId: tomas.id });

    // waiting since = the first missed call, or the promise time (R2)
    const annaFirst = Math.min(...callsOf(anna.id).map((c) => c.startedAt));
    expect(annaCase.openedAt).toBe(annaFirst);
    const petrMissed = callsOf(petr.id).find((c) => c.type === 'missed')!;
    expect(petrCase.openedAt).toBe(petrMissed.startedAt);

    const events = db.select().from(schema.caseEvents).all();
    const eventsOf = (caseId: string) =>
      events.filter((e) => e.caseId === caseId).sort((a, b) => a.seq - b.seq);

    const annaEvents = eventsOf(annaCase.id);
    expect(annaEvents.map((e) => e.type)).toEqual(['opened', 'call_joined', 'call_joined']);
    expect(annaEvents.every((e) => e.operatorId === null)).toBe(true);
    const annaCalls = callsOf(anna.id).sort((a, b) => a.seq - b.seq);
    annaEvents.forEach((e, i) => {
      expect(e.callId).toBe(annaCalls[i]!.id);
      expect(e.createdAt).toBe(annaCalls[i]!.startedAt);
    });

    const petrEvents = eventsOf(petrCase.id);
    expect(petrEvents.map((e) => e.type)).toEqual(['opened', 'taken']);
    expect(petrEvents[0]).toMatchObject({
      operatorId: null,
      callId: petrMissed.id,
      createdAt: petrMissed.startedAt,
    });
    expect(petrEvents[1]).toMatchObject({ operatorId: eva.id, callId: null });
    expect(petrEvents[1]!.createdAt).toBeGreaterThan(petrMissed.startedAt);
    expect(petrEvents[1]!.createdAt).toBeLessThan(petrAnswered.startedAt);

    const olaEvents = eventsOf(olaCase.id);
    expect(olaEvents.map((e) => e.type)).toEqual(['opened', 'promise']);
    expect(olaEvents.every((e) => e.operatorId === tomas.id)).toBe(true);
    expect(olaEvents[1]!.text).toBe('check whether the fabric sample is in stock, by tomorrow');
    expect(olaEvents[0]!.createdAt).toBe(olaCase.openedAt);
    expect(olaCase.openedAt - callsOf(ola.id)[0]!.startedAt).toBe(60_000);
    expect(events).toHaveLength(7);

    // seq: unique, and a call-caused event comes after its call (R40)
    const seqs = [...calls.map((c) => c.seq), ...events.map((e) => e.seq)];
    expect(new Set(seqs).size).toBe(seqs.length);
    for (const e of events.filter((e) => e.callId !== null)) {
      expect(e.seq).toBeGreaterThan(calls.find((c) => c.id === e.callId)!.seq);
    }
    expect(db.select().from(schema.sequence).get()!.value).toBe(seqs.length);

    // all calls fall within today (R30) and before now
    const midnight = startOfLocalDay(noon, TZ);
    for (const c of calls) {
      expect(c.startedAt).toBeGreaterThanOrEqual(midnight);
      expect(c.startedAt).toBeLessThanOrEqual(noon);
    }
  });

  it('AC3 · stays within today, in order, 30 minutes after local midnight', async () => {
    const db = freshDb();
    const midnight = startOfLocalDay(noon, TZ);
    const now = midnight + 30 * 60_000;
    await seed({ db, now, timeZone: TZ, auth: createAuth(db) });

    const calls = db
      .select()
      .from(schema.calls)
      .all()
      .sort((a, b) => a.seq - b.seq);
    expect(calls).toHaveLength(7);
    for (const c of calls) {
      expect(c.startedAt).toBeGreaterThanOrEqual(midnight);
      expect(c.startedAt).toBeLessThanOrEqual(now);
      expect(localDateString(c.startedAt, TZ)).toBe(localDateString(now, TZ));
    }
    // order is kept
    const times = calls.map((c) => c.startedAt);
    expect(times).toEqual([...times].sort((a, b) => a - b));
    const events = db.select().from(schema.caseEvents).all();
    for (const e of events) expect(e.createdAt).toBeGreaterThanOrEqual(midnight);
  });

  it('AC2 · does nothing on a non-empty database', async () => {
    const db = freshDb();
    const auth = createAuth(db);
    await seed({ db, now: noon, timeZone: TZ, auth });
    const before = counts(db);

    const messages: string[] = [];
    const result = await seed({
      db,
      now: noon + 1000,
      timeZone: TZ,
      auth,
      log: (m) => messages.push(m),
    });

    expect(result).toMatchObject({ seeded: false });
    expect(messages.join(' ')).toContain('not empty');
    expect(counts(db)).toEqual(before);
    expect(before).toMatchObject({ user: 2, customers: 4, calls: 7, cases: 3, case_events: 7 });
  });
});

describe('seed failure', () => {
  it('leaves an empty database when the data transaction fails, so a retry works', async () => {
    const db = freshDb();
    // A customer with Anna's number makes the data transaction fail (unique phone number).
    db.insert(schema.customers)
      .values({ id: 'cus_clash', phoneNumber: '+48601234567', createdAt: 1 })
      .run();

    await expect(seed({ db, now: noon, timeZone: TZ, auth: createAuth(db) })).rejects.toThrow();
    expect(db.select().from(schema.user).all()).toEqual([]);
    expect(db.select().from(schema.account).all()).toEqual([]);
    expect(db.select().from(schema.calls).all()).toEqual([]);
    expect(db.select().from(schema.cases).all()).toEqual([]);

    db.delete(schema.customers).run();
    await expect(seed({ db, now: noon, timeZone: TZ, auth: createAuth(db) })).resolves.toEqual({
      seeded: true,
    });
  });
});

describe('time helpers', () => {
  it('finds local midnight across a DST change', () => {
    // Prague moved to summer time on 29 Mar 2026: midnight local is 23:00 UTC the day before
    const midnight = startOfLocalDay(Date.UTC(2026, 2, 29, 12, 0, 0), TZ);
    expect(new Date(midnight).toISOString()).toBe('2026-03-28T23:00:00.000Z');
    expect(new Date(startOfLocalDay(Date.UTC(2026, 11, 21, 11, 0, 0), TZ)).toISOString()).toBe(
      '2026-12-20T23:00:00.000Z',
    );
  });
});
