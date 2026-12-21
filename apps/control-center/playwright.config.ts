import { defineConfig, devices } from '@playwright/test';

const DEV = 5273;
const PREVIEW = 5274;

/**
 * The control center talks to the Prism mock (`npm run mock`, port 4010), which serves the
 * contract in openapi.json, so these tests need neither the operator app nor a database. `dev` runs the Vite dev server with `/api` proxied to the mock.
 * `preview` runs the production build, for the runtime `/config.js` test.
 */
export default defineConfig({
  testDir: './tests/e2e/2.3-control-center',
  fullyParallel: true,
  reporter: process.env.CI ? 'github' : 'list',
  use: { ...devices['Desktop Chrome'] },
  projects: [
    {
      name: 'dev',
      testIgnore: /preview\.spec\.ts/,
      use: { baseURL: `http://localhost:${DEV}` },
    },
    {
      name: 'preview',
      testMatch: /preview\.spec\.ts/,
      use: { baseURL: `http://localhost:${PREVIEW}` },
    },
  ],
  webServer: [
    {
      command: 'npm run mock --prefix ../..',
      url: 'http://127.0.0.1:4010/api/v1/operators',
      // The mock answers 401 without a key; Playwright accepts that as "up".
      reuseExistingServer: true,
      timeout: 60_000,
    },
    {
      command: `npx vite --port ${DEV} --strictPort`,
      url: `http://localhost:${DEV}`,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
      env: { VITE_API_PROXY_TARGET: 'http://127.0.0.1:4010' },
    },
    {
      command: `npx vite build && npx vite preview --port ${PREVIEW} --strictPort`,
      url: `http://localhost:${PREVIEW}`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
