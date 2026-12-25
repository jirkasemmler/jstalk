# 0018 · Calls have a direction, and an answered call may have no operator

Status: accepted · Date: 2026-12-22

## Context

The next version (build task section 15) records calls the operator makes to a customer, and answered calls sent without choosing who picked up. Until now every call was incoming, an answered call had to name an operator, and a database check enforced that.

## Decision

- A call has a `direction`, `incoming` or `outgoing`. Existing calls are incoming. An outgoing call is `answered` or `no_answer`, always names the operator and has no duration.
- An incoming answered call may have no operator. The app doesn't know who picked up, so it stores nobody and never picks one.
- The check constraint `calls_answered_fields` lists every allowed combination of direction, type and fields ([spec 4.0](../specs/4.0-contract.md)).
- SQLite changes a check constraint only by rebuilding the table. `migrateDb` turns foreign keys off around the migrations, runs `foreign_key_check` afterwards, fails if it reports anything and turns them back on.

## Alternatives considered

- **A separate table for outgoing calls.** No change to incoming calls, but the timeline would merge two kinds of the same thing.
- **A random or default operator for an anonymous answered call.** The timeline would say that someone spoke to the customer who didn't.
- **Dropping the check constraint.** No rebuild, but nothing but the code would keep the fields consistent.

## Consequences

- A query that is about customers calling us must filter on `direction`; counting all calls now includes our own.
- Code that shows an operator of an answered call must handle none.
- Migrations run with foreign keys off, so only the check afterwards catches a broken reference, and it does so after the migration has been committed.
