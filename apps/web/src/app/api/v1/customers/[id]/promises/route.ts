import { IdParamsSchema, PromiseRequestSchema } from '@jstalk/contract';
import { logCustomerPromise, operatorOf } from '@/server/case-actions';
import { getDb } from '@/server/db/client';
import { apiRoute, json } from '@/server/http/route';

export const dynamic = 'force-dynamic';

export const POST = apiRoute({
  auth: 'session',
  params: IdParamsSchema,
  body: PromiseRequestSchema,
  handler: ({ actor, params, body }) =>
    json(logCustomerPromise(getDb(), operatorOf(actor), params.id, body.text, Date.now()), 201),
});
