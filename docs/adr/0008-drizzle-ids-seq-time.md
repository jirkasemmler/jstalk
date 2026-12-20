# 0008 · Drizzle on SQLite, ids, sequence numbers and time

Status: accepted · Date: 2026-12-21

## Context

The case rules need a database that enforces "one open case per customer", a deterministic order when timestamps are equal, and a clear meaning of "today". Better Auth needs an adapter for the same database. The Docker image should stay small.

## Decision

- **ORM:** Drizzle with `better-sqlite3`. Schema in `apps/web/src/server/db/schema.ts`, SQL migrations in `src/server/db/migrations/`, applied by `npm run db:migrate`. Foreign keys and WAL mode are on.
- **One open case per customer** is a partial unique index, `cases_one_open_per_customer ON cases(customer_id) WHERE closed_at IS NULL`. The check that an `answered` call has a duration and an operator is a table check constraint.
- **Ids** are text: a prefix and a 21 character nanoid (`cus_…`, `call_…`, `case_…`, `evt_…`). Operator ids are Better Auth's own.
- **Order:** calls and case events carry a global, monotonic `seq` from a one-row `sequence` table (R40). Every write runs in one `BEGIN IMMEDIATE` transaction (R41), so writers serialise and `seq` follows commit order. Timelines sort by time, then by `seq`.
- **Time** is stored as integer Unix milliseconds. The API sends ISO 8601 UTC strings.
- **"Today"** is the calendar day in `APP_TIME_ZONE` (default `Europe/Prague`), from local midnight until now. The container clock runs in UTC, so the zone is configuration, not the server's.

## Alternatives considered

- **Prisma.** No partial indexes in its schema language and a query engine binary to ship in Docker.
- **UUIDs or autoincrement ids.** UUIDs are unreadable in logs and URLs; autoincrement ids leak counts and are not stable across seeds.
- **Ordering by timestamp alone.** Ties are common (an `opened` event shares its call's `startedAt`), so the order would be undefined.
- **ISO strings in SQLite.** Sorting works, but comparing and subtracting needs conversions everywhere.

## Consequences

- The database, not only the code, rejects a second open case; the race on `POST /calls` becomes a retry as a join.
- Only one process may write at a time. Fine for a prototype on one VM.
- Dates need conversion at the API edge, in one place (the contract schemas and the query layer).
- A hosted demo keeps its seeded waits growing; deleting the data volume gives a fresh seed.
