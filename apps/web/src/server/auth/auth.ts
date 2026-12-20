import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { getConfig, type AppConfig } from '../config';
import { getDb, type Db } from '../db/client';
import * as schema from '../db/schema';

/**
 * Better Auth for operator accounts: email and password only, no password reset and no email
 * verification. Mounted at /api/auth (its default base path).
 */
export function createAuth(db: Db, config: AppConfig = getConfig()) {
  return betterAuth({
    baseURL: config.betterAuthUrl,
    secret: config.betterAuthSecret,
    database: drizzleAdapter(db, {
      provider: 'sqlite',
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
      },
    }),
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
      requireEmailVerification: false,
    },
    trustedOrigins: [config.betterAuthUrl],
  });
}

export type Auth = ReturnType<typeof createAuth>;

const globalForAuth = globalThis as unknown as { __jstalkAuth?: Auth };

export function getAuth(): Auth {
  globalForAuth.__jstalkAuth ??= createAuth(getDb());
  return globalForAuth.__jstalkAuth;
}
