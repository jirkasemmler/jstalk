# JSTalk · No missed call slips through

A work list for the support operators of a small online store. It answers one question: **who called us and is still waiting for an answer?**

**Live links:**

- [Operator app](https://jstalk.jirisemmler.eu/): sign in with a demo account from [Run it locally](#run-it-locally).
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

We saw this in our own CloudTalk test: **an 18-second answered call marked an earlier missed call from the same number as resolved**, whatever was said in it.

## What competitors do

We tested CloudTalk, Aircall and Quo with real calls on 20 December 2026. Dialpad is from its public documentation. Details and sources: [competitor analysis](product/research/competitors-missed-calls.md).

| Product | Repeat calls from one customer | Owner | When a missed call is done |
| --- | --- | --- | --- |
| **CloudTalk** | Separate rows | Per call | Manual resolve, a callback, or any answered call from that number |
| **Aircall** | One conversation | One per conversation | Closed by hand, or automatically after a call |
| **Quo** (formerly OpenPhone) | One thread | None, shared inbox | Marked as done by hand |
| **Dialpad** | Grouping not documented | Not documented | Marked as read; queue callbacks end with a disposition |

**The gap:** all of them track calls and actions. We found none that asks whether the customer got an answer.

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

Sign in as `eva@jstalk.test` / `eva-demo-2026` or `tomas@jstalk.test` / `tomas-demo-2026`. Ports, commands and tests: [docs/development.md](docs/development.md).

## The slice we built

1. A missed call or voicemail puts the **customer** on the work list. Repeat calls join the same row.
2. Each waiting customer has **one owner**, who can log a promise, record a call back or hand the customer over.
3. A conversation closes nothing. **An operator closes the case** by confirming that the customer got an answer, and can reopen it.
4. The top of the list compares **what the call log says** with **who is really waiting**.

Every call, voicemail message and action stays on the customer's timeline, and a **Customers** page finds anyone who has called. Calls come from a separate control center app, which uses the same API a real call log feed would.

## What we left out

- **Real telephony, automatic callbacks, SMS and AI answering.** Competitors already offer them, and they handle the attempt, not the answer.
- **Helpdesk features, integrations and other channels.** They would turn a small tool into a big one.
- **Team lead dashboards.** The operator is the only user of this version.
- **Transcription and AI summaries.** These are the first candidates for a next version.

## What we would measure

- **Main:** the time from the first missed call until an operator confirms the customer got an answer.
- **Supporting:** how many customers are still waiting at the end of the day, and for how long.
- **Business:** orders from customers whose missed call was followed up.

## Assumptions

- A caller who gets no answer orders less often. This is **untested**, so we claim no sales increase. The business metric is how we would test it.
- One phone number is one customer, with at most one open case.
- The operator's judgement decides what counts as an answer.
- The prototype is sized for a few operators and about 50 calls a day.

## How I used AI

I worked with **Claude**, **Codex**, **Grok** and **Mistral** (in its Vibe app). They gave me independent research and criticism of the PRD, and Claude then wrote the specs, code and tests. The product decisions were mine.

Each step produced a document that the next step started from:

1. **Research and competitor analysis.** Four AI agents studied the problem independently, starting from customer needs (Opportunity Solution Tree). I compared their findings, then tested CloudTalk, Aircall and Quo with real calls, which corrected a claim in my first draft. Output: [research](product/research/) and [competitor analysis](product/research/competitors-missed-calls.md).
2. **PRD.** I wrote it in conversation with AI, using the [Shape Up](https://basecamp.com/shapeup) method: problem, appetite, solution, rabbit holes and no-gos, plus a breadboard and rough sketches. Codex, Grok and Mistral then challenged it, and the product changed: at first every call was a case, now only a waiting customer is. Output: [PRD](product/PRD/PRD.md) and [how it changed](product/CHANGELOG.md).
3. **Architecture decision records (ADRs).** Each important technical decision has a short record with its context, alternatives and consequences. Output: [18 ADRs](docs/adr/).
4. **Specs.** One contract spec came first, with the data model, the API and the case rules. The specs of the single tasks followed in parallel. A separate agent reviewed each spec before any code. Acceptance criteria are written as Given / When / Then, and each one becomes a test. Output: [specs](docs/specs/).
5. **Skills and agents.** Before any code, I set up five agent roles (spec writer, designer, implementer, branch lead and reviewer) and five skills for the repeated work: orchestrating, writing specs, writing ADRs, implementing a task and reviewing. The designer also used Anthropic's `frontend-design` skill. Each role had its own instructions and model. Output: [agents](.claude/agents/) and [skills](.claude/skills/).
6. **Build as a DAG.** The [build tasks](product/build/build-task.md) form a directed acyclic graph: a task starts only when everything it depends on is merged, so independent tasks run in parallel waves. The first version came from one Claude Code session with an orchestrator and 48 sub-agents: Opus wrote and reviewed the specs, Sonnet wrote the code. I approved the specs and the design before any code, and the first working parts before integration.
7. **Second round.** I tried the first version and wrote five points of feedback. A new round of agents built them.

Separate agents reviewed the pull requests, and automated tests run on every one. The agents' rules are in [AGENTS.md](AGENTS.md), and the token usage of the first version is in [docs/ai-usage.md](docs/ai-usage.md).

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
| [`tools`](tools/) | A small stand-in for an npm package with known vulnerabilities, which the mock API server depends on. |
| [`.claude`](.claude/) | Agent roles and skills for Claude Code. The rules for all agents are in [AGENTS.md](AGENTS.md). |

## App architecture

JSTalk runs on one Google Cloud server as three containers. Everything that must survive a restart is on one data disk, mainly in a single SQLite file.

### How it fits together

```mermaid
flowchart TB
  operator["<b>Operator browser</b><br/>Work list, customers and case actions"]
  demo["<b>Control center browser</b><br/>Loads the page, then sends calls to the web API"]

  subgraph vm["Google Cloud VM with Docker Compose"]
    caddy["<b>caddy</b><br/>Reverse proxy and HTTPS<br/>Only container with public ports (80 and 443)"]
    web["<b>web</b><br/>Next.js: operator app and REST API<br/>Runs database migrations on start<br/>Only container that uses the database"]
    cc["<b>control-center</b><br/>Static page, simulates calls<br/>API address set on start<br/>Stores no data"]
    subgraph disk["Persistent data disk: /mnt/disks/data"]
      db[("<b>jstalk/app.db</b><br/>SQLite: accounts, calls and cases")]
      certs[("<b>caddy/</b><br/>HTTPS certificates")]
    end
    agent["<b>Deploy agent</b> (system service, not a container)<br/>Checks for a new version every 10 seconds,<br/>pulls its images and updates the containers"]
  end

  actions["<b>GitHub Actions</b><br/>A merge to main builds two images"]
  registry["<b>Artifact Registry</b><br/>Both images, tagged by commit"]

  operator -->|jstalk.jirisemmler.eu| caddy
  demo -->|control.jstalk.jirisemmler.eu| caddy
  caddy --> web
  caddy --> cc
  caddy --> certs
  web --> db
  actions -->|pushes images| registry
  actions -->|sets the version| agent
  registry -->|images pulled| agent

  style db stroke:#2a78d6,stroke-width:3px
```

The containers can be replaced at any time; the highlighted database file cannot. This design allows one server and one `web` container, because SQLite is a local file.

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

### Where the data is

All business data is in one SQLite file, `app.db`. On the server it sits on a separate persistent disk, so it survives redeploys, reboots and a replaced server.

| Data | On the server | Locally with Docker | Locally with `npm run dev` |
| --- | --- | --- | --- |
| Database | `/mnt/disks/data/jstalk/app.db` | Volume `jstalk-data` | `apps/web/data/app.db` |
| HTTPS certificates | `/mnt/disks/data/caddy` | Volume `caddy-data` | Not used |
| Settings and secrets | `/opt/jstalk/.env`, rewritten from the server metadata on every boot | `docker-compose.override.yml` | Defaults in the code, or `.env` |
| Deployed version | `/var/lib/jstalk/last-deployed` | Not used | Not used |

SQLite runs in WAL mode, so recent writes can sit in `app.db-wal` next to the main file. Copying `app.db` alone from a running app can lose them.

The database has three groups of tables:

- **Operators:** `user`, `account` (password hashes), `session` and `verification`, managed by Better Auth.
- **Business data:** `customers`, `cases`, `calls` and `case_events`.
- **Technical:** `sequence` (the ordering counter) and `__drizzle_migrations` (which migrations have run).

The production secrets are also in the Terraform state and in the server metadata. Keep the state file private: losing it means Terraform no longer knows which resources it manages.

## Documentation

**Product**

- [PRD](product/PRD/PRD.md), with the [breadboard](product/PRD/breadboard.md) and [sketches](product/PRD/sketches.md) of the main flows.
- [Competitor analysis](product/research/competitors-missed-calls.md), and the [research and PRD reviews](product/research/) by the AI agents.
- [Changelog](product/CHANGELOG.md): how the product idea changed, step by step. The first entries are in Czech.
- [Feedback on the first version](product/feedback/feedback-next-version.md).

**Technical**

- [Technical overview](docs/README.md): how the apps fit together, and the index of the [architecture decision records](docs/adr/).
- [Specs](docs/specs/) of the single tasks.
- API: [Swagger UI](https://jstalk.jirisemmler.eu/api/docs), or `/api/docs` on a local server, and the generated [openapi.json](openapi.json).
- [Development guide](docs/development.md): ports, commands and tests.
- [Docker setup](docker/README.md).
- [Deployment manual](deploy/README.md) for Google Cloud with Terraform.

**How it was built**

- [Build task](product/build/build-task.md), [orchestrator prompt](product/build/orchestrator-prompt.md) and [build progress](product/build/build-progress.md).
- [Rules for the AI agents](AGENTS.md), their [roles](.claude/agents/) and [skills](.claude/skills/).
- [AI token usage](docs/ai-usage.md) of the first version.
