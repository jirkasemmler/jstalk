import { CallBackRequestSchema, IdParamsSchema } from '@jstalk/contract';
import { operatorOf, recordCallBack } from '@/server/case-actions';
import { getDb } from '@/server/db/client';
import { apiRoute, json } from '@/server/http/route';

export const dynamic = 'force-dynamic';

export const POST = apiRoute({
  auth: 'session',
  params: IdParamsSchema,
  body: CallBackRequestSchema,
  handler: ({ actor, params, body }) =>
    json(recordCallBack(getDb(), operatorOf(actor), params.id, body, Date.now()), 201),
});
