import { RecordCallRequestSchema } from '@jstalk/contract';
import { recordCall } from '@/server/case-core';
import { getDb } from '@/server/db/client';
import { corsPreflight } from '@/server/http/cors';
import { apiRoute, json } from '@/server/http/route';

export const dynamic = 'force-dynamic';

export const POST = apiRoute({
  auth: 'sessionOrApiKey',
  cors: true,
  body: RecordCallRequestSchema,
  handler: ({ body }) => json(recordCall(getDb(), body, Date.now()), 201),
});
export const OPTIONS = corsPreflight;
