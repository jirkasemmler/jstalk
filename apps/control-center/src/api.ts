import type { OperatorRef, RecordCallRequest, RecordCallResponse } from '@jstalk/contract';
import type { AppConfig } from './config';

/** The API answered with a non-2xx status. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string | undefined,
    message: string,
    readonly issues: { path?: unknown[] }[],
  ) {
    super(message);
  }
}

/** The request never got an answer (offline, wrong URL, CORS, server down). */
export class NetworkError extends Error {}

async function request<T>(config: AppConfig, path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${config.apiBaseUrl}${path}`, {
      ...init,
      credentials: 'omit',
      headers: {
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        'X-API-Key': config.apiKey,
      },
    });
  } catch (cause) {
    throw new NetworkError('No response from the operator app.', { cause });
  }
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = (body as { error?: Record<string, unknown> } | null)?.error;
    const details = error?.details as { issues?: { path?: unknown[] }[] } | undefined;
    throw new ApiError(
      response.status,
      typeof error?.code === 'string' ? error.code : undefined,
      typeof error?.message === 'string' ? error.message : '',
      Array.isArray(details?.issues) ? details.issues : [],
    );
  }
  return body as T;
}

export async function listOperators(config: AppConfig): Promise<OperatorRef[]> {
  const body = await request<{ operators: OperatorRef[] }>(config, '/api/v1/operators');
  return body.operators;
}

export function recordCall(
  config: AppConfig,
  call: RecordCallRequest,
): Promise<RecordCallResponse> {
  return request<RecordCallResponse>(config, '/api/v1/calls', {
    method: 'POST',
    body: JSON.stringify(call),
  });
}
