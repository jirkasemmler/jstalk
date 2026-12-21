export type AppConfig = { apiBaseUrl: string; apiKey: string };
type RuntimeConfig = { apiBaseUrl?: string; apiKey?: string };
type Env = { VITE_API_BASE_URL?: string; VITE_API_KEY?: string };

declare global {
  interface Window {
    __JSTALK_CONFIG__?: RuntimeConfig;
  }
}

const DEFAULT_API_KEY = 'dev-control-center-key';
const DEFAULT_PROD_BASE_URL = 'http://localhost:3000';

const present = (value: string | undefined): value is string => !!value && value.trim() !== '';

/**
 * First value present wins, field by field: runtime `window.__JSTALK_CONFIG__` (written by
 * `/config.js` in the container), then the build-time `VITE_*` values, then the defaults.
 * In dev mode `VITE_API_BASE_URL` is ignored and the base URL is "" (relative, through the proxy).
 */
export function resolveConfig({
  runtime = {},
  env = {},
  dev,
}: {
  runtime?: RuntimeConfig;
  env?: Env;
  dev: boolean;
}): AppConfig {
  const base = present(runtime.apiBaseUrl)
    ? runtime.apiBaseUrl
    : !dev && present(env.VITE_API_BASE_URL)
      ? env.VITE_API_BASE_URL
      : dev
        ? ''
        : DEFAULT_PROD_BASE_URL;
  const apiKey = present(runtime.apiKey)
    ? runtime.apiKey
    : present(env.VITE_API_KEY)
      ? env.VITE_API_KEY
      : DEFAULT_API_KEY;
  return { apiBaseUrl: base.replace(/\/+$/, ''), apiKey };
}

export function loadConfig(): AppConfig {
  return resolveConfig({
    runtime: window.__JSTALK_CONFIG__,
    env: import.meta.env as Env,
    dev: import.meta.env.DEV,
  });
}
