import { IdParamsSchema } from '@jstalk/contract';
import { getDb } from '@/server/db/client';
import { apiRoute, json } from '@/server/http/route';
import { loadTimeline } from '@/server/queries/timeline';

export const dynamic = 'force-dynamic';

export const GET = apiRoute({
  auth: 'session',
  params: IdParamsSchema,
  handler: ({ params }) => json(loadTimeline(getDb(), params.id)),
});
