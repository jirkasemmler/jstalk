import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { getDb } from '@/server/db/client';
import { calls, caseEvents, cases, customers } from '@/server/db/schema';
import { openCase } from './cases';
import { recordCall } from './record-call';

const NOW = Date.parse('2026-12-21T10:00:00.000Z');
const db = getDb();

function counts() {
  return {
    customers: db.select().from(customers).all().length,
    calls: db.select().from(calls).all().length,
    cases: db.select().from(cases).all().length,
    events: db.select().from(caseEvents).all().length,
  };
}

describe('recordCall retry (R41)', () => {
  it('AC22 · a conflicting insert is retried once as a join', () => {
    let attempts = 0;
    const result = recordCall(db, { type: 'missed', from: '+420111222333' }, NOW, {
      openCase: (tx, input) => {
        attempts += 1;
        // Another writer opens a case between the check and the insert.
        openCase(tx, { ...input, callId: null });
        return openCase(tx, input);
      },
    });
    expect(attempts).toBe(1);
    expect(result.caseEffect).toBe('joined');
    const open = db.select().from(cases).where(eq(cases.customerId, result.customer.id)).all();
    expect(open).toHaveLength(1);
    expect(result.caseId).toBe(open[0]!.id);
    const events = db.select().from(caseEvents).where(eq(caseEvents.caseId, open[0]!.id)).all();
    expect(events.map((e) => e.type).sort()).toEqual(['call_joined', 'opened']);
  });

  it('AC22 · fails with a rollback when the retry finds no open case', () => {
    const before = counts();
    expect(() =>
      recordCall(db, { type: 'missed', from: '+420111222444' }, NOW, {
        openCase: () => {
          throw Object.assign(new Error('UNIQUE constraint failed: cases.customer_id'), {
            code: 'SQLITE_CONSTRAINT_UNIQUE',
          });
        },
      }),
    ).toThrow();
    expect(counts()).toEqual(before);
  });

  it('AC22 · fails with a rollback when the join write throws', () => {
    const before = counts();
    db.$client.exec(
      "CREATE TRIGGER fail_join BEFORE INSERT ON case_events WHEN NEW.type = 'call_joined' BEGIN SELECT RAISE(ABORT, 'boom'); END",
    );
    try {
      expect(() =>
        recordCall(db, { type: 'missed', from: '+420111222555' }, NOW, {
          openCase: (tx, input) => {
            openCase(tx, { ...input, callId: null });
            return openCase(tx, input);
          },
        }),
      ).toThrow('boom');
    } finally {
      db.$client.exec('DROP TRIGGER fail_join');
    }
    expect(counts()).toEqual(before);
  });
});
