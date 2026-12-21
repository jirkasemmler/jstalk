# 0007 · Integration and end-to-end tests over many unit tests

Status: accepted · Date: 2026-12-20 · Amended by [0017](0017-component-and-config-unit-tests.md)

## Context

The value of the app lies in a few case rules and one demo journey across two apps. Agents build in parallel and a reviewer must be able to trust that the rules hold when the parts are put together.

## Decision

- **Integration tests (Vitest)** call the API endpoints against a real SQLite test database and cover every case rule.
- **End-to-end tests (Playwright)** run the full demo journey in a browser against the built app with seed data, plus a repeat call joining the same waiting customer.
- **Unit tests only for the critical core:** the rule that decides whether a call opens, joins or leaves a case, and phone number normalisation.
- Each acceptance criterion in a spec becomes a test. No coverage threshold.

## Alternatives considered

- **Mostly unit tests with mocks.** Fast, but they test mocks rather than the rules as wired, and miss integration faults between parallel leaves.
- **Only end-to-end tests.** Slow and too coarse to pin down which case rule broke.

## Consequences

- Tests exercise the real database and routes, so they are slower but meaningful.
- The test database must be created and migrated per run.
- CI runs both kinds on every pull request.
