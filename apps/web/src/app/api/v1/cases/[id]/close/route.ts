import { CloseRequestSchema, IdParamsSchema } from '@jstalk/contract';
import { closeCase, operatorOf } from '@/server/case-actions';
import { getDb } from '@/server/db/client';
import { apiRoute, json } from '@/server/http/route';

export const dynamic = 'force-dynamic';

export const POST = apiRoute({
  auth: 'session',
  params: IdParamsSchema,
  body: CloseRequestSchema,
  optionalBody: true,
  handler: ({ actor, params, body }) =>
    json(closeCase(getDb(), operatorOf(actor), params.id, body.outcome, Date.now())),
});
