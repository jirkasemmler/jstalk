# 0015 · The OpenAPI document and Swagger UI are public

Status: accepted · Date: 2026-12-21

## Context

The build task asks for a signed-in operator on every endpoint except sign-up and sign-in. The OpenAPI document (`/api/openapi.json`) and Swagger UI (`/api/docs`) are not part of `/api/v1`, and evaluators of the demo should be able to read the API without an account. The container health check, the deploy workflow and the end-to-end test setup also use `/api/openapi.json` to see that the app is up.

## Decision

`/api/openapi.json` and `/api/docs` are served without a session. Every endpoint under `/api/v1` checks its own access: a signed-in operator, or the API key on the two call feed endpoints ([ADR 0005](0005-control-center-separate-app.md)). From Swagger UI a call works after signing in, or with the key on those two endpoints.

The design system showcase at `/api/docs/ui` is public for the same reason (added 2026-12-25). It is a static page with made-up data that calls no API: the build of `apps/web` puts it in its `public` folder.

## Alternatives considered

- **Docs behind the session.** Hides the description, but not the API, which protects itself. It would also need another endpoint for the health checks.

## Consequences

- The repository is private, so this publishes the API description to anyone who reaches the app. It holds no data and no secrets.
- The health check, the deploy check and the test setup depend on `/api/openapi.json` staying open.
