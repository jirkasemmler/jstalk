import { CasesQuerySchema } from '@jstalk/contract';
import { getDb } from '@/server/db/client';
import { apiRoute, json } from '@/server/http/route';
import { listCases } from '@/server/queries/cases';

export const dynamic = 'force-dynamic';

export const GET = apiRoute({
  auth: 'session',
  query: CasesQuerySchema,
  handler: ({ actor, query }) => {
    if (actor.kind !== 'operator') throw new Error('unreachable: session auth');
    return json({ cases: listCases(getDb(), actor.operator.id, query.owner) });
  },
});
