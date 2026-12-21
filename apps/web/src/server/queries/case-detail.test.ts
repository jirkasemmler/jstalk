import { describe, expect, it } from 'vitest';
import { getDb } from '@/server/db/client';
import * as schema from '@/server/db/schema';
import { computeAllowedActions, findLastClosedCase } from './case-detail';

const none = {
  take: false,
  handOver: false,
  close: false,
  addNote: false,
  logPromise: false,
  reopen: false,
  callBack: false,
};

describe('computeAllowedActions (AC13)', () => {
  const ctx = { customerHasOpenCase: true, isLastClosedCase: false };

  it('open and unowned', () => {
    expect(computeAllowedActions({ ownerId: null, closedAt: null }, ctx)).toEqual({
      take: true,
      handOver: false,
      close: true,
      addNote: true,
      logPromise: true,
      reopen: false,
      callBack: false,
    });
  });
  it('open and owned', () => {
    expect(computeAllowedActions({ ownerId: 'op', closedAt: null }, ctx)).toEqual({
      take: false,
      handOver: true,
      close: true,
      addNote: true,
      logPromise: true,
      reopen: false,
      callBack: false,
    });
  });
  it('closed, no open case, last closed', () => {
    expect(
      computeAllowedActions(
        { ownerId: null, closedAt: 1 },
        { customerHasOpenCase: false, isLastClosedCase: true },
      ),
    ).toEqual({ ...none, reopen: true });
  });
  it('closed, customer has an open case', () => {
    expect(
      computeAllowedActions(
        { ownerId: null, closedAt: 1 },
        { customerHasOpenCase: true, isLastClosedCase: true },
      ),
    ).toEqual(none);
  });
  it('closed, not the last closed case', () => {
    expect(
      computeAllowedActions(
        { ownerId: null, closedAt: 1 },
        { customerHasOpenCase: false, isLastClosedCase: false },
      ),
    ).toEqual(none);
  });
});

describe('findLastClosedCase (AC11)', () => {
  const db = getDb();
  const addCustomer = (id: string) =>
    db
      .insert(schema.customers)
      .values({ id, phoneNumber: `+${id}`, createdAt: 0 })
      .run();
  const addClosed = (id: string, customerId: string, closedAt: number) =>
    db
      .insert(schema.cases)
      .values({ id, customerId, openReason: 'missed', openedAt: 1, closedAt })
      .run();

  it('equal closedAt: the higher id wins', () => {
    addCustomer('100001');
    addClosed('case_a', '100001', 500);
    addClosed('case_b', '100001', 500);
    expect(findLastClosedCase(db, '100001')?.id).toBe('case_b');
  });
  it('the later closedAt wins over the id', () => {
    addCustomer('100002');
    addClosed('case_z', '100002', 100);
    addClosed('case_c', '100002', 200);
    expect(findLastClosedCase(db, '100002')?.id).toBe('case_c');
  });
  it('no closed case gives null', () => {
    addCustomer('100003');
    expect(findLastClosedCase(db, '100003')).toBeNull();
  });
});
