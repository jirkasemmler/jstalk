import { getConfig } from '@/server/config';
import { getDb } from '@/server/db/client';
import { apiRoute, json } from '@/server/http/route';
import { loadSummary } from '@/server/queries/summary';

export const dynamic = 'force-dynamic';

export const GET = apiRoute({
  auth: 'session',
  handler: () => json(loadSummary(getDb(), Date.now(), getConfig().appTimeZone)),
});
