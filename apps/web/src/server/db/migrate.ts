import { fileURLToPath } from 'node:url';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import type { Db } from './client';

export const MIGRATIONS_FOLDER = fileURLToPath(new URL('./migrations', import.meta.url));

/**
 * Applies the migrations. SQLite changes a check constraint only by rebuilding the table, which
 * needs foreign keys off, and the pragma has no effect inside the migrator's transaction. So they
 * are turned off around the whole run and the data is checked afterwards.
 */
export function migrateDb(db: Db) {
  db.$client.pragma('foreign_keys = OFF');
  try {
    migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
    const violations = db.$client.pragma('foreign_key_check') as unknown[];
    if (violations.length > 0) {
      throw new Error(`Migration broke foreign keys: ${JSON.stringify(violations)}`);
    }
  } finally {
    db.$client.pragma('foreign_keys = ON');
  }
}
