# JSTalk · From a missed call to an answered customer question

*Work in progress. The full one-page spec (problem, slice, what we left out, metrics, AI use, time spent) will be added here. See [PRD](product/PRD/PRD.md) and [CHANGELOG](product/CHANGELOG.md).*

A standalone tool for the support operators of a small online store. It answers one question: **who called us and is still waiting for an answer?**

**The problem.** A call log tracks calls, not customers. A customer calls while everyone is busy, tries again, reaches a colleague for 18 seconds, and the log marks the first call as resolved. Nobody owns the customer's question, and it slips. In our CloudTalk test an 18-second answered call from the same number marked an earlier missed call as resolved, whether or not the customer got an answer. ([PRD](product/PRD/PRD.md))

**What JSTalk does.**

- Every missed call or voicemail puts the caller on a **work list** as one waiting customer. Repeat calls join the same row instead of adding new ones.
- Each waiting customer has **one owner**. Operators take ownership themselves and can hand a customer over to a colleague.
- A conversation does not close anything. **An operator closes the case** once the customer got an answer. Every call and every action is on the customer's **timeline**.
- A strip at the top compares **what the call log says** with **who is really still waiting**.

Calls are simulated by a separate **control center** app that plays the phone system and talks to the operator app only through the API.

## Run it locally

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

### Demo accounts

Created by the seed.

| Name | Email | Password |
| --- | --- | --- |
| Eva Nováková | `eva@jstalk.test` | `eva-demo-2026` |
| Tomáš Svoboda | `tomas@jstalk.test` | `tomas-demo-2026` |

Anyone can also create a new account from the sign-in page. There is no password reset.

### Fresh demo data

A fresh database is seeded automatically on first start: Anna's three missed calls as one waiting customer, Petr's short answered call that the call log counts as resolved while he still waits, Marek's call solved on the first touch (no case), and Ola's promise owned by Tomáš. The seed is relative to the time of the first start and never runs again on a non-empty database, so waits keep growing and "today" empties out on an old database. To start over, delete the data (`apps/web/data/` locally, or the data volume in Docker, see below) and start again: the next start migrates and seeds again.

## Walk the demo journey

1. Sign in as Eva at <http://localhost:3000>. The work list shows the seeded customers. Look at the strip: the call log counts Petr's missed call as resolved, but Reality still counts him as waiting. **Customers** in the header lists everyone, also Marek, who isn't waiting, with a search by name or part of a number; a row opens the history.
2. Open the control center at <http://localhost:5173>, enter a new number in **From number** and press **Missed call**.
3. Back in the operator app, the new customer appears under **Nobody owns** (the list refreshes when you return to the tab). Press **Take**.
4. Open the customer and note its address (`/customers/<id>`). Press **Log a promise**, write what you promised and save.
5. Press **Call back** to simulate calling the customer: add a note and press **No answer** or **Customer answered**. The timeline shows the call and the case stays open (no phone rings).
6. Press **Hand over**, choose Tomáš Svoboda and confirm.
7. Sign out, sign in as Tomáš (a private window works) and open the customer from **Mine**. Press **Close case**, add an outcome and confirm.
8. A closed customer is no longer on the work list, so go back to the customer by its address (or with the browser's Back button). In Eva's window, open that address: it shows "No open case" and **Reopen** on the closed case. Press it. The case comes back with its original owner (Tomáš) and its original waiting time.
9. In the control center, record a second missed call from the same number while a case is open: still one row, with the call count going up and "Another call joined the case" on the timeline.
10. In the control center, leave **Operator** on **Anyone**, enter a duration and press **Answered call**: the timeline shows an answered call without a name.
11. In the control center, write a **Voicemail message** and press **Voicemail** with a new number: the work list shows the message shortened to one line, with the full text on hover, and the timeline shows it in full. The field is sent only with **Voicemail**; a promise, once logged, takes its place in the row.

## Run it with Docker

```bash
docker compose up -d --wait
```

The operator app is on <http://localhost>, the API docs on <http://localhost/api/docs> and the control center on <http://control.localhost> (Safari may need `127.0.0.1 control.localhost` in `/etc/hosts`). Same demo accounts. Data lives in a Docker volume and survives restarts; `docker compose down -v` deletes it, and the next start seeds again. Details: [docker/README.md](docker/README.md). `bash docker/smoke.sh` checks the stack end to end and **deletes the compose project's volumes**.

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

Install the browser for the end-to-end tests once with `npx playwright install chromium`. Integration tests (Vitest) call the API against a real SQLite database. End-to-end tests (Playwright) run in a browser against the built app: the UI specs use route fixtures ([ADR 0012](docs/adr/0012-ui-e2e-route-fixtures.md)), and `apps/web/tests/e2e/journey/` runs the demo journey (take, promise, hand over, close, reopen), a repeat call and the seeded demo facts against the real API with seed data. The later additions have their own specs: call back in [`4.3-call-back/`](apps/web/tests/e2e/4.3-call-back/), the voicemail message in [`4.5-voicemail/`](apps/web/tests/e2e/4.5-voicemail/) and the control center's [`voicemail-message.spec.ts`](apps/control-center/tests/e2e/2.3-control-center/voicemail-message.spec.ts), and an answered call by Anyone in [`answered-by-anyone.spec.ts`](apps/control-center/tests/e2e/2.3-control-center/answered-by-anyone.spec.ts). Set `SCREENSHOTS=1` to also refresh the screenshots. CI runs all of it on every pull request.

## Documentation

- [docs/README.md](docs/README.md): how the apps fit together, and the index of the architecture decision records in [docs/adr/](docs/adr/).
- Specs: [docs/specs/](docs/specs/). Product: [PRD](product/PRD/PRD.md), [build task](product/PRD/build-task.md).
- API: Swagger UI at `/api/docs`, the generated [openapi.json](openapi.json).
- Deployment to a GCP VM with Terraform: [deploy/README.md](deploy/README.md).
- Rules for agents working in the repository: [AGENTS.md](AGENTS.md).

## UI without the backend

To build the UI without the backend, run `npm run mock` (Prism, port 4010) and start the web app with `API_MOCK_URL=http://localhost:4010`. Sign-in stays real; `/api/v1` is answered from the examples in `openapi.json`.

## What competitors do

Based on vendors' public documentation and the hands-on [competitor analysis](product/research/competitors-missed-calls.md).

| Product                      | How it handles missed calls                                                                                                                                                                                                                                                |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CloudTalk** (baseline) | Automatic Callback redials missed callers (1 to 10 attempts), and missed calls can be resolved or assigned in the Phone app. A missed call counts as resolved after a callback or any answered call from the same number, however short. It does not track whether the customer actually got an answer. [Callback](https://www.cloudtalk.io/callback/) · [Competitor analysis](product/research/competitors-missed-calls.md) |
| **Aircall**                  | Callback requests, both from the queue and after an agent declines a call, plus AI Assist summaries. [Callback feature](https://aircall.com/features/callback)                                                                                                             |
| **Dialpad**                  | In-queue callback: the caller asks to be called back instead of waiting, and keeps their place in the queue. Voicemail transcription. [Help Center](https://help.dialpad.com/hc/en-us/articles/54929003760795-In-Queue-Callback)                                           |
| **Quo (formerly OpenPhone)** | Automatic SMS replies to missed calls and voicemails, plus Sona, an AI receptionist. [Missed call service](https://www.quo.com/features/missed-call-service)                                                                                                               |

**The gap:** all of them react to the missed call itself, with a callback, an SMS or AI. None of them tracks whether the customer actually got an answer to the question they called about.
