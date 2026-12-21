import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { apiFetch } from '@/lib/api-client';
import { callApi, isApiError } from './call-api';

const Body = z.object({ items: z.array(z.string()) });

function stubFetch(response: () => Promise<Response>) {
  vi.stubGlobal('fetch', vi.fn(response));
}

const json = (status: number, body: unknown) =>
  Promise.resolve(
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    }),
  );

afterEach(() => vi.unstubAllGlobals());

describe('callApi', () => {
  it('calls onUnauthenticated once on a 401', async () => {
    stubFetch(() =>
      json(401, { error: { code: 'unauthenticated', message: 'Sign in to use this endpoint.' } }),
    );
    const onUnauthenticated = vi.fn();
    const result = await callApi(
      () => apiFetch('/api/v1/cases', { schema: Body }),
      onUnauthenticated,
    );
    expect(onUnauthenticated).toHaveBeenCalledTimes(1);
    expect(isApiError(result) && result.error.code).toBe('unauthenticated');
  });

  it('turns a rejected fetch into network_error', async () => {
    stubFetch(() => Promise.reject(new TypeError('Failed to fetch')));
    const onUnauthenticated = vi.fn();
    const result = await callApi(
      () => apiFetch('/api/v1/cases', { schema: Body }),
      onUnauthenticated,
    );
    expect(result).toEqual({
      error: { code: 'network_error', message: 'Could not reach the server. Try again.' },
    });
    expect(onUnauthenticated).not.toHaveBeenCalled();
  });

  it('returns a 409 ErrorResponse unchanged', async () => {
    const body = {
      error: {
        code: 'case_already_owned',
        message: 'Eva has just taken it.',
        details: { ownerId: 'u1' },
      },
    };
    stubFetch(() => json(409, body));
    const result = await callApi(
      () => apiFetch('/api/v1/cases/c1/take', { method: 'POST' }),
      vi.fn(),
    );
    expect(result).toEqual(body);
  });

  it('returns the parsed body on a 200', async () => {
    stubFetch(() => json(200, { items: ['a'] }));
    const onUnauthenticated = vi.fn();
    const result = await callApi(
      () => apiFetch('/api/v1/cases', { schema: Body }),
      onUnauthenticated,
    );
    expect(result).toEqual({ items: ['a'] });
    expect(isApiError(result)).toBe(false);
    expect(onUnauthenticated).not.toHaveBeenCalled();
  });
});
