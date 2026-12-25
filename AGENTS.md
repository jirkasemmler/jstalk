# AGENTS.md

Rules for every agent working in this repository. Keep this file short: role-specific procedures live in skills (`.claude/skills/`) and roles in agent definitions (`.claude/agents/`).

## What we build

A standalone tool for support operators of a small online store. It answers one question: **who called us and is still waiting for an answer?** Calls are simulated by a separate control center app.

- Product: [PRD](product/PRD/PRD.md) · [breadboard](product/PRD/breadboard.md) · [sketches](product/PRD/sketches.md)
- What to build, and the source of truth for scope: [build task](product/build/build-task.md). Where it differs from the PRD, the build task wins.

## Stack

- `apps/web`: Next.js with TypeScript (strict), the operator UI and the REST API under `/api/v1`.
- `apps/control-center`: a separate TypeScript single-page app (Vite with React), served on its own subdomain.
- `packages/contract`: the API contract as Zod schemas, shared by both apps ([ADR 0009](docs/adr/0009-contract-package.md)).
- `packages/ui`: the design system in code, used by both apps (build task section 14).
- Better Auth for operator accounts (sign-up, sign-in, sign-out; no password reset).
- SQLite through Drizzle ([ADR 0008](docs/adr/0008-drizzle-ids-seq-time.md)).
- npm workspaces, Docker, Caddy, Terraform on GCP, GitHub Actions.

## Commands

These are npm scripts in the root `package.json`. Keep the names; update this list if a script changes.

| Command | What it does |
| --- | --- |
| `npm run dev` | Run both apps, migrate and seed |
| `npm run lint` | ESLint and Prettier check |
| `npm run typecheck` | `tsc` in all workspaces |
| `npm run test` | Unit and integration tests (Vitest) |
| `npm run test:e2e` | Playwright end-to-end tests of the operator app (needs `npx playwright install chromium`) |
| `npm run test:e2e -w @jstalk/control-center` | Playwright end-to-end tests of the control center |
| `npm run showcase` | Design system showcase on port 6006 (`packages/ui`) |
| `npm run test:a11y` | Showcase build, then axe and e2e checks of `packages/ui` (needs `npx playwright install chromium`) |
| `npm run openapi` | Generate `openapi.json` from the Zod schemas |
| `npm run openapi:check` | Fail when `openapi.json` differs from the Zod schemas (CI) |
| `npm run mock` | Prism mock server from `openapi.json` on port 4010 |
| `npm run db:migrate` | Apply Drizzle migrations to `DATABASE_PATH` |
| `npm run db:seed` | Load the demo data if the database is empty |
| `docker compose up` | Run the production images locally |

## Rules for all agents

- **API first.** All behaviour goes through the API. The UI and the control center have no business logic. Every request and response has a Zod schema, and `openapi.json` is generated from those schemas, never edited by hand.
- **Case rules** are defined in section 2 of the build task. Don't change them without an ADR.
- **Tests:** integration and end-to-end first. Unit tests only for the critical core and the areas named in [ADR 0017](docs/adr/0017-component-and-config-unit-tests.md). Each acceptance criterion in a spec becomes a test.
- **File ownership.** Change only the files and folders your task owns. Shared files (database schema, Zod contract, `openapi.json`) change only through a small contract pull request.
- **Spec first.** Code from your reviewed spec in `docs/specs/`. If you must deviate, say so in the pull request description.
- **ADRs.** A decision that matters beyond your own task gets an architecture decision record in `docs/adr/`, in the same pull request. Use the `write-adr` skill.
- **Self-review** before every hand-over or pull request. Use the `implement-task` skill.
- **No-gos** (PRD chapter 5): no helpdesk features, no telephony, no automated follow-up, no integrations, no team lead dashboards, nothing built inside CloudTalk.
- **UI only from `packages/ui`.** Screens use its components and tokens, with no ad-hoc styling. A missing component goes into `packages/ui` in its own small pull request.
- **Secrets:** never commit keys or `.env` files. `.env.example` holds names and development defaults only, never real secrets.
- **Branches:** `task/<task id>-<short-name>` for leaves, `branch/<branch id>-<name>` for leads, pull requests into `main`.
- **Commits:** conventional style (`feat:`, `fix:`, `test:`, `docs:`, `chore:`), small and focused.

## Roles

| Role | Model | Definition | Skill |
| --- | --- | --- | --- |
| Orchestrator | Opus | main session | `orchestrate` |
| Spec writer | Opus | `.claude/agents/spec-writer.md` | `write-spec` |
| Designer | Sonnet | `.claude/agents/designer.md` | `frontend-design` |
| Implementer | Sonnet | `.claude/agents/implementer.md` | `implement-task` |
| Branch lead | Opus | `.claude/agents/lead.md` | `orchestrate` (lead part) |
| Reviewer | Opus | `.claude/agents/reviewer.md` | `review` |

## Setup for agents

Nothing to install. Anthropic's `frontend-design` skill is part of the repository, in `.claude/skills/frontend-design/`, unchanged and with its Apache 2.0 license.
