import { defineConfig } from '@playwright/test';

/**
 * Two projects. `e2e` runs against the built showcase (`npm run test:a11y` builds it first),
 * `shots` against the dev server and writes the reviewer screenshots.
 */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:6006', trace: 'off' },
  projects: [
    { name: 'e2e', testMatch: /.*\.spec\.ts/ },
    { name: 'shots', testMatch: /.*\.shots\.ts/ },
  ],
  webServer: {
    command: 'npx vite preview --config showcase/vite.config.ts',
    url: 'http://localhost:6006',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
