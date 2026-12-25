import { CustomersResponseSchema, type CustomerListItem } from '@jstalk/contract';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { getDb } from '@/server/db/client';
import * as schema from '@/server/db/schema';
import { nextSeq } from '@/server/db/sequence';
import { seed } from '@/server/seed/seed';
import { apiKeyHeaders, request, signIn } from '../../helpers';

// Midday, so the seed does not compress its call times: Ola, Anna, Marek, Petr, newest first.
const NOW = Date.UTC(2026, 11, 21, 13, 0, 0);
let cookie: string;

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
  await seed({ db: getDb(), now: NOW });
  // Customers without any call, one of them with `ł` in the name, one without a name.
  getDb()
    .insert(schema.customers)
    .values([
      { id: 'cus_zz', phoneNumber: '+420777000111', name: 'Paweł Zając', createdAt: NOW },
      { id: 'cus_aa', phoneNumber: '+420777000222', name: null, createdAt: NOW },
    ])
    .run();
  cookie = await signIn('eva@jstalk.test', 'eva-demo-2026');
});
afterAll(() => vi.useRealTimers());

async function list(search?: string): Promise<CustomerListItem[]> {
  // URLSearchParams encodes a `+`; written raw into a query it would arrive as a space.
  const query = search === undefined ? '' : `?${new URLSearchParams({ search })}`;
  const response = await request('GET', `/api/v1/customers${query}`, { cookie });
  expect(response.status).toBe(200);
  return CustomersResponseSchema.parse(await response.json()).customers;
}
const found = async (search: string) => (await list(search)).map((c) => c.name ?? c.phoneNumber);

const EVERYBODY = [
  'Ola Wiśniewska',
  'Anna Kowalska',
  'Marek Novák',
  'Petr Dvořák',
  '+420777000222', // no call: last, by id
  'Paweł Zając',
];

describe('GET /api/v1/customers', () => {
  it('4.1 AC1 · every customer, most recent call first, with lastCallAt and hasOpenCase', async () => {
    const customers = await list();
    expect(customers.map((c) => c.name ?? c.phoneNumber)).toEqual(EVERYBODY);
    expect(customers.map((c) => c.hasOpenCase)).toEqual([true, true, false, true, false, false]);
    // Script minutes 120, 95, 60 and 30 of the 180 that end now.
    const minutesAgo = (m: number) => new Date(NOW - m * 60_000).toISOString();
    expect(customers.map((c) => c.lastCallAt)).toEqual([
      minutesAgo(60),
      minutesAgo(85),
      minutesAgo(120),
      minutesAgo(150),
      null,
      null,
    ]);
  });

  it('4.1 AC2 · a name matches ignoring case and diacritics, also ł as l', async () => {
    expect(await found('dvorak')).toEqual(['Petr Dvořák']);
    expect(await found('DVOŘÁK')).toEqual(['Petr Dvořák']);
    expect(await found('wisniewska')).toEqual(['Ola Wiśniewska']);
    expect(await found('pawel zajac')).toEqual(['Paweł Zając']);
    expect(await found('  marek  ')).toEqual(['Marek Novák']);
  });

  it('4.1 AC2 · a number matches by its digits, with a leading + and separators', async () => {
    expect(await found('601 234')).toEqual(['Anna Kowalska']);
    expect(await found('+48 601')).toEqual(['Anna Kowalska']);
    expect(await found('(+48) 601-234.567')).toEqual(['Anna Kowalska']);
    expect(await found('777000222')).toEqual(['+420777000222']);
    // Only the digits count, so the + does not anchor the text to the start of the number.
    expect(await found('+601')).toEqual(['Anna Kowalska']);
  });

  it('4.1 AC2 · +48 also finds a number stored without the +', async () => {
    // Contract R1 keeps `0048…` as it is (Q1), so it is a number of its own.
    getDb()
      .insert(schema.customers)
      .values({ id: 'cus_00', phoneNumber: '0048601999888', name: 'Zero Zero', createdAt: NOW })
      .run();
    expect(await found('+48 601')).toEqual(['Anna Kowalska', 'Zero Zero']);
    getDb().delete(schema.customers).where(eq(schema.customers.id, 'cus_00')).run();
  });

  it('4.1 · an outgoing call counts as the last call', async () => {
    const lastCall = NOW - 60_000;
    getDb()
      .insert(schema.calls)
      .values({
        id: 'call_out',
        seq: nextSeq(getDb()),
        customerId: 'cus_zz',
        direction: 'outgoing',
        type: 'no_answer',
        startedAt: lastCall,
        operatorId: getDb().select().from(schema.user).get()!.id,
        createdAt: lastCall,
      })
      .run();
    const [first] = await list();
    expect(first).toMatchObject({
      name: 'Paweł Zając',
      lastCallAt: new Date(lastCall).toISOString(),
    });
    getDb().delete(schema.calls).where(eq(schema.calls.id, 'call_out')).run();
  });

  it('4.1 AC2 · no match, a lone separator and letters with digits', async () => {
    expect(await found('nobody')).toEqual([]);
    expect(await found('-')).toEqual([]);
    expect(await found('+')).toEqual([]);
    expect(await found('tel 601')).toEqual([]);
  });

  it('4.1 AC2 · a lone combining accent matches no name', async () => {
    expect(await found('\u0301')).toEqual([]);
  });

  it('4.1 AC2 · an empty search text returns everybody', async () => {
    expect(await found('')).toEqual(EVERYBODY);
    expect(await found('   ')).toEqual(EVERYBODY);
  });

  it('4.1 AC3 · 401 without a session and with only the API key', async () => {
    for (const headers of [undefined, apiKeyHeaders()]) {
      const response = await request('GET', '/api/v1/customers', { headers });
      expect(response.status).toBe(401);
    }
  });

  it('4.1 AC3 · a search over 100 characters answers 400', async () => {
    expect(await list('a'.repeat(100))).toEqual([]);
    const response = await request('GET', `/api/v1/customers?search=${'a'.repeat(101)}`, {
      cookie,
    });
    expect(response.status).toBe(400);
    expect((await response.json()).error.code).toBe('validation_error');
  });

  // Last, because it changes the seeded data.
  it('4.1 · a call back newer than the last incoming call is the last call', async () => {
    const [petr] = await list('Petr');
    const customer = await (
      await request('GET', `/api/v1/customers/${petr!.id}`, { cookie })
    ).json();
    const response = await request('POST', `/api/v1/cases/${customer.openCase.id}/call-backs`, {
      cookie,
      body: { result: 'no_answer' },
    });
    expect(response.status).toBe(201);
    // The clock is frozen at NOW, later than every seeded incoming call.
    const [first] = await list();
    expect(first).toMatchObject({ name: 'Petr Dvořák', lastCallAt: new Date(NOW).toISOString() });
  });
});
