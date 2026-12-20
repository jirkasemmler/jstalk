import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const dir = join(tmpdir(), 'jstalk-e2e');
const secrets = {
  BETTER_AUTH_SECRET: 'e2e-secret-e2e-secret-e2e-secret-0123',
  CONTROL_CENTER_API_KEY: 'e2e-control-center-key',
};

/** Starts a web app on `port` with its own migrated and seeded database. */
function webServer(name: string, port: number, start: string, env: Record<string, string> = {}) {
  const databasePath = join(dir, `${name}.db`);
  return {
    command: `rm -f "${databasePath}" "${databasePath}-shm" "${databasePath}-wal" && npm run db:migrate && npm run db:seed && ${start}`,
    url: `http://localhost:${port}/api/openapi.json`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      ...secrets,
      DATABASE_PATH: databasePath,
      BETTER_AUTH_URL: `http://localhost:${port}`,
      CONTROL_CENTER_ORIGIN: 'http://localhost:5173',
      ...env,
    },
  };
}

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  reporter: process.env.CI ? 'github' : 'list',
  projects: [
    {
      name: 'web',
      testIgnore: /mock\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:3100' },
    },
    {
      // The web app in development, answering /api/v1 from the Prism mock (AC17, AC18).
      name: 'mock',
      testMatch: /mock\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:3101' },
    },
  ],
  webServer: [
    webServer('prod', 3100, 'npx next start -p 3100', { NODE_ENV: 'production' }),
    webServer('mock', 3101, 'npx next dev -p 3101', { API_MOCK_URL: 'http://localhost:4010' }),
    {
      command: 'npm run mock',
      cwd: '../..',
      port: 4010,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
});
