import { beforeAll, describe, expect, it } from 'vitest';
import { getDb } from '@/server/db/client';
import { seed } from '@/server/seed/seed';
import { cookieHeaderFrom, request } from '../../helpers';

const ORIGIN = 'http://localhost:3000';

describe('Better Auth', () => {
  beforeAll(async () => {
    await seed({ db: getDb() });
  });

  it('AC4 · Eva signs in with her README password and get-session returns her name', async () => {
    const signIn = await request('POST', '/api/auth/sign-in/email', {
      body: { email: 'eva@jstalk.test', password: 'eva-demo-2026' },
      origin: ORIGIN,
    });
    expect(signIn.status).toBe(200);
    const cookie = cookieHeaderFrom(signIn);
    expect(cookie).toContain('better-auth.session_token=');

    const session = await request('GET', '/api/auth/get-session', { cookie });
    expect(session.status).toBe(200);
    const body = await session.json();
    expect(body.user.name).toBe('Eva Nováková');
  });

  it('AC4 · a wrong password does not sign in', async () => {
    const response = await request('POST', '/api/auth/sign-in/email', {
      body: { email: 'eva@jstalk.test', password: 'not-her-password' },
      origin: ORIGIN,
    });
    expect(response.status).toBe(401);
  });

  it('AC5 · a new email signs up and is signed in', async () => {
    const signUp = await request('POST', '/api/auth/sign-up/email', {
      body: { name: 'Nová Operátorka', email: 'nova@jstalk.test', password: 'nova-demo-2026' },
      origin: ORIGIN,
    });
    expect(signUp.status).toBe(200);
    const cookie = cookieHeaderFrom(signUp);
    expect(cookie).toContain('better-auth.session_token=');

    const session = await request('GET', '/api/auth/get-session', { cookie });
    expect((await session.json()).user.name).toBe('Nová Operátorka');
  });

  it('AC5 · a seeded email cannot sign up again', async () => {
    const response = await request('POST', '/api/auth/sign-up/email', {
      body: { name: 'Someone Else', email: 'eva@jstalk.test', password: 'another-password-1' },
      origin: ORIGIN,
    });
    expect(response.status).toBeGreaterThanOrEqual(400);
    expect(response.headers.getSetCookie().join(';')).not.toContain('better-auth.session_token=');
  });

  it('signs out', async () => {
    const signIn = await request('POST', '/api/auth/sign-in/email', {
      body: { email: 'tomas@jstalk.test', password: 'tomas-demo-2026' },
      origin: ORIGIN,
    });
    const cookie = cookieHeaderFrom(signIn);
    const out = await request('POST', '/api/auth/sign-out', { cookie, origin: ORIGIN, body: {} });
    expect(out.status).toBe(200);
    const after = await request('GET', '/api/auth/get-session', {
      cookie: cookieHeaderFrom(out) || cookie,
    });
    expect(await after.json()).toBeNull();
  });
});
