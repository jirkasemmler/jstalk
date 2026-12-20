import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll } from 'vitest';
import { closeDb, getDb } from '@/server/db/client';
import { migrateDb } from '@/server/db/migrate';

/**
 * Runs before every test file: a fresh, migrated, unseeded SQLite database in a temporary file,
 * and the development defaults for the rest of the configuration.
 */
const dir = mkdtempSync(join(tmpdir(), 'jstalk-test-'));

process.env.DATABASE_PATH = join(dir, 'test.db');
process.env.BETTER_AUTH_URL = 'http://localhost:3000';
process.env.BETTER_AUTH_SECRET = 'test-secret-test-secret-test-secret-123';
process.env.CONTROL_CENTER_API_KEY = 'test-control-center-key';
process.env.CONTROL_CENTER_ORIGIN = 'http://localhost:5173';
process.env.APP_TIME_ZONE = 'Europe/Prague';

migrateDb(getDb());

afterAll(() => {
  closeDb(getDb());
  rmSync(dir, { recursive: true, force: true });
});
