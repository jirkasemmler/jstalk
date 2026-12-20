import { describe, expect, it } from 'vitest';
import { getDb } from '@/server/db/client';
import * as schema from '@/server/db/schema';
import { newId } from '@/server/db/ids';
import { createOperator } from '../../helpers';

const db = getDb();

function addCustomer() {
  const id = newId('cus');
  db.insert(schema.customers)
    .values({ id, phoneNumber: `+4800${Math.random().toString().slice(2, 11)}`, createdAt: 1 })
    .run();
  return id;
}

const openCase = (customerId: string, closedAt: number | null = null) =>
  db
    .insert(schema.cases)
    .values({ id: newId('case'), customerId, openReason: 'missed', openedAt: 1, closedAt })
    .run();

describe('migrated schema', () => {
  it('AC11 · allows one open case per customer, and any number of closed ones', () => {
    const customer = addCustomer();
    openCase(customer);
    expect(() => openCase(customer)).toThrow(/UNIQUE/i);
    expect(() => openCase(customer, 5)).not.toThrow();
    expect(() => openCase(customer, 6)).not.toThrow();
    // another customer is unaffected
    expect(() => openCase(addCustomer())).not.toThrow();
  });

  it('AC12 · rejects an answered call without an operator', async () => {
    const operator = await createOperator('Op', 'schema-op@jstalk.test', 'password-1234');
    const customerId = addCustomer();
    const call = (over: Partial<typeof schema.calls.$inferInsert>) =>
      db
        .insert(schema.calls)
        .values({
          id: newId('call'),
          seq: Math.floor(Math.random() * 1e9),
          customerId,
          type: 'answered',
          startedAt: 1,
          durationSeconds: 10,
          operatorId: operator.id,
          createdAt: 1,
          ...over,
        })
        .run();

    expect(() => call({ operatorId: null })).toThrow(/CHECK/i);
    expect(() => call({ durationSeconds: null })).toThrow(/CHECK/i);
    expect(() => call({ type: 'missed' })).toThrow(/CHECK/i); // duration and operator only when answered
    expect(() =>
      call({ type: 'missed', durationSeconds: null, operatorId: null, note: 'x' }),
    ).toThrow(/CHECK/i);
    expect(() => call({})).not.toThrow();
    expect(() =>
      call({ type: 'voicemail', durationSeconds: null, operatorId: null }),
    ).not.toThrow();
  });

  it('has foreign keys on', () => {
    expect(() =>
      db
        .insert(schema.cases)
        .values({ id: newId('case'), customerId: 'cus_missing', openReason: 'missed', openedAt: 1 })
        .run(),
    ).toThrow(/FOREIGN KEY/i);
  });
});
