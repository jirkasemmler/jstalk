import { CustomersQuerySchema } from '@jstalk/contract';
import { getDb } from '@/server/db/client';
import { apiRoute, json } from '@/server/http/route';
import { listCustomers } from '@/server/queries/customers';

export const dynamic = 'force-dynamic';

export const GET = apiRoute({
  auth: 'session',
  query: CustomersQuerySchema,
  handler: ({ query }) => json({ customers: listCustomers(getDb(), query.search) }),
});
