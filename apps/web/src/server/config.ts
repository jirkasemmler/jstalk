/**
 * Server configuration from the environment. Missing variables fall back to the development
 * defaults of `.env.example`, except in production, where a missing secret is an error.
 */
export interface AppConfig {
  nodeEnv: string;
  databasePath: string;
  betterAuthSecret: string;
  betterAuthUrl: string;
  controlCenterApiKey: string;
  controlCenterOrigin: string;
  appTimeZone: string;
}

const DEV_DEFAULTS = {
  DATABASE_PATH: './data/app.db',
  BETTER_AUTH_SECRET: 'development-only-better-auth-secret-0123456789',
  BETTER_AUTH_URL: 'http://localhost:3000',
  CONTROL_CENTER_API_KEY: 'dev-control-center-key',
  CONTROL_CENTER_ORIGIN: 'http://localhost:5173',
  APP_TIME_ZONE: 'Europe/Prague',
} as const;

const REQUIRED_IN_PRODUCTION = ['BETTER_AUTH_SECRET', 'CONTROL_CENTER_API_KEY'] as const;

export function loadConfig(env: Record<string, string | undefined> = process.env): AppConfig {
  const nodeEnv = env.NODE_ENV ?? 'development';
  const value = (name: keyof typeof DEV_DEFAULTS) => env[name]?.trim() || undefined;

  if (nodeEnv === 'production') {
    for (const name of REQUIRED_IN_PRODUCTION) {
      if (!value(name)) {
        throw new Error(`Missing required environment variable ${name} (NODE_ENV=production).`);
      }
    }
  }

  const get = (name: keyof typeof DEV_DEFAULTS) => value(name) ?? DEV_DEFAULTS[name];
  return {
    nodeEnv,
    databasePath: get('DATABASE_PATH'),
    betterAuthSecret: get('BETTER_AUTH_SECRET'),
    betterAuthUrl: get('BETTER_AUTH_URL'),
    controlCenterApiKey: get('CONTROL_CENTER_API_KEY'),
    controlCenterOrigin: get('CONTROL_CENTER_ORIGIN'),
    appTimeZone: get('APP_TIME_ZONE'),
  };
}

let cached: AppConfig | undefined;

export function getConfig(): AppConfig {
  cached ??= loadConfig();
  return cached;
}
