import { z } from './zod';

export const ERROR_CODES = {
  validation_error: 400,
  invalid_json: 400,
  unauthenticated: 401,
  not_found: 404,
  case_closed: 409,
  case_already_open: 409,
  case_already_owned: 409,
  case_unowned: 409,
  case_not_closed: 409,
  other_case_open: 409,
  not_last_closed_case: 409,
  unknown_operator: 422,
  already_owner: 422,
  handover_to_self: 422,
  internal_error: 500,
  not_implemented: 501,
} as const;

export type ErrorCode = keyof typeof ERROR_CODES;

export const errorCodeSchema = z.enum(Object.keys(ERROR_CODES) as [ErrorCode, ...ErrorCode[]]);

export const ErrorResponseExample = {
  error: {
    code: 'case_closed' as ErrorCode,
    message: 'The case is closed.',
    details: {},
  },
};

export const ErrorResponseSchema = z
  .object({
    error: z.object({
      code: errorCodeSchema,
      message: z.string(),
      details: z.record(z.string(), z.unknown()).optional(),
    }),
  })
  .openapi('ErrorResponse', { example: ErrorResponseExample });

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;
