import type { OperatorRef } from '@jstalk/contract';
import type { Db } from '../db/client';
import * as schema from '../db/schema';

/** Operators sorted by name (Czech collation, case-insensitive); `id` and `name` only, never the email. */
export function listOperators(db: Db): OperatorRef[] {
  return db
    .select({ id: schema.user.id, name: schema.user.name })
    .from(schema.user)
    .all()
    .sort((a, b) => a.name.localeCompare(b.name, 'cs') || a.id.localeCompare(b.id));
}
