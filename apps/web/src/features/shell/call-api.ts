import { ApiRequestError } from '@/lib/api-client';
import type { ErrorCode } from '@jstalk/contract';

/** An `ErrorResponse`, widened with the two failures that happen in the browser. */
export interface ClientErrorResponse {
  error: {
    code: ErrorCode | 'network_error' | 'invalid_response';
    message: string;
    details?: Record<string, unknown>;
  };
}

export type ApiResult<T> = T | ClientErrorResponse;

export const NETWORK_ERROR_MESSAGE = 'Could not reach the server. Try again.';

/** True when `result` is an error answer, not data. Data from the contract never has a top-level `error`. */
export function isApiError<T>(result: ApiResult<T>): result is ClientErrorResponse {
  return typeof result === 'object' && result !== null && 'error' in result;
}

/**
 * Runs one API request (usually `() => apiFetch(path, { schema })`) and turns every failure into
 * a typed error answer. A `401` calls `onUnauthenticated` once; the error is still returned.
 */
export async function callApi<T>(
  request: () => Promise<T>,
  onUnauthenticated: () => void,
): Promise<ApiResult<T>> {
  try {
    return await request();
  } catch (cause) {
    if (!(cause instanceof ApiRequestError)) {
      return { error: { code: 'network_error', message: NETWORK_ERROR_MESSAGE } };
    }
    if (cause.status === 401) onUnauthenticated();
    if (cause.code === 'network_error') {
      return { error: { code: 'network_error', message: NETWORK_ERROR_MESSAGE } };
    }
    return {
      error: {
        code: cause.code,
        message: cause.message,
        ...(Object.keys(cause.details).length > 0 ? { details: cause.details } : {}),
      },
    };
  }
}
