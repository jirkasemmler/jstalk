import { eq } from 'drizzle-orm';
import { beforeAll, describe, expect, it } from 'vitest';
import { openCase } from '@/server/case-core';
import { getDb } from '@/server/db/client';
import { newId } from '@/server/db/ids';
import { cases, customers } from '@/server/db/schema';
import { ApiError } from '@/server/http/errors';
import { createOperator } from '../../../tests/helpers';
import { logCustomerPromise } from './actions';

describe('R8 · the open-case index conflict (AC8)', () => {
  let operatorId: string;
  beforeAll(async () => {
    operatorId = (await createOperator('Eva', 'eva-unit@jstalk.test', 'operator-pass-1')).id;
  });

  it('answers 409 case_already_open, not 500, and rolls back', () => {
    const db = getDb();
    const customerId = newId('cus');
    db.insert(customers)
      .values({ id: customerId, phoneNumber: '+420700999111', name: null, createdAt: 0 })
      .run();
    // The double inserts a competing open case first, so the real insert violates the unique index.
    const racing: typeof openCase = (tx, input) => {
      openCase(tx, { ...input, ownerId: null, operatorId: null });
      return openCase(tx, input);
    };
    let error: unknown;
    try {
      logCustomerPromise(db, { id: operatorId }, customerId, 'x', Date.now(), { openCase: racing });
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe('case_already_open');
    expect(db.select().from(cases).where(eq(cases.customerId, customerId)).all()).toHaveLength(0);
  });
});
