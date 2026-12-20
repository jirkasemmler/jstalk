import type { Actor } from '@/server/auth/guards';
import { ApiError } from '@/server/http/errors';
import type { ActingOperator } from './actions';

/** The operator of a `session` route. The API key alone never reaches an action handler. */
export function operatorOf(actor: Actor): ActingOperator {
  if (actor.kind !== 'operator')
    throw new ApiError('unauthenticated', 'Sign in to use this endpoint.');
  return { id: actor.operator.id };
}
