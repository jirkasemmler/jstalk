# 0015 · The OpenAPI document and Swagger UI are public

Status: accepted · Date: 2026-12-21

## Context

The build task asks for a signed-in operator on every endpoint except sign-up and sign-in. The OpenAPI document (`/api/openapi.json`) and Swagger UI (`/api/docs`) are not part of `/api/v1`, and evaluators of the demo should be able to read the API without an account.

## Decision

`/api/openapi.json` and `/api/docs` are served without a session. Every endpoint under `/api/v1` still needs a signed-in operator, or the API key on the two call feed endpoints ([ADR 0005](0005-control-center-separate-app.md)), so trying a call from Swagger UI works only after signing in.

## Alternatives considered

- **Docs behind the session.** Stricter, but it hides only a description that is also committed to the repository as `openapi.json`.

## Consequences

- Anyone who reaches the app can read the API description. It holds no data and no secrets.
- If the repository or the API ever needs to be private, this decision must be revisited.
