# 0004 · API first, OpenAPI generated from Zod

Status: accepted · Date: 2026-12-20 · Amended by [0012](0012-ui-e2e-route-fixtures.md) (the mock server is for manual development, UI tests use route fixtures)

## Context

The operator UI and the separate control center both need the same behaviour, and a real call log feed should be able to replace the control center later. Several agents build in parallel, so the contract must be fixed early and must not drift from the code.

## Decision

- All behaviour goes through a REST API under `/api/v1`, JSON in and out. The UI and the control center are clients with no business logic.
- Every request and response body has a Zod schema. Handlers validate with those schemas.
- An OpenAPI 3.1 document is generated from the same Zod schemas, served at `/api/openapi.json`, committed as `openapi.json`, and rendered with Swagger UI at `/api/docs`.
- CI fails when the committed `openapi.json` differs from the generated one.
- UI and control center leaves develop against a mock server generated from `openapi.json`.

## Alternatives considered

- **Hand-written OpenAPI.** Drifts from the code without a strict check.
- **Server actions or tRPC.** Fast inside Next.js, but not a documented REST API the control center or a call log feed can use.
- **UI talks to the database directly.** Duplicates the case rules in two places.

## Consequences

- One source of truth for the contract; parallel work can start once the foundation merges.
- Every contract change is a small, separate pull request that regenerates `openapi.json`.
- Some boilerplate per endpoint (schema, handler, registration in the OpenAPI registry).
