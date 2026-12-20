import { IdParamsSchema, NoteRequestSchema } from '@jstalk/contract';
import { addNote, operatorOf } from '@/server/case-actions';
import { getDb } from '@/server/db/client';
import { apiRoute, json } from '@/server/http/route';

export const dynamic = 'force-dynamic';

export const POST = apiRoute({
  auth: 'session',
  params: IdParamsSchema,
  body: NoteRequestSchema,
  handler: ({ actor, params, body }) =>
    json(addNote(getDb(), operatorOf(actor), params.id, body.text, Date.now()), 201),
});
