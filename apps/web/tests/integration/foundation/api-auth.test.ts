import { beforeAll, describe, expect, it } from 'vitest';
import { getConfig } from '@/server/config';
import { apiRoute } from '@/server/http/route';
import { z } from 'zod';
import { apiKeyHeaders, createOperator, request, signIn } from '../../helpers';

const ENDPOINTS: Array<[method: string, path: string, feed: boolean]> = [
  ['POST', '/api/v1/calls', true],
  ['GET', '/api/v1/cases', false],
  ['GET', '/api/v1/customers/cus_1', false],
  ['GET', '/api/v1/customers/cus_1/timeline', false],
  ['POST', '/api/v1/customers/cus_1/promises', false],
  ['POST', '/api/v1/cases/case_1/take', false],
  ['POST', '/api/v1/cases/case_1/promises', false],
  ['POST', '/api/v1/cases/case_1/notes', false],
  ['POST', '/api/v1/cases/case_1/handover', false],
  ['POST', '/api/v1/cases/case_1/close', false],
  ['POST', '/api/v1/cases/case_1/reopen', false],
  ['GET', '/api/v1/summary', false],
  ['GET', '/api/v1/operators', true],
];

let cookie: string;

beforeAll(async () => {
  await createOperator('Test Operator', 'op@jstalk.test', 'operator-pass-1');
  cookie = await signIn('op@jstalk.test', 'operator-pass-1');
});

describe('authentication of /api/v1', () => {
  it('lists all 13 endpoints', () => {
    expect(ENDPOINTS).toHaveLength(13);
  });

  it.each(ENDPOINTS)('AC6 · %s %s answers 401 without credentials', async (method, path) => {
    const response = await request(method, path, { body: method === 'POST' ? {} : undefined });
    expect(response.status).toBe(401);
    const body = await response.json();
    expect(body.error.code).toBe('unauthenticated');
    expect(typeof body.error.message).toBe('string');
  });

  it.each(ENDPOINTS)('AC7 · %s %s with only a valid API key', async (method, path, feed) => {
    const response = await request(method, path, {
      ...{ headers: apiKeyHeaders() },
      body: method === 'POST' ? {} : undefined,
    });
    if (feed) {
      expect(response.status).not.toBe(401);
    } else {
      expect(response.status).toBe(401);
      expect((await response.json()).error.code).toBe('unauthenticated');
    }
  });

  it('AC8 · a wrong API key answers 401 on POST /calls and GET /operators', async () => {
    for (const [method, path] of [
      ['POST', '/api/v1/calls'],
      ['GET', '/api/v1/operators'],
    ] as const) {
      const response = await request(method, path, {
        headers: { 'x-api-key': 'wrong-key' },
        body: method === 'POST' ? {} : undefined,
      });
      expect(response.status).toBe(401);
    }
  });

  // Implemented: POST /calls (2.1.1); GET /cases, /customers/{id}, /customers/{id}/timeline,
  // /operators, /summary (2.1.3).
  const STUBS = ENDPOINTS.filter(
    ([method, path]) =>
      path !== '/api/v1/calls' &&
      !(
        method === 'GET' &&
        /^\/api\/v1\/(cases|operators|summary|customers\/[^/]+(\/timeline)?)$/.test(path)
      ),
  );

  it.each(STUBS)('AC9 · %s %s answers 501 for a signed-in operator', async (method, path) => {
    const response = await request(method, path, {
      cookie,
      body: method === 'POST' ? {} : undefined,
    });
    expect(response.status).toBe(501);
    const body = await response.json();
    expect(body).toEqual({
      error: { code: 'not_implemented', message: expect.any(String), details: {} },
    });
  });
});

describe('CORS of the feed endpoints', () => {
  const origin = getConfig().controlCenterOrigin;

  it('AC10 · answers the preflight from the control center', async () => {
    const response = await request('OPTIONS', '/api/v1/calls', { origin });
    expect(response.status).toBe(204);
    expect(response.headers.get('access-control-allow-origin')).toBe(origin);
    expect(response.headers.get('access-control-allow-methods')).toBe('GET, POST, OPTIONS');
    expect(response.headers.get('access-control-allow-headers')).toBe('Content-Type, X-API-Key');
    expect(response.headers.get('vary')).toContain('Origin');
    expect(response.headers.get('access-control-allow-credentials')).toBeNull();
  });

  it('AC10 · a POST from that origin without a key carries the CORS headers on its 401', async () => {
    const response = await request('POST', '/api/v1/calls', { origin, body: {} });
    expect(response.status).toBe(401);
    expect(response.headers.get('access-control-allow-origin')).toBe(origin);
    expect(response.headers.get('vary')).toContain('Origin');
    expect(response.headers.get('access-control-allow-credentials')).toBeNull();
  });

  it('AC10 · GET /operators answers CORS too', async () => {
    const response = await request('GET', '/api/v1/operators', {
      origin,
      headers: apiKeyHeaders(),
    });
    expect(response.headers.get('access-control-allow-origin')).toBe(origin);
  });

  it('AC10 · another origin gets no allow headers, only Vary', async () => {
    for (const response of [
      await request('OPTIONS', '/api/v1/calls', { origin: 'https://evil.example' }),
      await request('POST', '/api/v1/calls', { origin: 'https://evil.example', body: {} }),
    ]) {
      expect(response.headers.get('vary')).toContain('Origin');
      expect(
        [...response.headers.keys()].filter((k) => k.startsWith('access-control-allow')),
      ).toEqual([]);
    }
  });

  it('AC10 · other endpoints send no CORS headers', async () => {
    for (const response of [
      await request('GET', '/api/v1/cases', { origin }),
      await request('GET', '/api/v1/cases', { origin, cookie }),
    ]) {
      expect([...response.headers.keys()].filter((k) => k.startsWith('access-control'))).toEqual(
        [],
      );
    }
  });
});

describe('the shared route wrapper', () => {
  const route = apiRoute({
    auth: 'session',
    params: z.object({ id: z.string().min(3) }),
    query: z.object({ n: z.coerce.number().int().optional() }),
    body: z.strictObject({ text: z.string().trim().min(1) }),
    handler: ({ params, query, body }) => Response.json({ params, query, body }, { status: 201 }),
  });
  const optional = apiRoute({
    auth: 'session',
    body: z.strictObject({}),
    optionalBody: true,
    handler: () => Response.json({ ok: true }),
  });
  const crash = apiRoute({
    auth: 'session',
    handler: () => {
      throw new Error('secret stack detail');
    },
  });

  const call = (
    handler: (r: Request, c: never) => Promise<Response>,
    init: RequestInit & { id?: string },
  ) =>
    handler(
      new Request('http://localhost:3000/x?n=2', {
        ...init,
        headers: { cookie, 'content-type': 'application/json' },
      }),
      { params: Promise.resolve({ id: init.id ?? 'abc' }) } as never,
    );

  it('parses params, query and body with Zod', async () => {
    const response = await call(route, { method: 'POST', body: '{"text":"  hi "}' });
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      params: { id: 'abc' },
      query: { n: 2 },
      body: { text: 'hi' },
    });
  });

  it('answers validation_error with the Zod issues', async () => {
    const response = await call(route, { method: 'POST', body: '{"text":" "}' });
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.error.code).toBe('validation_error');
    expect(body.error.details.issues.length).toBeGreaterThan(0);
    expect((await call(route, { method: 'POST', body: '{"text":"x"}', id: 'a' })).status).toBe(400);
  });

  it('answers invalid_json', async () => {
    const response = await call(route, { method: 'POST', body: '{nope' });
    expect(response.status).toBe(400);
    expect((await response.json()).error.code).toBe('invalid_json');
  });

  it('accepts a missing or empty body when it is optional', async () => {
    expect((await call(optional, { method: 'POST' })).status).toBe(200);
    expect((await call(optional, { method: 'POST', body: '{}' })).status).toBe(200);
    expect((await call(optional, { method: 'POST', body: '{"a":1}' })).status).toBe(400);
  });

  it('answers internal_error without a stack trace', async () => {
    const response = await call(crash, { method: 'POST' });
    expect(response.status).toBe(500);
    const text = await response.text();
    expect(JSON.parse(text).error.code).toBe('internal_error');
    expect(text).not.toContain('secret stack detail');
  });
});
