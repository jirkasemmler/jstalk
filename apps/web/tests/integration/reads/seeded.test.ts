import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { getDb } from '@/server/db/client';
import { seed } from '@/server/seed/seed';
import { request, signIn } from '../../helpers';

// 14:00 Prague (CET) on 21 Dec 2026
const NOW = Date.UTC(2026, 11, 21, 13, 0, 0);
let cookie: string;

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
  await seed({ db: getDb(), now: NOW });
  cookie = await signIn('eva@jstalk.test', 'eva-demo-2026');
});
afterAll(() => vi.useRealTimers());

const get = async (path: string) => {
  const response = await request('GET', path, { cookie });
  expect(response.status).toBe(200);
  return response.json();
};

describe('seeded database, signed in as Eva', () => {
  it('AC1 · summary', async () => {
    expect(await get('/api/v1/summary')).toEqual({
      date: '2026-12-21',
      timeZone: 'Europe/Prague',
      callLog: { answeredCalls: 3, missedCalls: 4, resolvedMissedCalls: 1 },
      reality: { waitingCustomers: 3, unownedCustomers: 1 },
    });
  });

  it('AC2 · owner filters and default order', async () => {
    const names = async (q: string) =>
      (await get(`/api/v1/cases${q}`)).cases.map(
        (c: { customer: { name: string } }) => c.customer.name,
      );
    expect(await names('?owner=none')).toEqual(['Anna Kowalska']);
    expect(await names('?owner=me')).toEqual(['Petr Dvořák']);
    expect(await names('?owner=others')).toEqual(['Ola Wiśniewska']);
    expect(await names('')).toEqual(['Anna Kowalska', 'Petr Dvořák', 'Ola Wiśniewska']);
  });

  it('AC3 · Anna and Ola rows', async () => {
    const { cases } = await get('/api/v1/cases');
    const anna = cases.find(
      (c: { customer: { name: string } }) => c.customer.name === 'Anna Kowalska',
    );
    expect(anna).toMatchObject({
      callCount: 3,
      latestPromise: null,
      openReason: 'missed',
      owner: null,
      allowedActions: {
        take: true,
        handOver: false,
        close: true,
        addNote: true,
        logPromise: true,
        reopen: false,
      },
    });
    const ola = cases.find(
      (c: { customer: { name: string } }) => c.customer.name === 'Ola Wiśniewska',
    );
    expect(ola).toMatchObject({
      callCount: 0,
      openReason: 'promise',
      latestPromise: {
        text: 'check whether the fabric sample is in stock, by tomorrow',
        operator: { name: 'Tomáš Svoboda' },
      },
      owner: { name: 'Tomáš Svoboda' },
    });
    expect(ola.allowedActions).toMatchObject({ take: false, handOver: true });
  });

  it('AC4 · Petr has two calls', async () => {
    const { cases } = await get('/api/v1/cases?owner=me');
    expect(cases[0].callCount).toBe(2);
  });

  it('AC14 · Petr timeline', async () => {
    const { cases } = await get('/api/v1/cases?owner=me');
    const timeline = await get(`/api/v1/customers/${cases[0].customer.id}/timeline`);
    expect(timeline.openCaseId).toBe(cases[0].id);
    expect(timeline.items.every((i: { section: string }) => i.section === 'open_case')).toBe(true);
    const labels = timeline.items.map(
      (i: { kind: string; call?: { type: string }; event?: { type: string } }) =>
        i.kind === 'call' ? `call:${i.call!.type}` : `event:${i.event!.type}`,
    );
    // newest first; `opened` sits directly above the missed call it came from
    expect(labels).toEqual(['call:answered', 'event:taken', 'event:opened', 'call:missed']);
  });

  it('AC15 · Ola timeline', async () => {
    const { cases } = await get('/api/v1/cases?owner=others');
    const timeline = await get(`/api/v1/customers/${cases[0].customer.id}/timeline`);
    const sections = timeline.items.map(
      (i: { kind: string; section: string; event?: { type: string } }) => [
        i.kind === 'call' ? 'call' : i.event!.type,
        i.section,
      ],
    );
    expect(sections).toEqual([
      ['promise', 'open_case'],
      ['opened', 'open_case'],
      ['call', 'earlier'],
    ]);
  });
});
