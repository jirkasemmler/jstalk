import { ERROR_CODES, type ErrorCode, type ErrorResponse } from '@jstalk/contract';

/** Thrown by handlers; the route wrapper turns it into an `ErrorResponse`. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  readonly details: Record<string, unknown>;

  constructor(code: ErrorCode, message: string, details: Record<string, unknown> = {}) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = ERROR_CODES[code];
    this.details = details;
  }
}

export function errorBody(
  code: ErrorCode,
  message: string,
  details: Record<string, unknown> = {},
): ErrorResponse {
  return { error: { code, message, details } };
}

export function errorResponse(error: ApiError): Response {
  return Response.json(errorBody(error.code, error.message, error.details), {
    status: error.status,
  });
}
