# 0012 · UI end-to-end tests use real sign-in and route fixtures

Status: accepted · Date: 2026-12-21

## Context

The UI leaves (2.2.1 to 2.2.4) are built while the API leaves (2.1.x) are still being written, and the foundation's API routes are stubs. The UI end-to-end tests still need data in states that a seeded database rarely has: empty lists, a `409` from a colleague who was faster, a `401` in the middle of a session. The Prism mock serves static examples only, with no filtering, error or empty states, and it is not wired into the built app.

## Decision

- **Sign-in is real.** Tests sign in the seeded operators (Eva, Tomáš) through the sign-in page, against the built app with the seed. `signInAs(page, who)` in `apps/web/tests/e2e/support/` does this and returns the operator's `{ id, name }`.
- **API data is fixed in the browser.** Every `/api/v1` response a test depends on is set with `routeJson(page, path, schema, body, status?)`, which parses the body with the `@jstalk/contract` schema (the error schema for a status of 400 or more) before answering through `page.route`. A fixture that drifts from the contract fails the test before the page loads.
- **Operator UI tests don't use Prism.** It serves manual development, the control center's own end-to-end tests, and one check that the mock starts and answers.
- **The real API is tested end to end in step 3**, in the journey tests, with no route fixtures.
- **One client address per test.** Better Auth rate-limits sign-in and sign-up per address in production mode. The shared `test` in `support/` gives each test its own `x-forwarded-for`, so a run that signs in many times is not throttled.

## Alternatives considered

- **Prism behind the built app.** No error, empty or filtered states, and it would put a mock into the production build path.
- **Seeding a database per test.** Realistic, but slow, and it ties UI tests to the API leaves that are not merged yet.
- **Fixtures typed only by TypeScript.** They would pass type checks and still drift from what the contract accepts at run time.

## Consequences

- UI leaves can be developed and tested before the API leaves merge.
- A route fixture proves the screen against the contract, not against the real handler. Step 3 covers the handler.
- The `401` mid-session check lives with the first pages that call the API (2.2.2, 2.2.3), using `routeJson`.
