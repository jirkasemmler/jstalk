import { ErrorResponseSchema, type ErrorCode } from '@jstalk/contract';
import type { ZodType } from 'zod';

/** An `ErrorResponse` from `/api/v1`, or a network or parse failure. */
export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: ErrorCode | 'network_error' | 'invalid_response',
    message: string,
    readonly details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

export interface ApiFetchOptions<T> {
  method?: 'GET' | 'POST';
  body?: unknown;
  signal?: AbortSignal;
  /** Parses the success response with a contract schema. */
  schema?: ZodType<T>;
}

/** Typed fetch on a relative `/api/v1/...` path, same origin, with the session cookie. */
export async function apiFetch<T>(path: string, options: ApiFetchOptions<T> = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: options.method ?? 'GET',
      credentials: 'same-origin',
      signal: options.signal,
      headers: options.body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch (cause) {
    throw new ApiRequestError(
      0,
      'network_error',
      cause instanceof Error ? cause.message : 'Network error',
    );
  }

  const payload: unknown = await response.json().catch(() => undefined);

  if (!response.ok) {
    const parsed = ErrorResponseSchema.safeParse(payload);
    if (parsed.success) {
      const { code, message, details } = parsed.data.error;
      throw new ApiRequestError(response.status, code, message, details ?? {});
    }
    throw new ApiRequestError(
      response.status,
      'invalid_response',
      `Request failed (${response.status}).`,
    );
  }

  if (!options.schema) return payload as T;
  const parsed = options.schema.safeParse(payload);
  if (!parsed.success) {
    throw new ApiRequestError(
      response.status,
      'invalid_response',
      'The response does not match the contract.',
    );
  }
  return parsed.data;
}
