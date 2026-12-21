# 0009 · `packages/contract` holds the API contract

Status: accepted · Date: 2026-12-21

## Context

The web app serves the API, the control center calls it, and the UI leaves need its types. If the Zod schemas lived inside `apps/web`, the control center would import from another app. [ADR 0004](0004-api-first-openapi-from-zod.md) already says the schemas are the single source of the contract.

## Decision

- The Zod schemas of every request and response, the error codes, the text limits (`TEXT_LIMITS`) and the OpenAPI registry live in `packages/contract` (`@jstalk/contract`). Both apps import it. Its own script writes `openapi.json`, and the web app serves `/api/openapi.json` from the same registry.
- It is a TypeScript source package (no build step). Next.js transpiles it through `transpilePackages`; Vite and Vitest read it directly.
- Zod 4 with `@asteasolutions/zod-to-openapi` 8, which generates OpenAPI 3.1.
- `npm run openapi` writes `openapi.json`; `npm run openapi:check` fails on drift, and CI runs it.
- The registry describes the final contract. Stub handlers answering `501` are not registered.
- A change to the package, the database schema or `openapi.json` is a small contract pull request.

## Alternatives considered

- **Schemas inside `apps/web`.** The control center would depend on the other app.
- **A compiled package.** Adds a build step and a watch mode for no gain at this size.
- **Generating types from `openapi.json`.** Gives up the Zod validation at runtime that the handlers rely on.

## Consequences

- One edit changes the validation, the types, the Swagger UI and the mock server together.
- The contract package must stay free of server and browser APIs, so every app can use it.
