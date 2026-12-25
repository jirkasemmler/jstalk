import { eq } from 'drizzle-orm';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { getConfig } from '@/server/config';
import { getDb } from '@/server/db/client';
import { calls, caseEvents, cases, customers } from '@/server/db/schema';
import { apiKeyHeaders, createOperator, request, signIn } from '../../helpers';
import { insertClosedCase, setOwner } from './fixtures';

const NOW = Date.parse('2026-12-21T10:00:00.000Z');
const db = getDb();
let eva: { id: string; name: string };
let cookie: string;
let n = 0;
/** A fresh phone number per test, so tests do not share customers. */
const phone = () => `+4207000${String(++n).padStart(5, '0')}`;

const post = (body: unknown, extra: Record<string, unknown> = {}) =>
  request('POST', '/api/v1/calls', { headers: apiKeyHeaders(), body, ...extra });

const eventsOf = (caseId: string) =>
  db.select().from(caseEvents).where(eq(caseEvents.caseId, caseId)).all();
const openCases = (customerId: string) =>
  db
    .select()
    .from(cases)
    .where(eq(cases.customerId, customerId))
    .all()
    .filter((c) => c.closedAt === null);

beforeAll(async () => {
  eva = await createOperator('Eva Nováková', 'eva@jstalk.test', 'operator-pass-1');
  cookie = await signIn('eva@jstalk.test', 'operator-pass-1');
});

/** Only `Date` is faked, so the whole file runs at a fixed "now" (Q3 of the spec). */
function freeze(ms = NOW) {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(ms);
}

beforeEach(() => freeze());

afterEach(() => {
  vi.useRealTimers();
});

describe('phone numbers (R1)', () => {
  it('AC4 · one customer for differently formatted numbers', async () => {
    const a = await (await post({ type: 'missed', from: '+420 602 345 678' })).json();
    const b = await (await post({ type: 'missed', from: '+420-602-345-678' })).json();
    expect(a.customer.id).toBe(b.customer.id);
    expect(a.customer).toMatchObject({ phoneNumber: '+420602345678', name: null });
    expect(
      db.select().from(customers).where(eq(customers.phoneNumber, '+420602345678')).all(),
    ).toHaveLength(1);
  });

  it('AC5 · an invalid number is a 400 and writes nothing', async () => {
    const before = [customers, calls, cases].map((t) => db.select().from(t).all().length);
    const response = await post({ type: 'missed', from: 'call me' });
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.error.code).toBe('validation_error');
    expect(body.error.details.issues).toBeInstanceOf(Array);
    expect([customers, calls, cases].map((t) => db.select().from(t).all().length)).toEqual(before);
  });
});

describe('case effect (R3-R6)', () => {
  it.each(['missed', 'voicemail'] as const)('AC7 · a %s call opens a case', async (type) => {
    const startedAt = '2026-12-21T07:15:00.000Z';
    const response = await post({ type, from: phone(), startedAt });
    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body.caseEffect).toBe('opened');
    const [row] = db.select().from(cases).where(eq(cases.id, body.caseId)).all();
    expect(row).toMatchObject({
      openReason: type,
      ownerId: null,
      openedAt: Date.parse(startedAt),
      closedAt: null,
    });
    expect(body.call.caseId).toBe(body.caseId);
    const events = eventsOf(body.caseId);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      type: 'opened',
      operatorId: null,
      callId: body.call.id,
      createdAt: Date.parse(startedAt),
    });
    const [call] = db.select().from(calls).where(eq(calls.id, body.call.id)).all();
    expect(events[0]!.seq).toBeGreaterThan(call!.seq);
  });

  it('AC8 · a later call joins the open case and changes nothing on it', async () => {
    const from = phone();
    const first = await (
      await post({ type: 'missed', from, startedAt: '2026-12-21T07:00:00.000Z' })
    ).json();
    setOwner(first.caseId, eva.id);
    const startedAt = '2026-12-21T08:00:00.000Z';
    const body = await (await post({ type: 'voicemail', from, startedAt })).json();
    expect(body).toMatchObject({ caseEffect: 'joined', caseId: first.caseId });
    expect(body.call.caseId).toBe(first.caseId);
    const joined = eventsOf(first.caseId).filter((e) => e.type === 'call_joined');
    expect(joined).toHaveLength(1);
    expect(joined[0]).toMatchObject({
      operatorId: null,
      callId: body.call.id,
      createdAt: Date.parse(startedAt),
    });
    const [call] = db.select().from(calls).where(eq(calls.id, body.call.id)).all();
    expect(joined[0]!.seq).toBeGreaterThan(call!.seq);
    const [row] = db.select().from(cases).where(eq(cases.id, first.caseId)).all();
    expect(row).toMatchObject({
      ownerId: eva.id,
      openedAt: Date.parse('2026-12-21T07:00:00.000Z'),
      openReason: 'missed',
    });
    expect(openCases(first.customer.id)).toHaveLength(1);
  });

  it('AC9 · three missed calls make one case', async () => {
    const from = phone();
    const results = [];
    for (let i = 0; i < 3; i++) results.push(await (await post({ type: 'missed', from })).json());
    const caseId = results[0].caseId;
    expect(results.map((r) => r.caseEffect)).toEqual(['opened', 'joined', 'joined']);
    expect(results.every((r) => r.caseId === caseId && r.call.caseId === caseId)).toBe(true);
    const events = eventsOf(caseId);
    expect(events.filter((e) => e.type === 'opened')).toHaveLength(1);
    expect(events.filter((e) => e.type === 'call_joined')).toHaveLength(2);
  });

  it('AC10 · an answered call without an open case opens nothing', async () => {
    const body = await (
      await post({ type: 'answered', from: phone(), operatorId: eva.id, durationSeconds: 30 })
    ).json();
    expect(body).toMatchObject({ caseEffect: 'none', caseId: null });
    expect(body.call.caseId).toBeNull();
    expect(db.select().from(cases).where(eq(cases.customerId, body.customer.id)).all()).toEqual([]);
  });

  it('AC11 · an answered call lands in the open case without an event', async () => {
    const from = phone();
    const first = await (await post({ type: 'missed', from })).json();
    setOwner(first.caseId, eva.id);
    const body = await (
      await post({ type: 'answered', from, operatorId: eva.id, durationSeconds: 5 })
    ).json();
    expect(body).toMatchObject({ caseEffect: 'none', caseId: first.caseId });
    expect(body.call.caseId).toBe(first.caseId);
    expect(eventsOf(first.caseId)).toHaveLength(1);
    const [row] = db.select().from(cases).where(eq(cases.id, first.caseId)).all();
    expect(row).toMatchObject({ closedAt: null, ownerId: eva.id });
  });

  it('AC12 · a closed case is never joined', async () => {
    const from = phone();
    const { caseId: closedId } = insertClosedCase(from, NOW - 100_000, NOW - 50_000);
    const body = await (await post({ type: 'missed', from })).json();
    expect(body.caseEffect).toBe('opened');
    expect(body.caseId).not.toBe(closedId);
    expect(eventsOf(closedId)).toHaveLength(1);
    const [closed] = db.select().from(cases).where(eq(cases.id, closedId)).all();
    expect(closed!.closedAt).toBe(NOW - 50_000);

    const from2 = phone();
    insertClosedCase(from2, NOW - 100_000, NOW - 50_000);
    const answered = await (
      await post({ type: 'answered', from: from2, operatorId: eva.id, durationSeconds: 1 })
    ).json();
    expect(answered).toMatchObject({ caseEffect: 'none', caseId: null });
  });

  it('AC13 · an older call joins without moving openedAt', async () => {
    const from = phone();
    const openedAt = '2026-12-21T09:00:00.000Z';
    const first = await (await post({ type: 'missed', from, startedAt: openedAt })).json();
    const body = await (
      await post({ type: 'missed', from, startedAt: '2026-12-21T08:00:00.000Z' })
    ).json();
    expect(body.caseEffect).toBe('joined');
    const [row] = db.select().from(cases).where(eq(cases.id, first.caseId)).all();
    expect(row!.openedAt).toBe(Date.parse(openedAt));
  });
});

describe('answered by anyone (spec 4.2)', () => {
  it('AC5 · it counts as answered, resolves the missed call and leaves the case open', async () => {
    const summary = async () =>
      (await (await request('GET', '/api/v1/summary', { cookie })).json()).callLog;
    const before = await summary();
    const from = phone();
    const startedAt = (minute: number) => `2026-12-21T09:0${minute}:00.000Z`;
    const missed = await (await post({ type: 'missed', from, startedAt: startedAt(0) })).json();

    const response = await post({
      type: 'answered',
      from,
      durationSeconds: 20,
      startedAt: startedAt(1),
    });

    expect(response.status).toBe(201);
    const after = await summary();
    expect(after.answeredCalls - before.answeredCalls).toBe(1);
    expect(after.resolvedMissedCalls - before.resolvedMissedCalls).toBe(1);
    expect(openCases(missed.customer.id).map((c) => c.id)).toEqual([missed.caseId]);
    const timeline = await (
      await request('GET', `/api/v1/customers/${missed.customer.id}/timeline`, { cookie })
    ).json();
    const answered = timeline.items.filter(
      (i: { call?: { type: string } }) => i.call?.type === 'answered',
    );
    expect(answered).toHaveLength(1);
    expect(answered[0].call.operator).toBeNull();
  });
});

describe('call fields (R7, R15)', () => {
  it('AC14 · an answered call keeps operator, duration and trimmed note', async () => {
    const response = await post({
      type: 'answered',
      from: phone(),
      operatorId: eva.id,
      durationSeconds: 18,
      note: '  call me in 15 min  ',
    });
    expect(response.status).toBe(201);
    const { call } = await response.json();
    expect(call).toMatchObject({
      operator: { id: eva.id, name: 'Eva Nováková' },
      durationSeconds: 18,
      note: 'call me in 15 min',
    });
  });

  it('AC15 · an unknown operator is a 422 and writes nothing', async () => {
    const from = phone();
    const response = await post({
      type: 'answered',
      from,
      operatorId: 'nobody',
      durationSeconds: 1,
    });
    expect(response.status).toBe(422);
    expect((await response.json()).error.code).toBe('unknown_operator');
    expect(db.select().from(customers).where(eq(customers.phoneNumber, from)).all()).toEqual([]);
  });

  it('AC16 · duration bounds', async () => {
    const answered = (extra: Record<string, unknown>) =>
      post({ type: 'answered', from: phone(), operatorId: eva.id, ...extra });
    for (const durationSeconds of [-1, 86401, 1.5, undefined]) {
      expect((await answered({ durationSeconds })).status).toBe(400);
    }
    for (const durationSeconds of [0, 86400]) {
      expect((await answered({ durationSeconds })).status).toBe(201);
    }
    const noOperator = await post({ type: 'answered', from: phone(), durationSeconds: 5 });
    expect(noOperator.status).toBe(201);
  });

  it('AC17 · note bounds', async () => {
    const withNote = (note: string) =>
      post({ type: 'answered', from: phone(), operatorId: eva.id, durationSeconds: 1, note });
    expect((await withNote('   ')).status).toBe(400);
    expect((await withNote('x'.repeat(1001))).status).toBe(400);
    expect((await withNote('x'.repeat(1000))).status).toBe(201);
  });

  it('AC18 · a missed call takes no answered-only or unknown fields', async () => {
    for (const extra of [
      { operatorId: eva.id },
      { durationSeconds: 3 },
      { note: 'hi' },
      { surprise: true },
    ]) {
      const response = await post({ type: 'missed', from: phone(), ...extra });
      expect(response.status).toBe(400);
      expect((await response.json()).error.code).toBe('validation_error');
    }
  });

  it('AC19 · startedAt defaults to now and may be at most 5 minutes ahead', async () => {
    const defaulted = await (await post({ type: 'missed', from: phone() })).json();
    expect(defaulted.call.startedAt).toBe('2026-12-21T10:00:00.000Z');

    const edge = await post({
      type: 'missed',
      from: phone(),
      startedAt: new Date(NOW + 5 * 60_000).toISOString(),
    });
    expect(edge.status).toBe(201);
    const over = await post({
      type: 'missed',
      from: phone(),
      startedAt: new Date(NOW + 5 * 60_000 + 1000).toISOString(),
    });
    expect(over.status).toBe(400);
    expect((await over.json()).error.code).toBe('validation_error');

    const past = await (
      await post({ type: 'missed', from: phone(), startedAt: '2026-12-20T10:00:00.000Z' })
    ).json();
    expect(past.call.startedAt).toBe('2026-12-20T10:00:00.000Z');
  });

  it('AC20 · a body that is not JSON is invalid_json', async () => {
    const response = await request('POST', '/api/v1/calls', {
      headers: apiKeyHeaders(),
      rawBody: '{nope',
    });
    expect(response.status).toBe(400);
    expect((await response.json()).error.code).toBe('invalid_json');
  });
});

describe('transactions and ordering (R40, R41)', () => {
  it('AC21 · simultaneous calls give one opened and one joined', async () => {
    const from = phone();
    const [a, b] = await Promise.all([
      post({ type: 'missed', from }).then((r) => r.json()),
      post({ type: 'missed', from }).then((r) => r.json()),
    ]);
    expect([a.caseEffect, b.caseEffect].sort()).toEqual(['joined', 'opened']);
    expect(a.caseId).toBe(b.caseId);
    expect(openCases(a.customer.id)).toHaveLength(1);
  });

  it('AC23 · every seq is unique and increases in insert order', async () => {
    const from = phone();
    await post({ type: 'missed', from });
    await post({ type: 'answered', from, operatorId: eva.id, durationSeconds: 2 });
    await post({ type: 'voicemail', from });
    const callSeqs = db
      .select({ seq: calls.seq })
      .from(calls)
      .all()
      .map((r) => r.seq);
    const eventSeqs = db
      .select({ seq: caseEvents.seq })
      .from(caseEvents)
      .all()
      .map((r) => r.seq);
    const all = [...callSeqs, ...eventSeqs];
    expect(new Set(all).size).toBe(all.length);
    const [a, b] = [calls, caseEvents].map((t) =>
      db
        .select()
        .from(t)
        .all()
        .map((r) => r.seq),
    );
    expect([...a!].sort((x, y) => x - y)).toEqual(a);
    expect([...b!].sort((x, y) => x - y)).toEqual(b);
  });
});

describe('auth and CORS', () => {
  const body = () => ({ type: 'missed', from: phone() });

  it('AC24 · key or session, otherwise 401', async () => {
    expect((await post(body())).status).toBe(201);
    expect((await request('POST', '/api/v1/calls', { cookie, body: body() })).status).toBe(201);
    const wrong = await request('POST', '/api/v1/calls', {
      headers: { 'x-api-key': 'wrong' },
      body: body(),
    });
    expect(wrong.status).toBe(401);
    const none = await request('POST', '/api/v1/calls', { body: body() });
    expect(none.status).toBe(401);
    expect((await none.json()).error.code).toBe('unauthenticated');
  });

  it('AC25 · CORS headers on 201, 400 and 422', async () => {
    const origin = getConfig().controlCenterOrigin;
    const responses = [
      await post(body(), { origin }),
      await post({ type: 'missed', from: 'bad' }, { origin }),
      await post(
        { type: 'answered', from: phone(), operatorId: 'nobody', durationSeconds: 1 },
        { origin },
      ),
    ];
    expect(responses.map((r) => r.status)).toEqual([201, 400, 422]);
    for (const r of responses) {
      expect(r.headers.get('access-control-allow-origin')).toBe(origin);
      expect(r.headers.get('vary')).toContain('Origin');
      expect(r.headers.get('access-control-allow-credentials')).toBeNull();
    }
    const other = await post(body(), { origin: 'https://evil.example' });
    expect(other.headers.get('vary')).toContain('Origin');
    expect(other.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('AC26 · the endpoint no longer answers 501', async () => {
    expect((await post(body())).status).not.toBe(501);
  });
});
