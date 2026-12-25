# 1 · Foundation and contract

Spec for step 1 of the [build task](../../product/build/build-task.md) (sections 1–7, 9, 11–13). Status: draft 2, revised after review.

This is the shared contract. Leaf specs cite its case rules (R1…), error codes and schema names. Where it states a rule, leaves implement it as written; a change goes through a contract pull request.

## 1. Purpose

Lay down everything the parallel work builds against: the monorepo, the database schema and migrations, Better Auth, the seed, the Zod contract for every endpoint with the generated `openapi.json`, stub route handlers, a mock server setup, the test harness, lint and a basic CI. It serves every user story in PRD chapter 1 indirectly; on its own it delivers "one command from a fresh clone" (build task section 1) and the API contract (section 12).

The foundation writes **no case logic**. Handlers for `/api/v1/*` are stubs that authenticate and then answer `501`. Leaves 2.1.1–2.1.3 replace them (section 2.6).

## 2. Provides / uses

### 2.1 Decisions and pinned versions

| Decision | Choice | Reason | ADR |
| --- | --- | --- | --- |
| Next.js | **Next.js 16**, App Router. Request interception lives in `src/proxy.ts` (the Next 16 name for middleware). `output: 'standalone'` in `next.config.ts`. | Current major; standalone output keeps the Docker image small | covered by 0003 |
| ORM | **Drizzle** with `better-sqlite3` | Expresses the partial unique index for "one open case per customer" in the schema and has a Better Auth adapter. No query engine binary to ship in Docker. | 0008 |
| Zod and OpenAPI | **Zod 4** with **`@asteasolutions/zod-to-openapi` 8**, `OpenApiGeneratorV31` | v8 is the line that supports Zod 4; generates OpenAPI 3.1 | covered by 0004 |
| Shared contract package | **`packages/contract`** (`@jstalk/contract`): Zod schemas, error codes, OpenAPI registry and generator | Both apps import the same types without one app importing from the other | 0009 |
| Swagger UI | `swagger-ui-dist`, served as one HTML page | No React wrapper to keep in step with Next.js | covered by 0004 |
| Mock server | **Prism** (`@stoplight/prism-cli`), reads OpenAPI 3.1 | Mocks from `openapi.json` examples, no code | covered by 0004 |
| IDs | Text, prefix plus `nanoid()` (21 chars): `cus_…`, `call_…`, `case_…`, `evt_…`. Operator ids are Better Auth's own string ids. | Readable in logs and URLs | 0008 |
| Ordering | A global, monotonic `seq` integer on every call and case event (R40) | Deterministic order when timestamps are equal | 0008 |
| Time | Stored as integer Unix milliseconds. The API sends ISO 8601 UTC strings (`2026-12-20T09:00:00.000Z`). | SQLite has no date type | 0008 |
| "Today" | Calendar day in `APP_TIME_ZONE` (IANA name) | See R30 | 0008 |

**ADR numbers.** The foundation takes 0008 and 0009. Leaves name new ADRs `docs/adr/NNNN-<title>.md`; the orchestrator assigns the number when it merges them.

### 2.2 Data model

All tables in `apps/web/src/server/db/schema.ts`. Our tables are plural and their columns are snake_case in SQL (`customer_id`); Drizzle maps them to camelCase in TypeScript, the names used below. Foreign keys on, WAL mode on.

**Operator.** Better Auth's `user` table, as its Drizzle schema generator produces it (`id`, `name`, `email` unique, `emailVerified`, `image`, `createdAt`, `updatedAt`), plus its `session`, `account` and `verification` tables, with Better Auth's own names. Our tables reference `user.id`. `name` is required at sign-up and is what the UI shows.

**`customers`**

| Field | Type | Null | Notes |
| --- | --- | --- | --- |
| `id` | text PK | no | `cus_…` |
| `phoneNumber` | text, **unique** | no | normalised (R1) |
| `name` | text | yes | set by the seed only (Q11) |
| `createdAt` | integer ms | no | |

**`calls`**

| Field | Type | Null | Notes |
| --- | --- | --- | --- |
| `id` | text PK | no | `call_…` |
| `seq` | integer, unique | no | R40 |
| `customerId` | FK customers | no | |
| `type` | text enum `answered`, `missed`, `voicemail` | no | |
| `startedAt` | integer ms | no | |
| `durationSeconds` | integer ≥ 0 | yes | set only for `answered` |
| `operatorId` | FK user | yes | set only for `answered` |
| `note` | text | yes | only for `answered` |
| `caseId` | FK cases | yes | the case the call belongs to (R3–R5) |
| `createdAt` | integer ms | no | |

A check constraint holds: `type = 'answered'` ⇔ `duration_seconds` and `operator_id` are not null; `note` is null unless `answered`.

**`cases`**

| Field | Type | Null | Notes |
| --- | --- | --- | --- |
| `id` | text PK | no | `case_…` |
| `customerId` | FK customers | no | |
| `openReason` | text enum `missed`, `voicemail`, `promise` | no | what opened it (R3, R8) |
| `ownerId` | FK user | yes | null means nobody owns it |
| `openedAt` | integer ms | no | **waiting since** (R2) |
| `closedAt` | integer ms | yes | null means open |
| `closedById` | FK user | yes | |
| `outcome` | text | yes | |

**One open case per customer** is enforced in the database by a partial unique index `cases_one_open_per_customer ON cases(customer_id) WHERE closed_at IS NULL`, and in code by R41.

**`case_events`**

| Field | Type | Null | Notes |
| --- | --- | --- | --- |
| `id` | text PK | no | `evt_…` |
| `seq` | integer, unique | no | R40 |
| `caseId` | FK cases | no | |
| `type` | text enum `opened`, `call_joined`, `taken`, `promise`, `note`, `handed_over`, `closed`, `reopened` | no | |
| `operatorId` | FK user | yes | who did it; null for events caused by a call |
| `targetOperatorId` | FK user | yes | `handed_over` only: the new owner |
| `callId` | FK calls | yes | `opened` by a call and `call_joined`: the call that caused it |
| `text` | text | yes | promise text, note text or close outcome |
| `createdAt` | integer ms | no | for call-caused events, equal to the call's `startedAt` |

**`sequence`**: one row, one integer column `value`. It feeds `seq` (R40).

Indexes: `calls(customer_id, started_at)`, `case_events(case_id, created_at)`, `cases(closed_at)`.

### 2.3 Case rules

These restate build task section 2 and sections 6–7 as testable rules. "Open case" means `closedAt` is null. "The operator" is the signed-in operator making the request.

**Storage**

- **R40 · Sequence.** Every inserted call and case event takes the next value of `sequence.value` (incremented in the same transaction) as its `seq`. Rows inserted later in the same request get a higher `seq`. So a call's `opened` or `call_joined` event always has a higher `seq` than the call.
- **R41 · Write transactions.** Every write runs in one `BEGIN IMMEDIATE` transaction (Drizzle: `db.transaction(fn, { behavior: 'immediate' })`), so concurrent writers serialise. A write that opens a case checks for an open case inside the transaction. If the partial unique index still rejects the insert, `POST /calls` retries once as a join (R4); `POST /customers/{id}/promises` answers `409 case_already_open`.

**Phone numbers**

- **R1 · Normalisation.** Trim the input. Remove spaces, `-`, `.`, `/`, `(` and `)`. The result must match `^\+?[0-9]{6,15}$`: an optional leading `+`, then 6 to 15 digits. Anything else (letters, a `+` not in first place, too few or too many digits, empty) is invalid: `400 validation_error`. No other rewriting: `00420…` and `+420…` are different numbers (Q1). A customer is found by the normalised number and created on first sight.

**Calls** (`POST /calls`)

- **R2 · Waiting since** is the case's `openedAt`. It never changes while the case exists, including across close and reopen.
- **R3 · Missed call or voicemail, no open case.** Create a case: `openReason` = the call type, `ownerId` null, `openedAt` = the call's `startedAt`. Set `call.caseId`. Write `opened` (`operatorId` null, `callId` = the call, `createdAt` = `startedAt`). Response: `caseEffect: "opened"`, `caseId` = the new case.
- **R4 · Missed call or voicemail, open case.** Set `call.caseId` to the open case. Write `call_joined` (`operatorId` null, `callId` = the call, `createdAt` = `startedAt`). The case's owner, `openedAt` and `openReason` don't change. Response: `caseEffect: "joined"`, `caseId` = the open case.
- **R5 · Answered call.** Never opens and never closes a case, and writes no case event. If the customer has an open case, set `call.caseId` to it, so the timeline shows the call inside the case. Otherwise `caseId` is null. Response: `caseEffect: "none"`, and `caseId` = the open case's id if there is one, otherwise null.
- **R6 · A closed case is never joined.** A missed call or voicemail after the customer's case was closed opens a new case (R3), even if the old one could be reopened.
- **R7 · Call fields.**
  - Answered calls need an `operatorId` of an existing operator (`422 unknown_operator` otherwise) and an integer `durationSeconds` from 0 to 86400.
  - `startedAt` is optional and defaults to now. A `startedAt` more than 5 minutes after the server's now is rejected with `400 validation_error`.

**Case actions.** All of them return `404 not_found` for an unknown case or customer id, and `409 case_closed` when the case is closed (except reopen).

- **R8 · Promise when no case is open** (`POST /customers/{id}/promises`). Create a case: `openReason` `promise`, `ownerId` = the operator, `openedAt` = now. Write `opened` (operator), then `promise` (operator, text). If the customer already has an open case, answer `409 case_already_open` with `details.caseId` (Q5).
- **R9 · Promise on an open case** (`POST /cases/{id}/promises`).
  - If the case has no owner, the operator becomes the owner: write `taken` (operator), then `promise` (operator, text).
  - If the case has an owner, it keeps that owner; write `promise` only.
- **R10 · Take** (`POST /cases/{id}/take`). Only when `ownerId` is null: set the owner to the operator and write `taken` (operator). If the case already has an owner, including the operator, answer `409 case_already_owned` and change nothing (Q6). The update is conditional on `owner_id IS NULL`, so of two simultaneous takes exactly one wins.
- **R11 · Note** (`POST /cases/{id}/notes`). Write `note` (operator, text). Only on an open case.
- **R12 · Hand over** (`POST /cases/{id}/handover`, body `operatorId`). Set the owner to the target and write `handed_over` (`operatorId` = the operator, `targetOperatorId` = the target). Any signed-in operator may hand over an owned case, not only its owner (Q3). The handover dialog lists `GET /operators` and greys out exactly the current owner and the operator. That is the only rule the UI derives itself (R27). Note for 2.2.4: the picker can end up empty when every operator is greyed out, and the dialog must handle that (no target, confirm disabled, a short explanation). Checks, in this order; the first that fails answers:
  1. body valid: `400 validation_error`;
  2. case exists: `404 not_found`;
  3. case open: `409 case_closed`;
  4. case has an owner: `409 case_unowned` (use Take);
  5. target is an existing operator: `422 unknown_operator`;
  6. target is not the operator: `422 handover_to_self`;
  7. target is not the current owner: `422 already_owner`.
- **R13 · Close** (`POST /cases/{id}/close`, optional `outcome`). Set `closedAt` = now, `closedById` = the operator, `outcome` = the trimmed text or null. Write `closed` (operator, text = outcome). The owner stays. Any signed-in operator may close (Q3). Closing is only ever this manual action.
- **R14 · Reopen** (`POST /cases/{id}/reopen`). Allowed only when all of these hold, checked in this order:
  1. the case is closed, otherwise `409 case_not_closed`;
  2. the customer has no open case, otherwise `409 other_case_open`;
  3. it is the customer's last closed case (R23), otherwise `409 not_last_closed_case`.

  Then set `closedAt`, `closedById` and `outcome` back to null. `ownerId` and `openedAt` keep their original values. Write `reopened` (operator). The earlier `closed` event keeps the old outcome on the timeline.
- **R15 · Texts and bodies.**
  - Promise, note, outcome and call note texts are trimmed. After trimming, a promise must be 1–500 characters, a note 1–2000 and a call note 1–1000 (`400 validation_error` otherwise).
  - An outcome that is empty after trimming is stored as null; it is at most 1000 characters.
  - `@jstalk/contract` exports these limits as `TEXT_LIMITS = { promise: 500, note: 2000, outcome: 1000, callNote: 1000 }`. The Zod schemas use them, and the UI and the control center take their input limits only from there.
  - Take, close and reopen accept no body, an empty body or `{}`.

**Derived values**

- **R20 · Call count** of a case is the number of calls with that `caseId`, of any type (Q8).
- **R21 · Latest promise** of a case is its `promise` event with the highest `seq`, or null.
- **R22 · Work list** shows open cases only, sorted by `openedAt` ascending (longest wait first), ties by `id`.
  - `owner=none`: `ownerId` null.
  - `owner=me`: `ownerId` = the operator.
  - `owner=others`: `ownerId` not null and not the operator.
- **R23 · Last closed case** of a customer is their closed case with the latest `closedAt`, ties by `id`. `canReopen` is true when the customer has no open case and has a last closed case.
- **R24 · Timeline order.** Newest first by time (`startedAt` for calls, `createdAt` for events), then by `seq` descending. So an `opened` event caused by a call is listed just above that call.
- **R25 · Timeline section.** If the customer has an open case, an item is in section `open_case` when its `caseId` is the open case, or it is a call with no case and a `startedAt` at or after the open case's `openedAt`. Every other item is in section `earlier`, below the divider. With no open case, every item is `earlier` and the UI draws no divider (Q9).
- **R26 · Wait level is not a case rule.** The API returns no wait level. The UI derives it from `waitingSince` with a display constant in `@jstalk/ui` (30 and 120 minutes).
- **R27 · Allowed actions.** Every `CaseDetail` and `CaseListItem` carries `allowedActions`, computed by the API for the requesting operator. The flags match exactly what the action endpoints would accept, so the UI shows or enables actions only from them.
  - On an open case:
    - `take`: `ownerId` is null (R10).
    - `handOver`: the case has an owner (R12; the dialog then greys out the owner and the operator).
    - `close`, `addNote` and `logPromise`: true (Q3).
    - `reopen`: false.
  - On a closed case: all false except `reopen`, which is true when R14 would accept it (no open case, and this is the last closed case).
  - `CustomerResponse` also carries `canLogPromise`, which is true when the customer has no open case (R8), and `canReopen` (R23). With an open case, the open case's `allowedActions.logPromise` applies.
  - Apart from the handover picker in R12, the UI derives no permission.

**Summary for today** (`GET /summary`)

- **R30 · Today** is the calendar day in `APP_TIME_ZONE`, from local midnight (inclusive) until now. The default is `Europe/Prague` (Q12).
- **R31 · Call log says**
  - `answeredCalls`: calls of type `answered` that started today.
  - `missedCalls`: calls of type `missed` or `voicemail` that started today (Q7).
  - `resolvedMissedCalls`: those of `missedCalls` for which an answered call from the same customer exists with a later `startedAt`, up to now, of any duration (Q14). This is the call log's view, as in the CloudTalk test (build task section 5).
- **R32 · Reality**
  - `waitingCustomers`: open cases now, whenever they opened. One open case is one waiting customer.
  - `unownedCustomers`: those of them with `ownerId` null.

**Which leaf implements which rule**

| Rules | Leaf |
| --- | --- |
| R40, R41 (shared helpers for the sequence and the immediate transaction) | foundation, in `src/server/db/` |
| R1–R7, and R41's retry as a join | 2.1.1 |
| R8–R15 | 2.1.2 |
| R20–R25, R30–R32 | 2.1.3 |
| R27 (`allowedActions` in every response that carries a case) | 2.1.3, with one shared helper that 2.1.2 reuses in its responses |
| R26 | 1D (`@jstalk/ui`) and the UI leaves |

### 2.4 API contract

The base path is `/api/v1`. The OpenAPI paths are written in full (`/api/v1/calls`) with server `/`. JSON in and out, `Content-Type: application/json`. No pagination at prototype scale.

**Authentication**

- **Session:** the Better Auth session cookie (`better-auth.session_token`, with the `__Secure-` prefix over HTTPS; SameSite Lax). In OpenAPI: security scheme `sessionCookie` (type `apiKey`, in `cookie`).
- **API key:** header `X-API-Key`, compared in constant time with `CONTROL_CENTER_API_KEY`. In OpenAPI: security scheme `apiKey` (type `apiKey`, in `header`). It is accepted **only** on `POST /calls` and `GET /operators`. On any other endpoint, a request with only the key is unauthenticated (`401`).
- **Better Auth routes** live under `/api/auth` (Better Auth's default base path) and are not part of `openapi.json`. Email and password only, no password reset, no email verification:
  - `POST /api/auth/sign-up/email` (`name`, `email`, `password`);
  - `POST /api/auth/sign-in/email`;
  - `POST /api/auth/sign-out`;
  - `GET /api/auth/get-session`.
- **CORS** applies only to `POST /api/v1/calls` and `GET /api/v1/operators`, with the allowed origin `CONTROL_CENTER_ORIGIN`, exactly.
  - Every response of these two endpoints, success or error, carries `Vary: Origin`. When the request's `Origin` matches, it also carries `Access-Control-Allow-Origin` with that origin.
  - An `OPTIONS` preflight from the allowed origin answers `204`, also with `Access-Control-Allow-Methods: GET, POST, OPTIONS` and `Access-Control-Allow-Headers: Content-Type, X-API-Key`.
  - Never `Access-Control-Allow-Credentials`. Other origins get no allow headers. No other endpoint sends CORS headers.

**Error format** (`ErrorResponse`), used by every `/api/v1` response with status ≥ 400:

```json
{ "error": { "code": "case_closed", "message": "The case is closed.", "details": {} } }
```

| Status | Codes |
| --- | --- |
| 400 | `validation_error` (body, query or path failed its Zod schema, including an invalid phone number or a future `startedAt`; `details.issues` holds the Zod issues), `invalid_json` |
| 401 | `unauthenticated` |
| 404 | `not_found` |
| 409 | `case_closed`, `case_already_open`, `case_already_owned`, `case_unowned`, `case_not_closed`, `other_case_open`, `not_last_closed_case` |
| 422 | `unknown_operator`, `already_owner`, `handover_to_self` |
| 500 | `internal_error` (no stack trace in the body) |
| 501 | `not_implemented` (stubs only, never in `openapi.json`) |

**Shared schemas** (names as registered in OpenAPI)

- `OperatorRef`: `{ id, name }`.
- `CustomerRef`: `{ id, phoneNumber, name: string | null }`.
- `CasePromise`: `{ text, operator: OperatorRef, createdAt }`.
- `AllowedActions`: `{ take, handOver, close, addNote, logPromise, reopen }`, all booleans (R27).
- `CaseDetail`: `{ id, customerId, status: "open" | "closed", openReason: "missed" | "voicemail" | "promise", openedAt, owner: OperatorRef | null, closedAt: string | null, closedBy: OperatorRef | null, outcome: string | null, callCount, latestPromise: CasePromise | null, allowedActions: AllowedActions }`.
- `Call`: `{ id, customerId, type, startedAt, durationSeconds: number | null, operator: OperatorRef | null, note: string | null, caseId: string | null }`.

**Endpoints**

| Method and path | Auth | Request | Success | Errors | Leaf |
| --- | --- | --- | --- | --- | --- |
| `POST /calls` | session or API key | `RecordCallRequest`, a union on `type`: `{ type: "missed" \| "voicemail", from, startedAt? }` or `{ type: "answered", from, operatorId, durationSeconds, note?, startedAt? }`. `from` is the raw number (R1). `note` is 1–1000 characters after trimming. Extra fields are rejected. | `201 RecordCallResponse { call: Call, customer: CustomerRef, caseEffect: "opened" \| "joined" \| "none", caseId: string \| null }` (R3–R5) | 400, 401, 422 `unknown_operator` | 2.1.1 |
| `GET /cases?owner=me\|none\|others` | session | `owner` optional; without it, all open cases | `200 { cases: CaseListItem[] }` (R22) | 400, 401 | 2.1.3 |
| `GET /customers/{id}` | session | | `200 CustomerResponse { customer: CustomerRef, openCase: CaseDetail \| null, lastClosedCase: CaseDetail \| null, canLogPromise: boolean, canReopen: boolean }` (R23, R27) | 401, 404 | 2.1.3 |
| `GET /customers/{id}/timeline` | session | | `200 TimelineResponse { openCaseId: string \| null, items: TimelineItem[] }` (R24, R25) | 401, 404 | 2.1.3 |
| `POST /customers/{id}/promises` | session | `{ text }` | `201 { case: CaseDetail }` (R8) | 400, 401, 404, 409 `case_already_open` | 2.1.2 |
| `POST /cases/{id}/take` | session | none, empty or `{}` | `200 { case: CaseDetail }` (R10) | 401, 404, 409 `case_closed`, `case_already_owned` | 2.1.2 |
| `POST /cases/{id}/promises` | session | `{ text }` | `201 { case: CaseDetail }` (R9) | 400, 401, 404, 409 `case_closed` | 2.1.2 |
| `POST /cases/{id}/notes` | session | `{ text }` | `201 { case: CaseDetail }` (R11) | 400, 401, 404, 409 `case_closed` | 2.1.2 |
| `POST /cases/{id}/handover` | session | `{ operatorId }` | `200 { case: CaseDetail }` (R12) | 400, 401, 404, 409 `case_closed`, `case_unowned`, 422 | 2.1.2 |
| `POST /cases/{id}/close` | session | `{ outcome? }`, empty or none | `200 { case: CaseDetail }` (R13) | 400, 401, 404, 409 `case_closed` | 2.1.2 |
| `POST /cases/{id}/reopen` | session | none, empty or `{}` | `200 { case: CaseDetail }` (R14) | 401, 404, 409 `case_not_closed`, `other_case_open`, `not_last_closed_case` | 2.1.2 |
| `GET /summary` | session | | `200 SummaryResponse` (R30–R32) | 401 | 2.1.3 |
| `GET /operators` | session or API key | | `200 { operators: OperatorRef[] }`, sorted by name; id and name only, never email | 401 | 2.1.3 |

`CaseListItem` (one work-list row): `{ id, customer: CustomerRef, waitingSince, callCount, latestPromise: CasePromise | null, openReason, owner: OperatorRef | null, allowedActions: AllowedActions }`. `waitingSince` equals the case's `openedAt`. The row shows the latest promise if there is one, otherwise the open reason.

`TimelineItem`, a union on `kind`:

- `{ kind: "call", id, at, caseId: string | null, section: "open_case" | "earlier", call: { type, durationSeconds, operator, note } }`
- `{ kind: "event", id, at, caseId, section, event: { type, operator: OperatorRef | null, targetOperator: OperatorRef | null, callId: string | null, text: string | null } }`

`SummaryResponse`: `{ date: "YYYY-MM-DD", timeZone, callLog: { answeredCalls, missedCalls, resolvedMissedCalls }, reality: { waitingCustomers, unownedCustomers } }`.

Every schema carries an OpenAPI `example`, so the mock server returns realistic data.

### 2.5 OpenAPI, Swagger and mock server

- **Registry.** `packages/contract` holds every schema above, the error codes and an OpenAPI registry. The registry has every path with its request, its success and error responses, and its security: `[{ sessionCookie: [] }]`, plus `{ apiKey: [] }` for the two feed endpoints. It describes the **final** contract. Stubs are not registered as `501`, so leaves never touch `openapi.json`.
- **`npm run openapi`** writes `openapi.json` at the repository root.
  - Content: OpenAPI 3.1, info title "JSTalk API", the version from `packages/contract/package.json`.
  - Format: 2-space indentation and a trailing newline.
  - Generation is deterministic: two runs give identical bytes.
  - `openapi.json` is in `.prettierignore`.
- **Served documents.** `GET /api/openapi.json` serves the same document, built at runtime from the registry. `GET /api/docs` serves Swagger UI pointed at it, with `withCredentials: true` so a signed-in operator can try endpoints. Both are public, with no auth (Q10). The build task's auth rule covers `/api/v1`.
- **Drift check.** `npm run openapi:check` regenerates into memory and fails if the bytes differ from the committed `openapi.json`. CI runs it.
- **Mock server.** `npm run mock` runs `prism mock openapi.json --port 4010`. Prism answers from the examples. It does not apply `owner=` filtering or any case rule, so UI leaves don't assert on filtered data from the mock.
- **Web app against the mock.** When `API_MOCK_URL` is set (for example `http://localhost:4010`) and `NODE_ENV` is `development`, `next.config.ts` adds a `beforeFiles` rewrite of `/api/v1/:path*` to `${API_MOCK_URL}/api/v1/:path*`, so it takes precedence over the stub routes. UI code always calls relative `/api/v1/...`, same-origin.
  - Sign-in stays real. `/api/auth/*` is never rewritten, and the browser's real session cookie is forwarded to Prism.
  - Prism checks only that a credential is present: the session cookie on session endpoints, and `X-API-Key` on `/calls` and `/operators`.
  - Without `API_MOCK_URL` there is no rewrite.
- **Control center in development.** It uses the Vite dev server proxy for `/api`. The target is the mock or the real web app, set by `VITE_API_PROXY_TARGET` (default `http://localhost:3000`), and it sends `X-API-Key` from `VITE_API_KEY`. The proxy config belongs to 2.3. In production the control center calls `VITE_API_BASE_URL` cross-origin, which is where CORS applies.

### 2.6 Monorepo layout and file ownership

```
package.json                           foundation (root scripts, workspaces apps/*, packages/*)
package-lock.json                      foundation; after foundation and 1D have both merged, the orchestrator's lockfile PR regenerates it (section 5)
eslint.config.mjs, .prettierrc, .prettierignore, tsconfig.base.json, .editorconfig, .nvmrc   foundation
.env.example                           foundation
openapi.json                           foundation, contract PR only
.github/workflows/ci.yml               foundation creates; 2.4.3 owns it afterwards
packages/contract/                     foundation, contract PR only
packages/ui/                           1D (the foundation does not create it)
apps/control-center/                   foundation creates a skeleton (package.json, tsconfig.json,
                                       vite.config.ts with envDir = repo root, index.html, src/main.tsx);
                                       2.3 owns it afterwards, including wiring @jstalk/ui and the Vite proxy
apps/web/
  package.json, tsconfig.json, postcss.config.mjs (with @tailwindcss/postcss, Tailwind 4),
  next.config.ts (output 'standalone', transpilePackages ['@jstalk/ui', '@jstalk/contract'], the mock rewrite),
  drizzle.config.ts, vitest.config.ts                   foundation
  playwright.config.ts                                  foundation; step 3 may edit it
  src/app/layout.tsx, src/app/globals.css               foundation; 2.2.1 adds the @jstalk/ui dependency and its CSS import here
  src/server/db/schema.ts, migrations/                  foundation, contract PR only
  src/server/db/client.ts, sequence and transaction helpers (R40, R41)   foundation
  src/server/auth/                                      foundation (Better Auth config, requireOperator, requireOperatorOrApiKey)
  src/server/http/                                      foundation (route wrapper: auth, Zod parsing, error mapping, CORS)
  src/server/seed/                                      foundation
  src/server/case-core/                                 2.1.1, with its unit tests next to the code (*.test.ts)
  src/server/case-actions/                              2.1.2
  src/server/queries/                                   2.1.3 (work list, customer, timeline, summary, operators)
  src/app/api/auth/[...all]/route.ts                    foundation
  src/app/api/openapi.json/route.ts, src/app/api/docs/  foundation
  src/app/api/v1/calls/route.ts                         stub by foundation, then 2.1.1
  src/app/api/v1/cases/[id]/{take,promises,notes,handover,close,reopen}/route.ts   stub, then 2.1.2
  src/app/api/v1/customers/[id]/promises/route.ts       stub, then 2.1.2
  src/app/api/v1/cases/route.ts                         stub, then 2.1.3
  src/app/api/v1/customers/[id]/route.ts, .../timeline/route.ts   stub, then 2.1.3
  src/app/api/v1/summary/route.ts, operators/route.ts   stub, then 2.1.3
  src/lib/api-client.ts                                 foundation (typed fetch on relative /api/v1 paths, typed ErrorResponse)
  src/proxy.ts, src/app/(auth)/, src/app/(app)/layout.tsx   2.2.1
  src/app/(app)/page.tsx                                placeholder by foundation, then 2.2.2 (work list)
  src/app/(app)/customers/[id]/                         2.2.3
  src/features/dialogs/                                 2.2.4
  tests/helpers/                                        foundation (test DB, sign-in helper, API-key helper)
  tests/integration/foundation/                         foundation
  tests/integration/calls/, case-actions/, reads/       2.1.1, 2.1.2, 2.1.3
  tests/e2e/foundation/                                 foundation (smoke test)
  tests/e2e/<task id>-<name>/                           each UI leaf, e.g. tests/e2e/2.2.2-work-list/
  tests/e2e/journey/                                    step 3
```

- **Stub routes.** Every stub route uses the shared wrapper. It runs the auth check, then answers `501 not_implemented`. So unauthenticated requests get `401` before any leaf exists. When a 2.1.x leaf implements an endpoint, it deletes that endpoint's `501` assertion from `tests/integration/foundation/`.
- **Dialogs.** 2.2.4 mounts its dialogs by editing the pages owned by 2.2.2 and 2.2.3, only after those have merged into the UI branch. It changes only what is needed to open the dialogs and refresh after them.

### 2.7 Scripts, environment and seed

**Root scripts.** These are the names in `AGENTS.md`. The foundation adds rows to its table for the extra scripts.

| Script | Does |
| --- | --- |
| `dev` | `db:migrate`, then `db:seed`, then both apps in parallel (`concurrently`): web on port 3000, control center on port 5173 |
| `lint` | ESLint (Next.js rules) and `prettier --check` over the repository |
| `typecheck` | `tsc --noEmit` in every workspace (`--workspaces --if-present`) |
| `test` | Vitest, unit and integration, in every workspace (`--workspaces --if-present`), so `packages/ui` tests run too |
| `test:e2e` | Playwright against the built web app with the seed |
| `openapi` | write `openapi.json` |
| `openapi:check` | fail on drift |
| `mock` | Prism on port 4010 |
| `db:migrate` | apply Drizzle migrations to `DATABASE_PATH` |
| `db:seed` | load the seed if the database is empty |

**Environment.** `npm install && npm run dev` works from a fresh clone **without** a `.env` file. Missing variables fall back to the development defaults below. Both apps read the root `.env`: Vite through `envDir`, and the control center falls back to its defaults when the file is missing. With `NODE_ENV=production`, a missing `BETTER_AUTH_SECRET` or `CONTROL_CENTER_API_KEY` stops the web app at start with an error naming the variable. Docker and the container start script belong to 2.4.1, which calls `db:migrate` and `db:seed`.

**`.env.example`** (names and development defaults, no real secrets):

| Name | App | Development default |
| --- | --- | --- |
| `DATABASE_PATH` | web | `./data/app.db` (relative to `apps/web`; `data/` is gitignored) |
| `BETTER_AUTH_SECRET` | web | a fixed development value |
| `BETTER_AUTH_URL` | web | `http://localhost:3000` |
| `CONTROL_CENTER_API_KEY` | web | `dev-control-center-key` |
| `CONTROL_CENTER_ORIGIN` | web | `http://localhost:5173` |
| `APP_TIME_ZONE` | web | `Europe/Prague` |
| `API_MOCK_URL` | web (dev only) | empty (no mock) |
| `VITE_API_BASE_URL` | control center (production) | `http://localhost:3000` |
| `VITE_API_PROXY_TARGET` | control center (dev) | `http://localhost:3000` |
| `VITE_API_KEY` | control center | `dev-control-center-key` |

**Seed** (`apps/web/src/server/seed/`, entry point `seed({ db, now })`, with `now` injectable for tests).

- **When it runs.** Only when the database is empty, meaning the `user` table has no rows. Otherwise it does nothing and says so.
- **Operators** are created through Better Auth's sign-up API, so passwords are hashed as at real sign-up.
- **The rest** is inserted directly through the R40/R41 helpers. It follows R3–R5, R8 and R10 exactly: the same events, `seq` order, `callId` links and `createdAt` values the leaves will write. The seed stays independent of the case core. If they disagree, it's a bug in the seed.
- **Timing.** All seeded calls happen today (R30), in the 3 hours before `now`. If less than 3 hours have passed since local midnight, the seed compresses them proportionally into the time since midnight, keeping their order.
- **Waits keep growing.** The seed is relative to `now` at first start and never runs again on a non-empty database. Waits keep growing after that, so a hosted demo seeded days ago shows long waits and an empty "today" strip. That is fine for a demo. To get a fresh demo, delete the data volume (or `apps/web/data/` locally); the next start migrates and re-seeds. The README (step 3) and `deploy/README.md` (2.4.2) say so.

| Who | What, in order | Shows |
| --- | --- | --- |
| Operators | Eva Nováková, `eva@jstalk.test` / `eva-demo-2026`; Tomáš Svoboda, `tomas@jstalk.test` / `tomas-demo-2026` | sign-in and handover |
| Anna Kowalska, `+48601234567` | three calls of type `missed`; one case, nobody owns it | three missed calls from one buyer as one waiting customer |
| Petr Dvořák, `+420602345678` | `missed`; Eva takes the case; `answered` by Eva, 18 s, note "call me in 15 min", linked to the open case (R5); the case stays open | the call log counts it resolved, but the customer still waits |
| Marek Novák, `+48698111222` | `answered` by Tomáš, 120 s, note "delivery date confirmed"; no case | solved on first touch, opens nothing |
| Ola Wiśniewska, `+48733444555` | `answered` by Tomáš, 180 s. No case is open, so the call's `caseId` is null. One minute later, Tomáš logs the promise "check whether the fabric sample is in stock, by tomorrow" (R8). That opens a case with `openReason` `promise`, owned by Tomáš, with `openedAt` at the promise time. | an open promise owned by an operator |

On Ola's timeline, the answered call comes before `openedAt` and has no case. By R25 it is in section `earlier`, below the case's `opened` and `promise` events.

**Seed rows** after one run (checked by the foundation, AC3):

- 2 users and 4 customers.
- 7 calls: Anna 3 missed, Petr 1 missed and 1 answered, Marek 1 answered, Ola 1 answered. Linked to a case: Anna's 3 and Petr's 2.
- 3 open cases:
  - Anna: unowned, `missed`, events `opened` and `call_joined` × 2;
  - Petr: owned by Eva, `missed`, events `opened` and `taken`;
  - Ola: owned by Tomáš, `promise`, events `opened` and `promise`.
- No closed cases.

**Note for leaf 2.1.3.** Turn these into acceptance criteria against the seeded database, signed in as Eva, with the same `now`:

- `GET /summary` returns `answeredCalls` 3, `missedCalls` 4, `resolvedMissedCalls` 1, `waitingCustomers` 3 and `unownedCustomers` 1.
- `GET /cases?owner=none` returns Anna, `owner=me` returns Petr, and `owner=others` returns Ola.

## 3. Rules for the foundation itself

- Follow `AGENTS.md`: API first, no case logic outside 2.1.x, no UI beyond the placeholder page, no `packages/ui` files.
- Every `/api/v1` route goes through the shared wrapper: auth, Zod parsing, the error format, and CORS for the two feed endpoints. Leaves keep using it.
- **Test harness** (`apps/web/tests/helpers/`). Each test file gets a fresh, migrated, **unseeded** SQLite database in a temporary file, plus:
  - `createOperator(name, email, password)`;
  - `signIn(email, password)`, which returns a cookie header;
  - `apiKeyHeaders()`;
  - `request(method, path, { cookie?, apiKey?, origin?, body? })`, which calls the route handlers in-process.
- **Styling lint rule** (orchestrator decision). Screens in `apps/**` may use Tailwind utility classes built on the `packages/ui` tokens. They may not use inline styles or Tailwind arbitrary values. The root ESLint config enforces this for `apps/**/*.{ts,tsx}`:
  - `react/forbid-dom-props` with `{ forbid: ['style'] }` and `react/forbid-component-props` with `{ forbid: ['style'] }` (set explicitly, not left at the default);
  - `no-restricted-syntax` with selectors that reject a `[` inside class strings, so `w-[13px]` and `[mask:…]` both fail:
    - `JSXAttribute[name.name='className'] Literal[value=/\[/]`;
    - `JSXAttribute[name.name='className'] TemplateElement[value.raw=/\[/]`;
    - `CallExpression[callee.name=/^(cn|clsx|cva)$/] Literal[value=/\[/]`.

  The rule does not ban string `className` values. `packages/ui` is not covered by it.
- **Tailwind.** The foundation sets up Tailwind 4: `@tailwindcss/postcss` in `apps/web` and `@tailwindcss/vite` in the control-center skeleton, each with a `globals.css` that only imports Tailwind. 2.2.1 (web) and 2.3 (control center) add the `@jstalk/ui` dependency and its CSS import. Their CSS also adds an `@source` directive for `packages/ui`, so Tailwind sees the classes used there.
- **Note for 2.2.1.** The `src/proxy.ts` matcher must exclude `/api/*`, so API calls get JSON `401`s and not sign-in redirects.
- **1D's root scripts** (`showcase`, `test:a11y`) are not created by the foundation or by 1D. The orchestrator's lockfile PR adds them, with their `AGENTS.md` rows (section 5). 2.4.3 runs `test:a11y` in CI.
- **Docs.** The foundation writes ADR 0008 (Drizzle, ids, `seq`, time storage, today's time zone) and ADR 0009 (`packages/contract`). It updates `docs/README.md` and the commands table in `AGENTS.md`, and lists the seeded accounts in the README.

## 4. Acceptance criteria

Kinds: **int** integration (Vitest, API against real SQLite, in `tests/integration/foundation/`), **unit**, **e2e** (Playwright, in `tests/e2e/foundation/`), **check** (a command or CI step).

1. **check** · Given a fresh clone with no `.env`, when `npm install && npm run dev` runs, then migrations apply, the seed loads, the web app answers on port 3000 and the control center skeleton on port 5173.
2. **int** · Given a seeded database, when the seed runs again, then it reports that the database is not empty, and the row count of every table is unchanged.
3. **int** · Given an empty migrated database and a fixed `now`, when the seed runs, then the rows match "Seed rows" in section 2.7 (2 users, 4 customers, 7 calls, 3 open cases):
   - every count and link, every event type with its `operatorId`, `callId` and `createdAt`;
   - every call and event has a unique `seq`;
   - each call-caused event has a higher `seq` than its call;
   - all `startedAt` values fall within today in `APP_TIME_ZONE`, also for a `now` 30 minutes after local midnight.
4. **int** · Given the seeded operators, when Eva signs in through `POST /api/auth/sign-in/email` with her README password, then a session cookie is returned and `GET /api/auth/get-session` returns her name.
5. **int** · Given a new email, when `POST /api/auth/sign-up/email` is called with name, email and password, then an operator is created and signed in. Given a seeded email, then sign-up fails.
6. **int** · Given no credentials, when any of the 13 `/api/v1` endpoints is called, then it answers `401` with `ErrorResponse` code `unauthenticated`.
7. **int** · Given a valid `X-API-Key` and no session, when `POST /calls` or `GET /operators` is called, then the status is not `401`. When any other `/api/v1` endpoint is called with only the key, then it answers `401`.
8. **int** · Given a wrong `X-API-Key`, when `POST /calls` is called, then it answers `401`.
9. **int** · Given a signed-in operator, when a stub endpoint is called, then it answers `501 not_implemented` in the error format. Each 2.1.x leaf deletes this assertion for the endpoints it implements.
10. **int** · CORS:
    - Given an `OPTIONS` request to `/api/v1/calls` from `CONTROL_CENTER_ORIGIN`, then it answers `204` with the allowed origin, methods and headers, `Vary: Origin`, and no allow-credentials header.
    - Given a `POST /api/v1/calls` from that origin without a key, then the `401` response carries `Access-Control-Allow-Origin` and `Vary: Origin`.
    - From another origin, or to `/api/v1/cases`, then no `Access-Control-Allow-*` headers are sent.
11. **int** · Given the migrated schema, when a second case with `closed_at` null is inserted for a customer who already has one, then the database rejects it. A second, closed case for that customer is accepted.
12. **int** · Given the migrated schema, when a call of type `answered` without `operator_id` is inserted, then the database rejects it.
13. **unit** · Given the sequence helper, when it is called repeatedly inside and across transactions, then the values strictly increase.
14. **check** · Given the committed `openapi.json`, when `npm run openapi:check` runs, then it passes. After a change to any Zod schema without regenerating, it fails. Two runs of `npm run openapi` give identical files.
15. **int** · When `GET /api/openapi.json` is called without auth, then:
    - it returns the same document as the committed file;
    - it is OpenAPI 3.1;
    - it lists all 13 operations from section 2.4 with their security schemes;
    - it has no `501` response.
16. **e2e** · When `/api/docs` is opened, then Swagger UI renders and lists the 13 operations.
17. **check** · Given `npm run mock`:
    - when `GET http://localhost:4010/api/v1/cases?owner=none` is sent with a `better-auth.session_token` cookie, then Prism answers `200` with a body that validates against `{ cases: CaseListItem[] }`;
    - when `GET /api/v1/operators` is sent with an `X-API-Key`, then Prism answers `200`.
18. **e2e** · Given the web app in development with `API_MOCK_URL` pointing at the running mock, when a signed-in operator's browser requests `/api/v1/summary`, then the response is the mock's example (not `501`), and `/api/auth/get-session` still returns the real session.
19. **int** · Given `NODE_ENV=production` and no `BETTER_AUTH_SECRET`, or no `CONTROL_CENTER_API_KEY`, when the server config loads, then it throws an error naming the missing variable.
20. **unit** · Given each schema in `packages/contract`, its OpenAPI example parses with the schema itself.
21. **check** · `npm run lint`, `npm run typecheck` and `npm run test` pass on the foundation branch, and the CI workflow runs them plus `openapi:check` on every pull request to `main`.
22. **check** · Given a fixture file in `apps/web` with `style={{…}}` on a DOM element, a `className="w-[13px]"`, or `cn("p-[3px]")`, or `style={{…}}` on a component such as `<Button style={{…}}>`, when ESLint runs on it, then each one is reported. A `className="p-4 text-muted"` and a `<Button className="p-4">` are not reported. The fixture lives outside the lint globs, or the test runs ESLint on it through the Node API.
23. **unit** · `TEXT_LIMITS` from `@jstalk/contract` equals `{ promise: 500, note: 2000, outcome: 1000, callNote: 1000 }`, and the request schemas reject a text one character longer.

## 5. Files owned

The foundation owns everything marked "foundation" in section 2.6.

**Shared files.** These change after the merge only through a small contract pull request:

- `apps/web/src/server/db/schema.ts` and `migrations/`;
- `packages/contract/`;
- `openapi.json`.

**Handed over after the merge:**

- the stub route files, to the leaf named in section 2.6;
- `apps/control-center/`, to 2.3;
- `.github/workflows/ci.yml`, to 2.4.3;
- `src/app/(app)/page.tsx`, to 2.2.2.

**Edited by leaves, within limits:**

- `layout.tsx` and `globals.css`: 2.2.1, for the `@jstalk/ui` wiring only;
- `playwright.config.ts`: step 3;
- `tests/integration/foundation/`: each 2.1.x leaf, to delete the `501` assertions for its own endpoints.

**Coordination with 1D, which runs at the same time** (orchestrator's ruling, worded the same in both specs):

- 1D changes only `packages/ui/`. In wave 0 it installs its dependencies within `packages/ui` only.
- The foundation still creates the `workspaces: ["apps/*", "packages/*"]` glob in the root `package.json`.
- After the second of the foundation and 1D merges, the orchestrator opens a small PR. It runs `npm install`, commits `package-lock.json`, and adds 1D's root scripts (`showcase`, `test:a11y`) and their `AGENTS.md` rows.

## 6. Out of scope

- Any case logic or real handler behaviour (2.1.1–2.1.3), any screen beyond a placeholder (2.2.x), the control center UI and its Vite proxy (2.3).
- `packages/ui`, its tokens, the wait-level thresholds (1D), and wiring `@jstalk/ui` into either app (2.2.1, 2.3).
- Dockerfiles, compose, Caddy, Terraform, image builds and deploy workflows (2.4.x).
- The Playwright journey tests (step 3).
- Better Auth routes in `openapi.json`, password reset, email verification, roles or permissions, pagination.
- Everything in PRD chapters 5 and 6.

## 7. Open questions and decisions

The build task is silent on these. The defaults are written into the rules above and hold unless Jiri decides otherwise at the checkpoint.

**Confirmed by Jiri at checkpoint 1 (21 Dec 2026):** Q4, Q13, R26 (30 and 120 minutes), R27, styling, Q10 (public), Q3 and Q12, and all other defaults below.

**Decided by the orchestrator, confirmed by Jiri**

- **Q4 · Promise on an open case nobody owns.** The operator who logs it becomes the owner: `taken`, then `promise` (R9). A case that already has an owner keeps it. This fits PRD user story 3.
- **Q13 · Answered count in the call log strip.** Kept as `answeredCalls`, because the sketch shows it. 1D adds it to `CallLogVsReality`.
- **R26 · Wait level.** The UI derives it from `waitingSince` with a `@jstalk/ui` constant (30 and 120 minutes). The API returns no level.
- **R27 · Allowed actions.** The API computes `allowedActions` per case for the requesting operator. The UI's only own derivation is greying out the owner and the operator in the handover picker.
- **Styling.** Screens use Tailwind utilities on `packages/ui` tokens. Inline `style` and arbitrary values are banned by lint (section 3).

**Needs Jiri's OK**

- **Q10 · Are `/api/openapi.json` and `/api/docs` public?** Proposed: yes. They hold no data, trying an endpoint still needs a session, and the build task's auth rule covers `/api/v1`.

**Open, with the proposed default**

1. **Q1 · Phone numbers without `+`, or with a leading `00`.** Kept as they are after removing separators. `00420…` and `+420…` are different customers. The control center sends numbers with `+`.
2. **Q2 · `startedAt` in `POST /calls`.** Optional and defaults to now, so a real feed can send its own time. It may be at most 5 minutes in the future (R7).
3. **Q3 · Who may close, hand over or add a note.** Any signed-in operator, on any open case. The PRD has no roles, and the journey has the colleague closing a case.
4. **Q5 · `POST /customers/{id}/promises` when a case is already open.** `409 case_already_open` with `details.caseId`. The UI then uses `POST /cases/{id}/promises`.
5. **Q6 · Take on an owned case, including the operator's own.** `409 case_already_owned`. Moving a colleague's case goes through hand over.
6. **Q7 · Does "missed calls" in the call log strip include voicemail?** Yes. Both are unanswered calls in a call log. The seed has no voicemail, so its numbers don't depend on this.
7. **Q8 · Does the work list's call count include answered calls linked to the case?** Yes, every call linked to the case.
8. **Q9 · Timeline divider when no case is open.** No divider. Everything is `earlier`, and the case box offers Reopen for the last closed case.
9. **Q11 · Customer names.** Only the seed sets them. `POST /calls` takes no name, and no endpoint edits one. The UI shows the number when the name is null.
10. **Q12 · Time zone for "today".** `APP_TIME_ZONE=Europe/Prague`, set in `.env.example` and later in compose, because the container clock runs in UTC.
11. **Q14 · Does a resolving answered call have to be today?** No. Any later answered call up to now counts. Missed calls are counted only for today.
