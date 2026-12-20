import { describe, expect, it } from 'vitest';
import { loadConfig } from '@/server/config';

describe('server config', () => {
  it('AC19 · production without BETTER_AUTH_SECRET throws an error naming it', () => {
    expect(() => loadConfig({ NODE_ENV: 'production', CONTROL_CENTER_API_KEY: 'k' })).toThrow(
      /BETTER_AUTH_SECRET/,
    );
  });

  it('AC19 · production without CONTROL_CENTER_API_KEY throws an error naming it', () => {
    expect(() =>
      loadConfig({ NODE_ENV: 'production', BETTER_AUTH_SECRET: 's'.repeat(32) }),
    ).toThrow(/CONTROL_CENTER_API_KEY/);
  });

  it('AC19 · an empty value counts as missing', () => {
    expect(() =>
      loadConfig({ NODE_ENV: 'production', BETTER_AUTH_SECRET: ' ', CONTROL_CENTER_API_KEY: 'k' }),
    ).toThrow(/BETTER_AUTH_SECRET/);
  });

  it('works in production when both are set', () => {
    const config = loadConfig({
      NODE_ENV: 'production',
      BETTER_AUTH_SECRET: 's'.repeat(32),
      CONTROL_CENTER_API_KEY: 'k',
    });
    expect(config.controlCenterApiKey).toBe('k');
  });

  it('AC1 · falls back to the development defaults without any environment', () => {
    expect(loadConfig({})).toEqual({
      nodeEnv: 'development',
      databasePath: './data/app.db',
      betterAuthSecret: expect.any(String),
      betterAuthUrl: 'http://localhost:3000',
      controlCenterApiKey: 'dev-control-center-key',
      controlCenterOrigin: 'http://localhost:5173',
      appTimeZone: 'Europe/Prague',
    });
  });
});
