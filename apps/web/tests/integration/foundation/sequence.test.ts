import { describe, expect, it } from 'vitest';
import { getDb } from '@/server/db/client';
import { nextSeq, writeTransaction } from '@/server/db/sequence';

const db = getDb();

describe('sequence helper (R40, R41)', () => {
  it('AC13 · strictly increases inside and across transactions', () => {
    const values: number[] = [];
    writeTransaction(db, (tx) => {
      values.push(nextSeq(tx), nextSeq(tx), nextSeq(tx));
    });
    writeTransaction(db, (tx) => {
      values.push(nextSeq(tx));
    });
    values.push(nextSeq(db));
    expect(values[0]).toBe(1);
    for (let i = 1; i < values.length; i++) expect(values[i]).toBeGreaterThan(values[i - 1]!);
  });

  it('rolls the increment back with the transaction', () => {
    const before = nextSeq(db);
    expect(() =>
      writeTransaction(db, (tx) => {
        nextSeq(tx);
        throw new Error('abort');
      }),
    ).toThrow('abort');
    expect(nextSeq(db)).toBe(before + 1);
  });
});
