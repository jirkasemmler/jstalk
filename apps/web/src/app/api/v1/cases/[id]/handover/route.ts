import { HandoverRequestSchema, IdParamsSchema } from '@jstalk/contract';
import { handOverCase, operatorOf } from '@/server/case-actions';
import { getDb } from '@/server/db/client';
import { apiRoute, json } from '@/server/http/route';

export const dynamic = 'force-dynamic';

export const POST = apiRoute({
  auth: 'session',
  params: IdParamsSchema,
  body: HandoverRequestSchema,
  handler: ({ actor, params, body }) =>
    json(handOverCase(getDb(), operatorOf(actor), params.id, body.operatorId, Date.now())),
});
