import { describe, expect, it } from 'vitest';
import { resolveConfig } from '../../src/config';

describe('resolveConfig', () => {
  it('prefers the runtime config, then VITE_*, then the defaults, field by field', () => {
    expect(
      resolveConfig({
        runtime: { apiBaseUrl: 'https://api.runtime', apiKey: 'runtime-key' },
        env: { VITE_API_BASE_URL: 'https://api.build', VITE_API_KEY: 'build-key' },
        dev: false,
      }),
    ).toEqual({ apiBaseUrl: 'https://api.runtime', apiKey: 'runtime-key' });
    expect(
      resolveConfig({
        runtime: { apiKey: 'runtime-key' },
        env: { VITE_API_BASE_URL: 'https://api.build', VITE_API_KEY: 'build-key' },
        dev: false,
      }),
    ).toEqual({ apiBaseUrl: 'https://api.build', apiKey: 'runtime-key' });
    expect(
      resolveConfig({
        env: { VITE_API_BASE_URL: 'https://api.build', VITE_API_KEY: 'build-key' },
        dev: false,
      }),
    ).toEqual({ apiBaseUrl: 'https://api.build', apiKey: 'build-key' });
    expect(resolveConfig({ dev: false })).toEqual({
      apiBaseUrl: 'http://localhost:3000',
      apiKey: 'dev-control-center-key',
    });
  });

  it('uses a relative base URL in dev mode, even when VITE_API_BASE_URL is set', () => {
    expect(resolveConfig({ dev: true }).apiBaseUrl).toBe('');
    expect(
      resolveConfig({ env: { VITE_API_BASE_URL: 'https://api.build' }, dev: true }).apiBaseUrl,
    ).toBe('');
  });

  it('lets a runtime base URL win in dev mode', () => {
    expect(
      resolveConfig({
        runtime: { apiBaseUrl: 'https://api.runtime' },
        env: { VITE_API_BASE_URL: 'https://api.build' },
        dev: true,
      }).apiBaseUrl,
    ).toBe('https://api.runtime');
  });

  it('treats empty values as absent and drops a trailing slash', () => {
    expect(
      resolveConfig({ runtime: { apiBaseUrl: 'https://api.runtime/', apiKey: '' }, dev: false }),
    ).toEqual({ apiBaseUrl: 'https://api.runtime', apiKey: 'dev-control-center-key' });
  });
});
