# JSTalk · No missed call slips through

A work list for the support operators of a small online store. It answers one question: **who called us and is still waiting for an answer?**

**Live links:**

- [Operator app](https://jstalk.jirisemmler.eu/): sign in as `eva@jstalk.test` / `eva-demo-2026` or `tomas@jstalk.test` / `tomas-demo-2026`.
- [Control center](https://control.jstalk.jirisemmler.eu/): simulates calls to the operator app. "Call log says" counts today's calls only, so record a few to see it change.
- [API documentation](https://jstalk.jirisemmler.eu/api/docs): Swagger UI, open without sign-in. The same API as an [OpenAPI JSON file](https://jstalk.jirisemmler.eu/api/openapi.json).
- [Design system showcase](https://jstalk.jirisemmler.eu/api/docs/ui): every component with live examples and props, open without sign-in. Locally, run `npm run showcase` and open <http://localhost:6006>.

## Demo video

<!-- TODO: replace VIDEO_ID with the YouTube video ID, set the chapter times and delete the "Coming soon" line. -->

[![Watch the JSTalk demo on YouTube](apps/web/tests/e2e/2.2.2-work-list/screenshots/work-list-1280.png)](https://www.youtube.com/watch?v=VIDEO_ID)

*Coming soon: the recording will be linked here.*

- `0:00` The problem: what the call log says and who is really waiting
- `0:00` A missed call puts a new customer on the work list
- `0:00` An operator takes the customer, logs a promise and calls back
- `0:00` A short answered call doesn't close the case
- `0:00` Handover to a colleague, who confirms the answer and closes the case
- `0:00` Reopening a case when the customer still needs an answer

## The problem

A small store selling made-to-order furniture has one or two busy people on the phone. A customer calls while everyone is talking, tries again and reaches a colleague for a few seconds. The call log says "resolved". The customer still has no answer, and nobody owns the question. A missed call is often a buyer asking something before ordering, so the store can lose the order without noticing.

I saw this in my own CloudTalk test: **an 18-second answered call marked an earlier missed call from the same number as resolved**, whatever was said in it.

## What competitors do

I tested CloudTalk, Aircall and Quo with real calls on 20 December 2026. Dialpad is from its public documentation. Details and sources: [competitor analysis](product/research/competitors-missed-calls.md).

| Product | Repeat calls from one customer | Owner | When a missed call is done |
| --- | --- | --- | --- |
| **CloudTalk** | Separate rows | Per call | Manual resolve, a callback, or any answered call from that number |
| **Aircall** | One conversation | One per conversation | Closed by hand, or automatically after a call |
| **Quo** (formerly OpenPhone) | One thread | None, shared inbox | Marked as done by hand |
| **Dialpad** | Grouping not documented | Not documented | Marked as read; queue callbacks end with a disposition |

**The gap:** all of them track calls and actions. I found none that asks whether the customer got an answer.

## The slice I built

**JSTalk tracks the waiting customer, not the call:** a customer stays on the work list until an operator confirms that they got an answer.

1. A missed call or voicemail puts the **customer** on the work list. Repeat calls join the same row.
2. Each waiting customer has **one owner**, who can log a promise, record a call back or hand the customer over.
3. A conversation closes nothing. **An operator closes the case** by confirming that the customer got an answer, and can reopen it.
4. The top of the list compares **what the call log says** with **who is really waiting**.

Every call, voicemail message and action stays on the customer's timeline, and a **Customers** page finds anyone who has called. Calls come from a separate control center app, which uses the same API a real call log feed would.

## What I left out

- **Real telephony, automatic callbacks, SMS and AI answering.** Competitors already offer them, and they handle the attempt, not the answer.
- **Helpdesk features, integrations and other channels.** They would turn a small tool into a big one.
- **Team lead dashboards.** The operator is the only user of this version.
- **Transcription and AI summaries.** These are the first candidates for a next version.

## What I would measure

- **Main:** the time from the first missed call until an operator confirms the customer got an answer.
- **Supporting:** how many customers are still waiting at the end of the day, and for how long.
- **Business:** orders from customers whose missed call was followed up.

## Assumptions

- A caller who gets no answer orders less often. This is **untested**, so I claim no sales increase. The business metric is how I would test it.
- One phone number is one customer, with at most one open case.
- The operator's judgement decides what counts as an answer.
- The prototype is sized for a few operators and about 50 calls a day.

## Run it locally

There are two options. Both start the operator app and the control center, which simulates calls, and load some demo data on the first start.

**Option 1: Standalone Node.js server** (Node 22 or newer). Opens at <http://localhost:3000>, with the control center at <http://localhost:5173>.

```bash
npm install && npm run dev
```

**Option 2: Docker.** Opens at <http://localhost>, with the control center at <http://control.localhost>.

```bash
docker compose up
```

Sign in with the same demo accounts as in the live app. Ports, commands and tests: [docs/development.md](docs/development.md).

## How I used AI

I worked with **Claude**, **Codex**, **Grok** and **Mistral**. They researched the problem and challenged my ideas. Claude Code then wrote the specs, code and tests. The product decisions were mine.

1. **Research.** Four AI agents studied the problem independently. I compared their findings and tested the competitors with real calls. See the [research](product/research/).
2. **PRD.** I wrote it with AI, using the [Shape Up](https://basecamp.com/shapeup) method, and let the other models challenge it. The biggest change: at first every call was a case, now only a waiting customer is. See the [PRD](product/PRD/PRD.md) and [how it changed](product/CHANGELOG.md).
3. **Decisions and specs.** Each important technical decision has a short record (ADR), and each task has a spec that was reviewed before any code. See the [ADRs](docs/adr/) and [specs](docs/specs/).
4. **Agents and skills.** Before the build, I set up an [agent](.claude/agents/) for each role, such as designer, implementer and reviewer, and [skills](.claude/skills/) for the repeated work.
5. **Build.** The [tasks](product/build/build-task.md) form a DAG (directed acyclic graph): a task starts only when everything it depends on is done, so independent tasks run in parallel. I approved the specs and the design before any code.
6. **Second round.** I tried the first version and asked for [five changes](product/feedback/feedback-next-version.md). A new round of agents built them.

The [token usage](docs/ai-usage.md) of the first version is recorded too.

<!-- TODO before submitting: add a "Time spent" section with the hours. The assignment asks for it. -->

---

## Repository layout

The repository holds the code, the way to run it, and the product work behind it.

| Folder | What it is for |
| --- | --- |
| [`apps/web`](apps/web/) | The operator app and the REST API. All business logic and the database are here. |
| [`apps/control-center`](apps/control-center/) | The demo app that simulates calls. It is separate, so it can use only the API, as a real call feed would. |
| [`packages/contract`](packages/contract/) | The API contract as Zod schemas. Both apps share it, and `openapi.json` is generated from it. |
| [`packages/ui`](packages/ui/) | The design system: the components and styles that both apps are built from. |
| [`docker`](docker/) | Dockerfiles, start scripts and the Caddy configuration for the three containers. |
| [`deploy`](deploy/) | Terraform for the Google Cloud server, and the deployment manual. |
| [`.github/workflows`](.github/workflows/) | Checks on every pull request, and the deployment after a merge to `main`. |
| [`docs`](docs/) | Technical documentation: decision records in `adr`, task specs in `specs`, and the AI token usage. |
| [`product/PRD`](product/PRD/) | What to build and why: the PRD, breadboard and sketches. |
| [`product/research`](product/research/) | Research by the AI agents, their PRD reviews, and the competitor analysis. |
| [`product/build`](product/build/) | What the AI agents built from: the build task, the orchestrator prompt and the progress log. |
| [`product/feedback`](product/feedback/) | Feedback on the first version, which became the second round. |
| [`tools`](tools/) | A small local replacement for an npm package that the mock API server installs but never uses. |
| [`.claude`](.claude/) | Agent roles and skills for Claude Code. The rules for all agents are in [AGENTS.md](AGENTS.md). |

## App architecture

JSTalk runs on one Google Cloud server as three containers. Everything that must survive a restart is on one data disk, mainly in a single SQLite file. The diagram and where the data is stored: [architecture](docs/architecture.md).

### Containers

JSTalk runs as three containers, started by one `docker-compose.yml` on the server and on a laptop. Only `caddy` publishes ports; the other two are reachable only through it.

| Container | What it does | Image | Port | Data it keeps |
| --- | --- | --- | --- | --- |
| `web` | Operator app (Next.js) and the REST API under `/api/v1`. On each start it migrates the database, then seeds it if it is empty. | Built from `docker/web.Dockerfile` (Node 24) | 3000, internal | SQLite database in `/data` |
| `control-center` | Static page that simulates calls. It writes its API address and key to `config.js` on start. | Built from `docker/control-center.Dockerfile` (static files served by Caddy) | 8080, internal | None |
| `caddy` | Routes both host names to the right container and manages the HTTPS certificates. | `caddy:2.10-alpine`, used as published | 80 and 443, public | Certificates in `/data` |

- **Start order:** `caddy` waits until the health checks of the other two pass.
- **Restarts:** all three use `restart: unless-stopped`, so they return after a crash or a server reboot.
- **Local difference:** `docker-compose.override.yml` builds the images on the laptop and sets development secrets. The server never uses that file.
- **Outside Docker:** the deploy agent is a system service on the server, not a container.

## Documentation

**Product**

- [PRD](product/PRD/PRD.md), with the [breadboard](product/PRD/breadboard.md) and [sketches](product/PRD/sketches.md) of the main flows.
- [Competitor analysis](product/research/competitors-missed-calls.md), and the [research and PRD reviews](product/research/) by the AI agents.
- [Changelog](product/CHANGELOG.md): how the product idea changed, step by step. The first entries are in Czech.
- [Feedback on the first version](product/feedback/feedback-next-version.md).

**Technical**

- [Technical overview](docs/README.md): how the apps fit together, and the index of the [architecture decision records](docs/adr/).
- [Architecture](docs/architecture.md): the diagram, and where the data is stored.
- [Specs](docs/specs/) of the single tasks.
- API: [Swagger UI](https://jstalk.jirisemmler.eu/api/docs), or `/api/docs` on a local server, and the generated [openapi.json](openapi.json).
- [Development guide](docs/development.md): ports, commands and tests.
- [Docker setup](docker/README.md).
- [Deployment manual](deploy/README.md) for Google Cloud with Terraform.

**How it was built**

- [Build task](product/build/build-task.md), [orchestrator prompt](product/build/orchestrator-prompt.md) and [build progress](product/build/build-progress.md).
- [Rules for the AI agents](AGENTS.md), their [roles](.claude/agents/) and [skills](.claude/skills/).
- [AI token usage](docs/ai-usage.md) of the first version.
