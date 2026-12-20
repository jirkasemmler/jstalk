import { IdParamsSchema } from '@jstalk/contract';
import { getDb } from '@/server/db/client';
import { apiRoute, json } from '@/server/http/route';
import { loadCustomer } from '@/server/queries/customer';

export const dynamic = 'force-dynamic';

export const GET = apiRoute({
  auth: 'session',
  params: IdParamsSchema,
  handler: ({ params }) => json(loadCustomer(getDb(), params.id)),
});
