import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { getConfig } from '../config';
import * as schema from './schema';

export type Db = ReturnType<typeof createDb>;

/** Opens a SQLite database with foreign keys and WAL mode on. */
export function createDb(path: string) {
  const file = resolve(path);
  mkdirSync(dirname(file), { recursive: true });
  const sqlite = new Database(file);
  sqlite.pragma('journal_mode = WAL');
  sqlite.pragma('foreign_keys = ON');
  sqlite.pragma('busy_timeout = 5000');
  return drizzle(sqlite, { schema });
}

const globalForDb = globalThis as unknown as { __jstalkDb?: Db };

/** The application database, opened once per process (also across dev hot reloads). */
export function getDb(): Db {
  globalForDb.__jstalkDb ??= createDb(getConfig().databasePath);
  return globalForDb.__jstalkDb;
}

export function closeDb(db: Db) {
  db.$client.close();
  if (globalForDb.__jstalkDb === db) globalForDb.__jstalkDb = undefined;
}
