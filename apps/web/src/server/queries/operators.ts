import { asc } from 'drizzle-orm';
import type { OperatorRef } from '@jstalk/contract';
import type { Db } from '../db/client';
import * as schema from '../db/schema';

/** Operators sorted by name; `id` and `name` only, never the email. */
export function listOperators(db: Db): OperatorRef[] {
  return db
    .select({ id: schema.user.id, name: schema.user.name })
    .from(schema.user)
    .orderBy(asc(schema.user.name), asc(schema.user.id))
    .all();
}
