import { ERROR_CODES, type ErrorCode } from '@jstalk/contract';

/** The wire format. Wider than the documented `ErrorResponse`: stubs also send `not_implemented`. */
export interface ErrorBody {
  error: { code: ErrorCode; message: string; details: Record<string, unknown> };
}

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
): ErrorBody {
  return { error: { code, message, details } };
}

export function errorResponse(error: ApiError): Response {
  return Response.json(errorBody(error.code, error.message, error.details), {
    status: error.status,
  });
}
