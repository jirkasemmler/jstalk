import { sql } from 'drizzle-orm';
import type { Db } from './client';
import { sequence } from './schema';

export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];

/**
 * R41 · Runs `fn` in one `BEGIN IMMEDIATE` transaction, so concurrent writers serialise.
 * The function is synchronous (better-sqlite3).
 */
export function writeTransaction<T>(db: Db, fn: (tx: Tx) => T): T {
  return db.transaction(fn, { behavior: 'immediate' });
}

/**
 * R40 · The next value of the global sequence, for the `seq` of a call or case event.
 * Call it inside `writeTransaction`, so the increment commits with the row that uses it.
 */
export function nextSeq(tx: Tx | Db): number {
  const row = tx
    .update(sequence)
    .set({ value: sql`${sequence.value} + 1` })
    .returning({ value: sequence.value })
    .get();
  if (!row) throw new Error('The sequence table has no row. Run the migrations.');
  return row.value;
}
