import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { getConfig } from '@/server/config';
import { apiKeyHeaders, request, signIn } from '../../helpers';
import { fixtures } from './fixtures';

let cookie: string;
let eva: { id: string };
const MIN = 60_000;
// 00:30 Prague on 22 Dec 2026 is 23:30 UTC on 21 Dec
const prague = (day: number, h: number, m = 0) => Date.UTC(2026, 11, day, h - 1, m);

beforeAll(async () => {
  eva = await fixtures.operator('Eva Nováková', 'eva@x.test');
  cookie = await signIn('eva@x.test', 'operator-pass-1');
});
afterEach(() => vi.useRealTimers());

const clock = (now: number) => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(now);
};
const summary = async () => (await request('GET', '/api/v1/summary', { cookie })).json();

describe('summary', () => {
  it('AC21 · today starts at local midnight; voicemail counts as missed', async () => {
    const c = fixtures.customer();
    fixtures.call({ customerId: c, type: 'missed', startedAt: prague(21, 23, 50) });
    fixtures.call({ customerId: c, type: 'voicemail', startedAt: prague(22, 0, 10) });
    clock(prague(22, 0, 30));
    const body = await summary();
    expect(body.date).toBe('2026-12-22');
    expect(body.callLog.missedCalls).toBe(1);
  });

  it('AC22 / 22a · resolved missed calls', async () => {
    const now = prague(23, 14);
    clock(now);
    const base = (await summary()).callLog;
    const missedAt = now - 3 * 60 * MIN;
    const count = async () => {
      const s = (await summary()).callLog;
      return s.resolvedMissedCalls - base.resolvedMissedCalls;
    };
    const answered = (customerId: string, startedAt: number) =>
      fixtures.call({
        customerId,
        type: 'answered',
        startedAt,
        operatorId: eva.id,
        durationSeconds: 0,
      });

    const a = fixtures.customer();
    fixtures.call({ customerId: a, type: 'missed', startedAt: missedAt });
    expect(await count()).toBe(0);
    answered(a, missedAt + 1000);
    expect(await count()).toBe(1);

    const before = fixtures.customer();
    answered(before, missedAt - 1000);
    fixtures.call({ customerId: before, type: 'missed', startedAt: missedAt });
    expect(await count()).toBe(1);

    const other = fixtures.customer();
    fixtures.call({ customerId: other, type: 'missed', startedAt: missedAt });
    answered(fixtures.customer(), missedAt + 1000);
    expect(await count()).toBe(1);

    const two = fixtures.customer();
    fixtures.call({ customerId: two, type: 'missed', startedAt: missedAt + 10 });
    fixtures.call({ customerId: two, type: 'voicemail', startedAt: missedAt + 20 });
    answered(two, missedAt + 30);
    expect(await count()).toBe(3);

    const same = fixtures.customer();
    fixtures.call({ customerId: same, type: 'missed', startedAt: missedAt });
    answered(same, missedAt);
    expect(await count()).toBe(3);

    // future calls (up to 5 minutes, R7) count nowhere and resolve nothing
    const future = fixtures.customer();
    fixtures.call({ customerId: future, type: 'missed', startedAt: missedAt });
    answered(future, now + 2 * MIN);
    fixtures.call({ customerId: fixtures.customer(), type: 'missed', startedAt: now + 3 * MIN });
    answered(fixtures.customer(), now + 4 * MIN);
    const after = (await summary()).callLog;
    expect(after.resolvedMissedCalls - base.resolvedMissedCalls).toBe(3);
    expect(after.missedCalls - base.missedCalls).toBe(7);
    expect(after.answeredCalls - base.answeredCalls).toBe(5);
  });

  it('AC23 · waiting and unowned customers', async () => {
    const before = (await summary()).reality;
    fixtures.case({
      customerId: fixtures.customer(),
      openedAt: Date.now() - 86_400_000 * 2,
      ownerId: eva.id,
    });
    fixtures.case({ customerId: fixtures.customer(), openedAt: Date.now() });
    fixtures.case({ customerId: fixtures.customer(), openedAt: Date.now(), closedAt: Date.now() });
    const after = (await summary()).reality;
    expect(after.waitingCustomers - before.waitingCustomers).toBe(2);
    expect(after.unownedCustomers - before.unownedCustomers).toBe(1);
  });
});

describe('operators', () => {
  beforeAll(async () => {
    await fixtures.operator('Adam Malý');
    await fixtures.operator('Tomáš Svoboda');
    await fixtures.operator('šárka Černá');
    await fixtures.operator('Čeněk Dvořák');
    await fixtures.operator('zdeněk Žák');
  });

  it('AC19 · sorted, id and name only, session or key', async () => {
    for (const options of [{ cookie }, { headers: apiKeyHeaders() }]) {
      const response = await request('GET', '/api/v1/operators', options);
      expect(response.status).toBe(200);
      const { operators } = await response.json();
      const names = operators.map((o: { name: string }) => o.name);
      // Czech order: C < Č < S < Š < T < Z < Ž, and case does not matter.
      expect(names).toEqual([
        'Adam Malý',
        'Čeněk Dvořák',
        'Eva Nováková',
        'šárka Černá',
        'Tomáš Svoboda',
        'zdeněk Žák',
      ]);
      for (const o of operators) expect(Object.keys(o).sort()).toEqual(['id', 'name']);
    }
  });

  it('AC20 · CORS with the key', async () => {
    const origin = getConfig().controlCenterOrigin;
    const ok = await request('GET', '/api/v1/operators', { headers: apiKeyHeaders(), origin });
    expect(ok.status).toBe(200);
    expect(ok.headers.get('access-control-allow-origin')).toBe(origin);
    expect(ok.headers.get('vary')).toContain('Origin');
    expect(ok.headers.get('access-control-allow-credentials')).toBeNull();
    const bad = await request('GET', '/api/v1/operators', {
      headers: { 'x-api-key': 'wrong' },
      origin,
    });
    expect(bad.status).toBe(401);
    expect(bad.headers.get('vary')).toContain('Origin');
  });
});

describe('auth of the session-only reads (AC24)', () => {
  it.each([
    '/api/v1/cases',
    '/api/v1/customers/x',
    '/api/v1/customers/x/timeline',
    '/api/v1/summary',
  ])('%s', async (path) => {
    const origin = getConfig().controlCenterOrigin;
    const keyOnly = await request('GET', path, { headers: apiKeyHeaders(), origin });
    expect(keyOnly.status).toBe(401);
    const withSession = await request('GET', path, { cookie, origin });
    for (const response of [keyOnly, withSession]) {
      const allow = [...response.headers.keys()].filter((h) =>
        h.startsWith('access-control-allow'),
      );
      expect(allow).toEqual([]);
    }
  });
});
