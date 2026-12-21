# 0003 · Next.js, Better Auth and SQLite

Status: accepted · Date: 2026-12-20 · Extended by [0008](0008-drizzle-ids-seq-time.md) (Drizzle) and [0009](0009-contract-package.md) (`packages/contract`)

## Context

One agent-built app must ship in a few hours with operator accounts, a REST API and a UI, and run with one command from a fresh clone. Scale is a few operators and about 50 calls a day.

## Decision

- **Next.js with TypeScript (strict)** for the operator UI and the REST API, in one app (`apps/web`), with route handlers under `/api/v1`.
- **Better Auth** for operator accounts with email and password: sign-up, sign-in, sign-out, no password reset.
- **SQLite** as the database, accessed through an ORM (Prisma or Drizzle, chosen in the foundation step and recorded in its own ADR).
- npm workspaces: `apps/web`, `apps/control-center`, `packages/ui`.

## Alternatives considered

- **Separate backend (Express, Fastify) and SPA.** Two deployables and more glue for no gain at this size.
- **Postgres.** Production-grade, but needs a server in development and in the hosted demo. SQLite is a file and needs nothing.
- **NextAuth / Auth.js or a hosted auth service.** Auth.js leans on OAuth and needs extra work for plain email and password; hosted services add an external dependency and secrets.

## Consequences

- One process serves UI and API, so the UI calls its own API with the same session cookie.
- SQLite needs a persistent file and single-writer hosting: no Cloud Run (see ADR 0006).
- No password reset, so no mail service.
