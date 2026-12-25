import { sql } from 'drizzle-orm';
import type { SummaryResponse } from '@jstalk/contract';
import type { Db } from '../db/client';
import { localDateString, startOfLocalDay } from '../time';

/** R30-R32 · The call log's view of today next to the number of customers who still wait. */
export function loadSummary(db: Db, now: number, timeZone: string): SummaryResponse {
  const start = startOfLocalDay(now, timeZone);

  const counts = db.get<{ answered: number; missed: number; resolved: number }>(sql`
    SELECT
      COALESCE(SUM(CASE WHEN m.type = 'answered' THEN 1 ELSE 0 END), 0) AS answered,
      COALESCE(SUM(CASE WHEN m.type <> 'answered' THEN 1 ELSE 0 END), 0) AS missed,
      COALESCE(SUM(CASE WHEN m.type <> 'answered' AND EXISTS (
        SELECT 1 FROM calls a
        WHERE a.customer_id = m.customer_id
          AND a.direction = 'incoming'
          AND a.type = 'answered'
          AND a.started_at > m.started_at
          AND a.started_at <= ${now}
      ) THEN 1 ELSE 0 END), 0) AS resolved
    FROM calls m
    WHERE m.direction = 'incoming' AND m.started_at >= ${start} AND m.started_at <= ${now}
  `);

  const reality = db.get<{ waiting: number; unowned: number }>(sql`
    SELECT
      COUNT(*) AS waiting,
      COALESCE(SUM(CASE WHEN owner_id IS NULL THEN 1 ELSE 0 END), 0) AS unowned
    FROM cases WHERE closed_at IS NULL
  `);

  return {
    date: localDateString(now, timeZone),
    timeZone,
    callLog: {
      answeredCalls: counts.answered,
      missedCalls: counts.missed,
      resolvedMissedCalls: counts.resolved,
    },
    reality: { waitingCustomers: reality.waiting, unownedCustomers: reality.unowned },
  };
}
