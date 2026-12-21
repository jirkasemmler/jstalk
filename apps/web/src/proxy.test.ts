import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { config, proxy } from './proxy';

function pageRequest(cookie?: string) {
  return new NextRequest('http://localhost:3000/customers/cus_x', {
    headers: cookie ? { cookie } : {},
  });
}

describe('proxy', () => {
  it('lets a request with the session cookie through', () => {
    const response = proxy(pageRequest('better-auth.session_token=abc.def'));
    expect(response.headers.get('location')).toBeNull();
    expect(response.headers.get('x-middleware-next')).toBe('1');
  });

  it('lets a request with the __Secure- prefixed session cookie through', () => {
    const response = proxy(pageRequest('__Secure-better-auth.session_token=abc.def'));
    expect(response.headers.get('location')).toBeNull();
    expect(response.headers.get('x-middleware-next')).toBe('1');
  });

  it('redirects a request with no cookie to /sign-in', () => {
    const response = proxy(pageRequest());
    expect(response.status).toBe(307);
    expect(new URL(response.headers.get('location')!).pathname).toBe('/sign-in');
  });
});

describe('proxy matcher', () => {
  const [pattern] = config.matcher;
  const matches = (path: string) => new RegExp(`^${pattern}$`).test(path);

  it('matches page paths', () => {
    expect(matches('/')).toBe(true);
    expect(matches('/customers/cus_x')).toBe(true);
  });

  it('does not match the API, the auth pages or framework files', () => {
    expect(matches('/api/v1/cases')).toBe(false);
    expect(matches('/api/auth/sign-in/email')).toBe(false);
    expect(matches('/sign-in')).toBe(false);
    expect(matches('/sign-up')).toBe(false);
    expect(matches('/_next/static/chunks/app.js')).toBe(false);
    expect(matches('/favicon.ico')).toBe(false);
  });
});
