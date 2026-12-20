import { createHash, timingSafeEqual } from 'node:crypto';
import { getConfig } from '../config';
import { ApiError } from '../http/errors';
import { getAuth } from './auth';

export interface Operator {
  id: string;
  name: string;
}

export type Actor = { kind: 'operator'; operator: Operator } | { kind: 'apiKey' };

/** The signed-in operator of a request, or null. */
export async function getOperator(request: Request): Promise<Operator | null> {
  const result = await getAuth().api.getSession({ headers: request.headers });
  if (!result) return null;
  return { id: result.user.id, name: result.user.name };
}

/** Compares two strings in constant time (hashing first, so lengths do not leak). */
export function safeEqual(a: string, b: string): boolean {
  const left = createHash('sha256').update(a).digest();
  const right = createHash('sha256').update(b).digest();
  return timingSafeEqual(left, right);
}

function hasValidApiKey(request: Request): boolean {
  const key = request.headers.get('x-api-key');
  return key !== null && safeEqual(key, getConfig().controlCenterApiKey);
}

const unauthenticated = () => new ApiError('unauthenticated', 'Sign in to use this endpoint.');

/** Session only. The API key is not accepted. */
export async function requireOperator(request: Request): Promise<Operator> {
  const operator = await getOperator(request);
  if (!operator) throw unauthenticated();
  return operator;
}

/** Session, or the control center API key (only `POST /calls` and `GET /operators`). */
export async function requireOperatorOrApiKey(request: Request): Promise<Actor> {
  const operator = await getOperator(request);
  if (operator) return { kind: 'operator', operator };
  if (hasValidApiKey(request)) return { kind: 'apiKey' };
  throw unauthenticated();
}
