import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { afterAll, describe, expect, it } from 'vitest';
import { closeDb, createDb } from '@/server/db/client';
import { migrateDb, MIGRATIONS_FOLDER } from '@/server/db/migrate';

const dir = mkdtempSync(join(tmpdir(), 'jstalk-migration-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

/** The migrations folder as it was before this change: up to 0001. */
function firstVersionMigrations() {
  const folder = join(dir, 'migrations');
  cpSync(MIGRATIONS_FOLDER, folder, { recursive: true });
  const path = join(folder, 'meta', '_journal.json');
  const journal = JSON.parse(readFileSync(path, 'utf8')) as { entries: unknown[] };
  writeFileSync(path, JSON.stringify({ ...journal, entries: journal.entries.slice(0, 2) }));
  return folder;
}

const FIXTURE = `
  INSERT INTO user (id, name, email, created_at, updated_at)
    VALUES ('op_1', 'Eva', 'eva@jstalk.test', 1, 1);
  INSERT INTO customers (id, phone_number, name, created_at)
    VALUES ('cus_1', '+48601234567', 'Anna', 1);
  INSERT INTO cases (id, customer_id, open_reason, owner_id, opened_at)
    VALUES ('case_1', 'cus_1', 'missed', 'op_1', 1);
  INSERT INTO calls (id, seq, customer_id, type, started_at, duration_seconds, operator_id, note, case_id, created_at)
    VALUES ('call_1', 1, 'cus_1', 'missed', 1, NULL, NULL, NULL, 'case_1', 1),
           ('call_2', 3, 'cus_1', 'answered', 2, 30, 'op_1', 'Asked about an order', 'case_1', 2),
           ('call_3', 4, 'cus_1', 'voicemail', 3, NULL, NULL, NULL, 'case_1', 3);
  INSERT INTO case_events (id, seq, case_id, type, operator_id, call_id, created_at)
    VALUES ('evt_1', 2, 'case_1', 'opened', NULL, 'call_1', 1),
           ('evt_2', 5, 'case_1', 'call_joined', NULL, 'call_3', 3);
`;

describe('migration of a first version database', () => {
  it('4.0 AC1 · keeps every call, case and event, and leaves foreign keys on', () => {
    const db = createDb(join(dir, 'old.db'));
    const sqlite = db.$client;
    migrate(db, { migrationsFolder: firstVersionMigrations() });
    sqlite.exec(FIXTURE);
    const rows = (table: string) => sqlite.prepare(`SELECT * FROM ${table} ORDER BY id`).all();
    const before = { calls: rows('calls'), cases: rows('cases'), events: rows('case_events') };

    migrateDb(db);

    expect(rows('calls')).toEqual(
      before.calls.map((call) => ({ ...(call as object), direction: 'incoming' })),
    );
    expect(rows('cases')).toEqual(before.cases);
    expect(rows('case_events')).toEqual(before.events);
    expect(sqlite.pragma('foreign_key_check')).toEqual([]);
    expect(sqlite.pragma('foreign_keys', { simple: true })).toBe(1);
    const indexes = sqlite.pragma('index_list(calls)') as Array<{ name: string; unique: number }>;
    expect(indexes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'calls_seq_unique', unique: 1 }),
        expect.objectContaining({ name: 'calls_customer_started_idx' }),
      ]),
    );
    closeDb(db);
  });

  it('fails on broken foreign keys and still turns them back on', () => {
    const db = createDb(join(dir, 'broken.db'));
    const sqlite = db.$client;
    migrate(db, { migrationsFolder: join(dir, 'migrations') });
    sqlite.pragma('foreign_keys = OFF');
    sqlite.exec(
      `INSERT INTO cases (id, customer_id, open_reason, opened_at) VALUES ('case_1', 'cus_no', 'missed', 1)`,
    );

    expect(() => migrateDb(db)).toThrow(/foreign keys/);
    expect(sqlite.pragma('foreign_keys', { simple: true })).toBe(1);
    closeDb(db);
  });
});
