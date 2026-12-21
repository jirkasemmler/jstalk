import { getDb } from '@/server/db/client';
import { corsPreflight } from '@/server/http/cors';
import { apiRoute, json } from '@/server/http/route';
import { listOperators } from '@/server/queries/operators';

export const dynamic = 'force-dynamic';

export const GET = apiRoute({
  auth: 'sessionOrApiKey',
  cors: true,
  handler: () => json({ operators: listOperators(getDb()) }),
});
export const OPTIONS = corsPreflight;
