# Build task · No missed call slips through

Draft 9 · 21 December 2026 · first version finished; [section 15](#15-next-version) adds the scope of the next version

This task describes the whole application, so an AI agent can build it in one shot. It is based on the [PRD 0.18](../PRD/PRD.md), the [breadboard](../PRD/breadboard.md) and the [fat-marker sketches](../PRD/sketches.md). Where this task differs from them, this task wins: it holds the latest decisions.

## Goal

Build a standalone web app for the support operators of a small online furniture store. It answers one question: **who called us and is still waiting for an answer?** Calls are simulated in a demo control center. There is no real telephony.

The demo must show one complete journey: a missed call, an operator takes ownership, follows up, and closes the case once the customer got an answer. Along the way, the work list shows the difference between what the call log says and who is really still waiting.

## Constraints

- Time budget: whatever remains of the roughly four-hour assignment.
- One-command setup from a fresh clone, documented in the README.
- Prototype scale: a few operators, about 50 calls a day. No performance work.
- Out of scope: everything in PRD chapter 5 (no-gos) and chapter 6 (version 2).

## 1. Tech stack

- **Next.js with TypeScript** for the operator app and its API.
- **Better Auth** for operator accounts, email and password.
- **SQLite** through Prisma or Drizzle.
- **A separate control center app** (section 3), a small TypeScript single-page app, for example Vite with React.
- **A design system in code**, `packages/ui`, used by both apps (section 14).
- One repository with npm workspaces: `apps/web` (operator app and API), `apps/control-center` and `packages/ui`.
- One command from a fresh clone, for example `npm install && npm run dev`, which starts both apps and runs migrations and the seed.

## 2. Data model

Proposed entities. Names and fields are a starting point for the agent, not a fixed contract.

- **Operator** (user account from Better Auth): name, email, password.
- **Customer**: phone number (unique key), optional name.
- **Call**: customer, type (`answered`, `missed`, `voicemail`), started at, duration in seconds (answered only), operator (answered only), optional note.
- **Case**: customer, owner (operator, nullable), opened at, closed at (nullable), closed by, outcome (optional text). At most one open case per customer.
- **Case event**: case, type (`opened`, `call_joined`, `taken`, `promise`, `note`, `handed_over`, `closed`, `reopened`), operator, text, created at. Feeds the timeline.

Rules:

- A customer is matched by phone number, with simple normalisation only: strip spaces and other separators, keep the `+` country code.
- A missed call or voicemail opens a case for the customer, or joins their open case.
- An answered call never opens a case and never closes one. It only lands on the timeline.
- Logging a promise opens a case if none is open, and the operator who logged it becomes the owner.
- Closing is always a manual operator action.
- **Waiting since** is the time the case opened. The customer keeps waiting until an operator closes the case.

## 3. Demo control center

A **separate application** that plays the role of the phone system (sketch: Control center). It is not part of the operator app and has no link from it. It talks to the operator app only through the API, like a real call log feed would.

- It records calls with `POST /api/v1/calls` and reads operators with `GET /api/v1/operators`, using an API key from an environment variable instead of an operator sign-in. The key is visible to anyone who opens the control center, which is fine for a demo where evaluators are meant to simulate calls.
- Fields: from number, operator (for answered calls), duration and optional note for an answered call.
- Buttons: **Missed call**, **Answered call**, **Voicemail**.
- **Seed data**, loaded at setup: two operators, a few customers, repeat missed calls from one buyer, a short answered call after a missed one, a call solved on the first touch, and an open promise. No reset button.

## 4. Sign in and operator accounts

- Sign-up, sign-in and sign-out from Better Auth.
- No password reset and no "Forgot password" link, so no mail is needed.
- The seed creates two operators (for example Eva and Tomas) with known passwords, listed in the README, so the demo can show handover.

## 5. Work list (home after sign-in)

Sketch: Work list.

- **Call log vs. reality strip** at the top, for today, as two boxes side by side:
  - **Call log says**: missed calls, and how many of them the call log counts as resolved. It counts calls. A missed call counts as resolved once any later call from that number was answered, however short, as in our CloudTalk test.
  - **Reality**: customers still waiting (open cases), and how many of them nobody owns. It counts customers, who wait until an operator confirms they got an answer.
- Three blocks of open cases, each sorted by longest wait first:
  - **Nobody owns**: with a **Take** button.
  - **Mine**.
  - **Colleagues**: showing the owner.
- Each row: customer name or number, waiting time, number of calls in the case, latest promise if any, otherwise the reason it opened (missed call or voicemail).
- Clicking a row opens the customer timeline.

## 6. Customer timeline

Sketch: Customer timeline.

- Header: customer name and number, back to the work list.
- **Open case box** (only when a case is open): owner, waiting since and duration, latest promise. Actions: **Take ownership** (when unowned), **Add note**, **Log a promise**, **Hand over**, **Close case**.
- **Timeline**, newest first: every call (answered, missed, voicemail, with duration and operator for answered) and every case event (opened, taken, promise, note, handover, closed, reopened). Older closed cases stay visible below a divider.
- When no case is open: show the timeline, a **Log a promise** action, and **Reopen** on the last closed case.

## 7. Flows

- **Take ownership**: from the work list or the timeline. The current operator becomes the owner. Logged as an event.
- **Log a promise**: a short text of what was promised. Opens a case if none is open, owned by the operator. Shown on the case box and in the work list row.
- **Add note**: free text on the timeline.
- **Hand over**: pick a colleague, confirm. The colleague becomes the owner. Logged as an event.
- **Close case**: dialog "Did the customer get their answer?" with an optional outcome. Confirm closes the case, which stays on the timeline. Return to the work list.
- **Reopen**: available on the customer's last closed case, when no other case is open. The case opens again with its original owner and waiting since. A new missed call after closing simply opens a new case.

## 8. Done when

- A fresh clone runs with one command and opens on the sign-in page.
- The seeded demo shows at least: three missed calls from one buyer as one waiting customer, a short answered call that the call log counts as resolved while the case stays open, a call solved on the first touch that opens nothing, and a promise owned by an operator.
- The full journey works by hand: simulate a missed call, take it, log a promise, hand it over, close it as the colleague, and reopen it.
- The integration and end-to-end tests from section 11 pass.
- Swagger UI at `/api/docs` shows every endpoint from section 12, and the committed `openapi.json` matches the code.
- The README explains how to run it and lists the demo accounts.
- `AGENTS.md`, `CLAUDE.md`, the skills and the agent definitions match the final setup.
- Every screen in both apps is built from `packages/ui`, with no ad-hoc styling, and the showcase page shows every component and state.
- `docs/adr/` holds an architecture decision record for every significant decision, matching the final code, and `docs/README.md` indexes them.
- Both Docker images build and run with `docker compose up`, with data kept across restarts.
- The control center runs as its own app and records calls only through the API.
- `terraform validate` passes, and the deployment manual covers setup, redeploy and teardown.
- The pull request workflow runs lint, type check, tests and both image builds, and the deploy workflow is in place for merges to `main`.

## 9. Packaging and hosted demo

Besides the repository, the app is handed over as a running application.

- **Two Docker images.** One for the operator app with its API, one for the control center (static files served by a small web server). The SQLite file lives in a mounted volume, for example `/data/app.db`, set by an environment variable. On start, the operator app container runs migrations and loads the seed only when the database is empty.
- **Local run.** `docker compose up` gives the same app as the hosted one. `npm install && npm run dev` stays as the developer path.
- **Hosted demo on GCP.** A small Compute Engine VM with Docker, a persistent disk mounted as the data volume, and a static external IP. The SQLite file survives restarts and redeploys.
- **HTTPS.** A Caddy container in front of both apps, in the same compose file, serving the operator app on the main domain and the control center on a subdomain such as `control.<domain>`. It gets certificates automatically and uses Jiri's own domain, given as a variable, with a DNS record pointing to the VM's static IP.
- **Why not Cloud Run.** Cloud Run's own disk is temporary, so the SQLite file would be lost when an instance restarts. Its Cloud Storage volume mounts don't give SQLite the file locking it relies on. [Ephemeral disk](https://docs.cloud.google.com/run/docs/configuring/services/ephemeral-disk) · [Cloud Storage mounts](https://docs.cloud.google.com/run/docs/configuring/services/cloud-storage-volume-mounts)
- **Cost.** The VM runs all the time, a few dollars a month.
- **Infrastructure as code.** A `deploy/terraform/` folder describes the GCP environment: the VM with Docker, the persistent disk, the static IP and firewall rules for ports 80 and 443. Inputs such as project id, region and hostname are variables, with an example `terraform.tfvars.example`. A startup script on the VM pulls the images and runs `docker compose up -d`.
- **Deployment manual.** `deploy/README.md` walks through it step by step: prerequisites (gcloud, Terraform, a GCP project), `terraform init`, `plan` and `apply`, pointing the hostname at the IP, the first start, redeploying a new version, and `terraform destroy` to remove everything.
- **Scope of the build.** The agent writes both Dockerfiles, the compose file with Caddy, the Terraform and the manual. Running `terraform apply` against GCP is a separate step that Jiri approves.

## 10. CI and deployment pipeline

GitHub Actions, on the repository's `main` branch.

- **Before merging.** Every pull request to `main` runs Prettier and ESLint, the type check (`tsc`), the integration, unit and end-to-end tests, and both Docker image builds. The pull request can be merged only when all of them pass; the manual explains how to turn on that branch protection.
- **On merge to `main`.** The pipeline builds both images, tags them with the commit, pushes them to Google Artifact Registry, and deploys them to the production VM: the VM pulls the new images and restarts both app containers. The SQLite file on the persistent disk stays, and migrations run on start.
- **Access to GCP.** GitHub signs in to GCP with Workload Identity Federation, so no service account key is stored in GitHub. The Terraform from section 9 also creates the Artifact Registry repository, a deploy service account with only the rights it needs, and the identity federation for this repository.
- **Manual.** `deploy/README.md` lists the GitHub settings and the few repository variables to fill in after `terraform apply`.

## 11. Code quality and tests

- **Static checks.** TypeScript in strict mode. ESLint with the Next.js rules, and Prettier for formatting. All checked in CI.
- **Test focus: integration and end-to-end.** Most tests exercise the app through its real layers, not isolated functions.
  - **Integration tests (Vitest)** call the API endpoints from section 12 against a real SQLite test database. They cover the case rules in section 2: a missed call or voicemail opens a case or joins the open one, an answered call never opens or closes a case, a promise opens a case owned by the operator, and take, handover, close and reopen.
  - **End-to-end tests (Playwright)** run in a browser against the built app with seed data: the full demo journey (sign in, simulate a missed call, take it, log a promise, hand it over, close it as the colleague, reopen it) and a repeat call joining the same waiting customer.
  - **Unit tests only for the critical core**, such as the rule that decides whether a call opens, joins or leaves a case, and phone number normalisation. Keep them few.
- **No coverage threshold.**

## 12. API first, with OpenAPI and Swagger

Everything the app does goes through a documented REST API. The web UI is one client of that API and has no logic of its own.

- **API.** Next.js route handlers under `/api/v1`, JSON in and out. Request and response bodies are validated with Zod schemas.
- **Endpoints**, roughly:
  - `POST /calls`: record a call (missed, answered, voicemail). The separate control center uses it, and it is the same entry point a real call log feed would use later.
  - `GET /cases?owner=me|none|others`: open cases for the work list.
  - `GET /customers/{id}` and `GET /customers/{id}/timeline`: customer and their timeline.
  - `POST /cases/{id}/take`, `/notes`, `/promises`, `/handover`, `/close`, `/reopen`.
  - `POST /customers/{id}/promises`: log a promise when no case is open.
  - `GET /summary`: the call log vs. reality numbers for today.
  - `GET /operators`: colleagues for handover.
- **Auth.** The same Better Auth session as the UI. Every endpoint except sign-up and sign-in requires a signed-in operator. The exception is the call feed used by the control center: `POST /calls` and `GET /operators` also accept the API key. Swagger documents both schemes.
- **OpenAPI.** An OpenAPI 3.1 specification generated from the same Zod schemas, so it cannot drift from the code. Served at `/api/openapi.json` and committed as `openapi.json` in the repository.
- **Swagger.** Rendered Swagger UI at `/api/docs`, where a signed-in operator can try every endpoint.
- **Tests.** The integration tests in section 11 call these endpoints. CI fails when the committed `openapi.json` differs from the generated one.

## 13. Implementation plan with agents

Every piece of work is specified before it is coded, the contract comes first, then the work runs in parallel, and one agent puts it together at the end.

### Agent instructions, skills and roles

These already exist in the repository and are the agents' working rules. Where they and this section differ in detail, the files win; where they differ in scope, this build task wins.

- **`AGENTS.md`**: short rules for every agent (stack, commands, API first, tests, file ownership, spec first, ADRs, no-gos, branches, roles). `CLAUDE.md` imports it.
- **Skills** in `.claude/skills/`: `orchestrate`, `write-spec`, `implement-task`, `review`, `write-adr`, and Anthropic's `frontend-design` for the designer.
- **Roles** in `.claude/agents/`, each with its model: `spec-writer` (Opus), `designer` (Sonnet), `implementer` (Sonnet), `lead` (Opus), `reviewer` (Opus). The orchestrator is the main Opus session.
- Sub-agents can't start other sub-agents, so the orchestrator dispatches every leaf itself. A lead's job is to merge its branch.

### Specification before code

Each task in the work tree gets a written specification first, and the spec is the implementer's input. Specs are working documents: they may iterate and grow, and they are not the final documentation.

- **Template:** purpose, endpoints it provides or uses, rules, acceptance criteria (each becomes a test), files it owns, and what is out of scope. Acceptance criteria, not design essays.
- **Location:** `docs/specs/<task id>-<name>.md`, for example `docs/specs/2.2.3-timeline.md`.
- **Order:** the contract spec (`docs/specs/1-contract.md`: data model, case rules, API contract) is written and reviewed first. Then all leaf specs are written in parallel, since they depend only on the contract spec.
- **Review:** each spec is reviewed by a standalone reviewer against this build task before coding starts.
- **Deviations:** if an implementer has to deviate from its spec, it says so in the pull request description.

### Final documentation: architecture decision records

The repository documents the architecture decisions, not every field or screen. The API details live in the OpenAPI spec and Swagger.

- **`docs/adr/NNNN-<title>.md`**, one record per decision, in the usual short ADR format: context, decision, alternatives considered, consequences, status.
- **Initial ADRs**, from decisions already made: standalone tool instead of building inside CloudTalk; a case means a waiting customer, one open case per customer; Next.js, Better Auth and SQLite; API first with OpenAPI generated from Zod; the control center as a separate app on a subdomain with an API key; a Compute Engine VM instead of Cloud Run; integration and end-to-end tests over many unit tests.
- **New ADRs** are written whenever an agent makes a decision that matters beyond its own task, in the same pull request.
- **`docs/README.md`**: a short overview of the apps and how they fit together, the ADR index, and links to OpenAPI, Swagger and the deployment manual.
- **Orchestrator's job.** At the end of the implementation, the orchestrator checks that every significant decision has an ADR, that the ADRs match the code as built, and that `docs/README.md` is complete. The working specs stay in `docs/specs/` for history.

### Steps

**Step 1D · Design system (one agent, in parallel with the foundation).** Builds `packages/ui` from section 14, using the `frontend-design` skill. Reviewed like any other pull request, including the showcase page.

**Step 1 · Foundation (one agent).** Implements `docs/specs/1-contract.md`: Monorepo with both workspaces, database schema and migrations, Better Auth, seed data, Zod schemas for every endpoint with the generated `openapi.json`, lint, Prettier and a basic CI. Once merged, the API contract is fixed and everything else builds against it.

**Step 2 · Work tree, in parallel.** The build splits into a tree. Each branch has a lead agent, and each leaf is one sub-agent with one small, well-defined task, coded from its reviewed spec.

```
2 Build
├── 2.1 API                      lead agent
│   ├── 2.1.1 POST /calls and the case core: open or join, phone normalisation, unit tests
│   ├── 2.1.2 Case actions: take, promise, note, handover, close, reopen
│   └── 2.1.3 Read endpoints: cases list, customer, timeline, operators, summary
├── 2.2 Operator UI              lead agent
│   ├── 2.2.1 App shell, sign-up, sign-in, sign-out
│   ├── 2.2.2 Work list
│   ├── 2.2.3 Customer timeline with the open case box
│   └── 2.2.4 Dialogs: promise, note, handover, close, reopen
├── 2.3 Control center           one agent, small enough to stay a leaf
└── 2.4 Infra                    lead agent
    ├── 2.4.1 Dockerfiles, compose and Caddy
    ├── 2.4.2 Terraform and the deployment manual
    └── 2.4.3 GitHub Actions: pull request checks and deploy on merge
```

Rules for the tree:

- **One owner per file.** The lead gives each leaf the folders it may change, so leaves don't collide. Shared files (schemas, `openapi.json`, the database schema) belong to step 1 and change only through a small contract pull request.
- **No waiting on each other.** UI leaves and the control center work against a mock server generated from `openapi.json`, so they don't wait for the API.
- **Each API leaf writes its own integration tests** for the endpoints it builds.
- **Leads merge their leaves** into the branch, run the checks, and open one pull request to `main` per branch.
- **Size.** About 11 leaf agents plus 3 leads. More splitting than this would cost more in coordination than it saves on an app this size.

**Dependency graph.** The tasks form a directed acyclic graph. An arrow means "must be merged before". A task starts as soon as everything pointing to it is merged, so the orchestrator dispatches in waves. The graph shows the coding tasks; their specs are all written earlier, in one parallel round after the contract spec.

```mermaid
flowchart TD
  F["1 Foundation: contract, schema, auth, seed"]
  D["1D Design system: packages/ui"]

  A1["2.1.1 POST /calls and case core"]
  A2["2.1.2 Case actions"]
  A3["2.1.3 Read endpoints"]
  A["2.1 API merged"]

  U1["2.2.1 App shell and auth pages"]
  U2["2.2.2 Work list"]
  U3["2.2.3 Customer timeline"]
  U4["2.2.4 Dialogs"]
  U["2.2 Operator UI merged"]

  C["2.3 Control center"]

  I1["2.4.1 Dockerfiles, compose, Caddy"]
  I2["2.4.2 Terraform and manual"]
  I3["2.4.3 GitHub Actions"]
  I["2.4 Infra merged"]

  X["3 Integration: e2e tests, README"]

  F --> A1 & A3 & U1 & C & I1
  D --> U1 & C
  A1 --> A2
  A1 & A2 & A3 --> A
  U1 --> U2 & U3
  U3 --> U4
  U2 & U4 --> U
  I1 --> I2 & I3
  I2 --> I3
  I2 & I3 --> I
  A & U & C & I --> X
```

- **Wave 0**: foundation and design system run at the same time.
- **Wave 1** after the foundation: 2.1.1, 2.1.3 and 2.4.1; 2.2.1 and 2.3 also wait for the design system.
- **Wave 2**: 2.1.2, 2.2.2, 2.2.3 and 2.4.2.
- **Wave 3**: 2.2.4 and 2.4.3.
- **Longest chains** are three tasks deep: app shell, timeline, dialogs in the UI, and Docker, Terraform, GitHub Actions in Infra. The UI does not wait for the API because it builds against the mock server.
- 2.1.2 waits for 2.1.1 because promises and case actions reuse the case core. 2.4.3 waits for 2.4.2 because deploy needs the Artifact Registry and the identity federation from Terraform.

**Step 3 · Integration (one agent).** Merges the branches, writes the Playwright end-to-end tests, fixes what doesn't fit, and completes the README.

### Live progress

`product/build/build-progress.md` is a checklist of every task and step (spec, spec reviewed, code, review, merged) plus a short log. Only the orchestrator edits it, right after each event, in its main checkout, so Jiri can watch it change in real time. It is committed at each checkpoint.

### Models

Claude only, no other vendors.

- **Orchestrator: Claude Opus 5.5.** One main session runs the plan: dispatches the agents in steps 1 to 3, hands out the work tree, and merges. It also owns the final documentation: after integration, it checks the architecture decision records in `docs/adr/` against the code as built. The three branch leads are Opus as well, since they only split, coordinate and merge.
- **Spec writers: Claude Opus 5.5.** The contract spec and the leaf specs.
- **Implementers: Claude Sonnet 5.5.** Every agent that writes code: foundation, all leaf sub-agents, the control center, and integration.
- **Reviewers: Claude Opus 5.5 in standalone sessions**, started fresh with only the build task and the pull request, so they don't share the builders' context.

### Review before every merge

Review is mandatory, in two layers:

- **Self-review by the building agent.** Every leaf and every lead reviews its own work, following the `implement-task` skill. Before handing over or opening a pull request, the agent runs all checks locally, reads its own diff against this build task and the relevant sections, and fixes what it finds. The pull request description lists what was built, which "done when" items it covers, and anything left out or changed on purpose.
- **Independent review agent.** Claude Opus 5.5 in a standalone session, following the `review` skill, which did not write the code, reviews each spec before coding, and each pull request against this build task and its spec: correctness of the case rules, the API contract and OpenAPI spec, tests that really check the behaviour, security of auth and the API key, and scope (nothing from the no-gos). Findings are fixed by the building agent and reviewed again.
- **Merge rule.** A pull request merges only when CI is green and the review agent has no open findings.

## 14. Design system in code

The look of both apps comes from one shared package, `packages/ui`, built first by a dedicated agent with Anthropic's `frontend-design` skill. Screens are only assembled from it.

- **Brief for the design agent.** A working tool for support operators of a small furniture store, used all day on a desktop. Calm and dense, easy to scan. Wait time is the main signal and must read at a glance. The control center should look like the same product family but clearly marked as a demo tool. Follow the skill's process: a token plan first, reviewed against this brief, then code.
- **Tokens** as CSS variables in the Tailwind theme: colour palette, type scale, spacing, radii, and a wait-time scale (for example neutral, then warning, then urgent).
- **Base components** from shadcn/ui, restyled with the tokens: button, input, select, table, dialog, badge, toast.
- **Domain components** that encode our rules once: `CallLogVsReality`, `WaitTime`, `OwnerBadge`, `CaseRow`, `CaseBox`, `TimelineItem`, `CloseCaseDialog`, `HandoverDialog`, `PromiseDialog`.
- **Showcase page** in dev mode with every component in every state (unowned, mine, colleague's, long wait, closed case). Reviewers use it to check the design.
- **Quality floor:** keyboard focus visible, accessible contrast, reduced motion respected, works down to a laptop screen.
- **Rule for every UI agent:** use only `packages/ui` components and tokens. A missing component is added to `packages/ui` in its own small pull request, not styled inline in a screen.

## 15. Next version

Scope: items 1 to 5 of the [feedback for the next version](../feedback/feedback-next-version.md). Sections 1 to 14 describe the finished first version and stay valid, except where this section differs: **this section wins over sections 2, 3, 5, 6, 8, 12 and 13**. The no-gos stay.

### What changes

1. **Overview of all customers.** A **Customers** page, linked from the header on every signed-in screen. It lists every customer with name, number, last call and whether a case is open, most recent call first, with a search by name or part of a number. A row opens the customer timeline.
2. **Answered call without an operator.** In the control center the operator is optional and starts on **Anyone**. The call counts as answered and is stored with no operator, because the app doesn't know who picked up.
3. **Call back.** A **Call back** button in the open case box simulates calling the customer. The operator says whether the customer answered, with an optional note. The timeline shows an outgoing call. It never opens or closes a case. Calling back on a case nobody owns makes the operator its owner, like logging a promise does.
4. **Waiting time column.** One fixed width for every row and block, wide enough for the longest wait, with the bars at the same place in every row and a clear gap before the customer.
5. **Voicemail message.** A voicemail can carry an optional typed message. The timeline shows it in full, and the work list row shows it, shortened, when the case has no promise.

### Changed rules

- A call has a **direction**, incoming or outgoing. Everything section 2 says about calls opening or joining a case is about incoming calls.
- The call log vs. reality strip and the number of calls in a case count **incoming calls only**.
- Work list row text: the latest promise, otherwise the latest voicemail message in the case, otherwise the reason it opened.

### Tasks

One fresh agent, one review and one pull request per task. Task numbers match the feedback items.

| Task | Spec | Role | Starts after |
| --- | --- | --- | --- |
| 4.0 Contract and migration | [spec](../../docs/specs/4.0-contract.md) | implementer | specs merged |
| 4.1 Customers overview | [spec](../../docs/specs/4.1-customers-overview.md) | implementer | 4.0 |
| 4.2 Answered by anyone | [spec](../../docs/specs/4.2-answered-by-anyone.md) | implementer | 4.0 |
| 4.3 Call back | [spec](../../docs/specs/4.3-call-back.md) | implementer | 4.0 |
| 4.4 Waiting time column | [spec](../../docs/specs/4.4-waiting-time-column.md) | designer | specs merged |
| 4.5 Voicemail message | [spec](../../docs/specs/4.5-voicemail-message.md) | implementer | 4.1 to 4.4 |

4.0 exists because items 1, 2, 3 and 5 change the same shared files, and items 2, 3 and 5 change the same database constraint. One migration replaces three that would conflict. A task may add the `packages/ui` parts named in its spec in its own pull request.

**Files that parallel tasks share.** 4.1, 4.2 and 4.3 run in parallel, and 4.4 may overlap with them or with 4.0. These files take small additions from several tasks: `packages/ui/src/index.ts`, `packages/ui/showcase/` with `e2e/coverage.spec.ts` and the committed screenshots, the committed end-to-end screenshots in `apps/web/tests/e2e/`, `apps/web/tests/integration/foundation/api-auth.test.ts` and the README. Whichever pull request merges later rebases on `main`, keeps both sides, regenerates the screenshots and runs all checks again.

### Done when

- Every acceptance criterion in the six specs is a passing test, and CI is green on `main`.
- A database from the first version migrates with all its data kept.
- By hand: find a customer without an open case through **Customers**; record an answered call by **Anyone**; record a voicemail with a message and read it in the work list and on the timeline; call the customer back; the case is still open.
- `openapi.json`, the showcase page, the README and the ADRs match the code.
