import { EmptyRequestSchema, IdParamsSchema } from '@jstalk/contract';
import { reopenCase, operatorOf } from '@/server/case-actions';
import { getDb } from '@/server/db/client';
import { apiRoute, json } from '@/server/http/route';

export const dynamic = 'force-dynamic';

export const POST = apiRoute({
  auth: 'session',
  params: IdParamsSchema,
  body: EmptyRequestSchema,
  optionalBody: true,
  handler: ({ actor, params }) =>
    json(reopenCase(getDb(), operatorOf(actor), params.id, Date.now())),
});
