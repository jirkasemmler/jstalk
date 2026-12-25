# Running and developing JSTalk

How to run, test and change the apps. For what JSTalk is and why it exists, see the [main README](../README.md).

## Run it locally

There are two options. Both start the operator app and the control center with the same demo data and accounts.

1. **Standalone Node.js server:** best for development. Needs Node 22 or newer.
2. **Docker:** runs the production images. Needs only Docker.

### Option 1: Standalone Node.js server

Needs Node 22 or newer (`.nvmrc` says 24). On Node older than 24.18, `npm install` prints `EBADENGINE` warnings for Prism, which only `npm run mock` and some tests use; the app runs fine. No `.env` file is needed; `.env.example` lists the variables and their development defaults.

```bash
npm install
npm run dev
```

This applies the migrations, loads the demo data when the database is empty, and starts both apps.

| What | URL |
| --- | --- |
| Operator app (opens on the sign-in page) | <http://localhost:3000> |
| Control center (simulates calls) | <http://localhost:5173> |
| API documentation (Swagger UI) | <http://localhost:3000/api/docs> |

### Option 2: Docker

```bash
docker compose up -d --wait
```

The operator app is on <http://localhost>, the API docs on <http://localhost/api/docs> and the control center on <http://control.localhost> (Safari may need `127.0.0.1 control.localhost` in `/etc/hosts`). Data lives in a Docker volume and survives restarts; `docker compose down -v` deletes it, and the next start seeds again. Details: [docker/README.md](../docker/README.md). `bash docker/smoke.sh` checks the stack end to end and **deletes the compose project's volumes**.

### Demo accounts

The same for both options, created on the first start.

| Name | Email | Password |
| --- | --- | --- |
| Eva Nováková | `eva@jstalk.test` | `eva-demo-2026` |
| Tomáš Svoboda | `tomas@jstalk.test` | `tomas-demo-2026` |

Anyone can also create a new account from the sign-in page. There is no password reset.

The first start loads some demo data into the empty database.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Run both apps, migrate and seed |
| `npm run lint` | ESLint and Prettier check |
| `npm run typecheck` | `tsc` in all workspaces |
| `npm run test` | Unit and integration tests (Vitest) |
| `npm run test:e2e` | Playwright end-to-end tests of the operator app (builds it first) |
| `npm run test:e2e -w @jstalk/control-center` | Playwright end-to-end tests of the control center |
| `npm run openapi` | Generate `openapi.json` from the Zod schemas (`openapi:check` verifies it is up to date) |
| `npm run mock` | Prism mock server of the API on port 4010 |
| `docker compose up` | Run the production images locally |

## Tests

Install the browser for the end-to-end tests once with `npx playwright install chromium`. Integration tests (Vitest) call the API against a real SQLite database. End-to-end tests (Playwright) run in a browser against the built app: the UI specs use route fixtures ([ADR 0012](adr/0012-ui-e2e-route-fixtures.md)), and `apps/web/tests/e2e/journey/` runs the demo journey (take, promise, hand over, close, reopen), a repeat call and the seeded demo facts against the real API with seed data. The later additions have their own specs: call back in [`4.3-call-back/`](../apps/web/tests/e2e/4.3-call-back/), the voicemail message in [`4.5-voicemail/`](../apps/web/tests/e2e/4.5-voicemail/) and the control center's [`voicemail-message.spec.ts`](../apps/control-center/tests/e2e/2.3-control-center/voicemail-message.spec.ts), and an answered call by Anyone in [`answered-by-anyone.spec.ts`](../apps/control-center/tests/e2e/2.3-control-center/answered-by-anyone.spec.ts). Set `SCREENSHOTS=1` to also refresh the screenshots. CI runs all of it on every pull request.

## UI without the backend

To build the UI without the backend, run `npm run mock` (Prism, port 4010) and start the web app with `API_MOCK_URL=http://localhost:4010`. Sign-in stays real; `/api/v1` is answered from the examples in `openapi.json`.

