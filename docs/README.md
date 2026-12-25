# Documentation

JSTalk answers one question for the support operators of a small online store: **who called us and is still waiting for an answer?**

## How the apps fit together

- **`apps/web`**: the operator app (Next.js). Operators sign in, see the work list of waiting customers, find anyone on the Customers page, open a customer timeline and act on the open case, including a simulated call back. It also serves the REST API under `/api/v1`, which holds all the behaviour. The request proxy only checks that a session cookie exists; the page layouts validate the session on the server, and every API endpoint checks access itself. Screens reload their data on open, after each action and when the window regains focus, with no polling.
- **`apps/control-center`**: a separate demo app that plays the phone system. It records calls through `POST /api/v1/calls` with an API key, like a real call log feed would.
- **`packages/contract`**: the API contract as Zod schemas, shared by both apps. The OpenAPI document is generated from it.
- **`packages/ui`**: the design system both apps are built from.

How they run on the server, the containers and where the data is: [`architecture.md`](architecture.md).

## Architecture decision records

| # | Decision |
| --- | --- |
| [0001](adr/0001-standalone-tool.md) | Standalone tool instead of building inside CloudTalk |
| [0002](adr/0002-case-is-a-waiting-customer.md) | A case means a waiting customer, one open case per customer |
| [0003](adr/0003-nextjs-better-auth-sqlite.md) | Next.js, Better Auth and SQLite |
| [0004](adr/0004-api-first-openapi-from-zod.md) | API first, OpenAPI generated from Zod |
| [0005](adr/0005-control-center-separate-app.md) | Control center as a separate app on a subdomain with an API key |
| [0006](adr/0006-compute-engine-vm.md) | Compute Engine VM instead of Cloud Run |
| [0007](adr/0007-integration-and-e2e-tests.md) | Integration and end-to-end tests over many unit tests |
| [0008](adr/0008-drizzle-ids-seq-time.md) | Drizzle on SQLite, ids, sequence numbers and time |
| [0009](adr/0009-contract-package.md) | `packages/contract` holds the API contract |
| [0010](adr/0010-design-system-package.md) | Design system as a source-only workspace package |
| [0011](adr/0011-control-center-runtime-config.md) | Control center reads its API URL and key at container start |
| [0012](adr/0012-ui-e2e-route-fixtures.md) | UI end-to-end tests use real sign-in and route fixtures |
| [0013](adr/0013-deploy-by-instance-metadata.md) | Deploy by instance metadata and an on-VM agent, not SSH |
| [0014](adr/0014-api-decides-allowed-actions.md) | The API says which case actions are allowed, and any operator may act |
| [0015](adr/0015-public-api-docs.md) | The OpenAPI document and Swagger UI are public |
| [0016](adr/0016-open-demo-access.md) | The hosted demo is open: sign-up and known demo accounts |
| [0017](adr/0017-component-and-config-unit-tests.md) | Unit tests also cover design components, the contract and configuration |
| [0018](adr/0018-call-direction-and-anonymous-answered-calls.md) | Calls have a direction, and an answered call may have no operator |

## API

- OpenAPI 3.1 specification: committed as [`openapi.json`](../openapi.json), served at `/api/openapi.json`.
- Swagger UI: `/api/docs` in the running operator app.

## Design system

- Showcase of every component, with live examples and props: [`/api/docs/ui`](https://jstalk.jirisemmler.eu/api/docs/ui) in the running operator app, open without sign-in.
- Working on it: [`packages/ui/README.md`](../packages/ui/README.md).

## Running and deployment

- Running, testing and developing: [`development.md`](development.md).
- Deployment manual: [`deploy/README.md`](../deploy/README.md).

## AI usage

How AI was used, from research to the second round: [`how-ai-was-used.md`](how-ai-was-used.md).

How many tokens the build used, by role and model: [`ai-usage.md`](ai-usage.md).

## Dependency overrides

The root `package.json` overrides some dependencies of three development tools. `drizzle-kit` and Prism have no release without outdated or vulnerable packages, and the ESLint plugins lag behind ESLint. Check whether the overrides are still needed when you upgrade the tools.

- **`drizzle-kit`**: `@esbuild-kit/esm-loader` is replaced by `tsx`, its successor.
- **Prism** (`npm run mock`): `json-schema-ref-parser` is replaced by its maintained successor, and `postman-collection` by the empty stand-in in [`tools/postman-collection`](../tools/postman-collection/index.cjs), because we never read Postman files.
- **ESLint 10**: the plugins inside `eslint-config-next` don't list it as supported yet, so the `eslint` override tells npm to accept it.

## Dependency install scripts

npm asks which dependencies may run their own scripts during `npm install`. `allowScripts` in the root `package.json` refuses all of them, because none is needed: `better-sqlite3`, `esbuild` and `fsevents` ship ready-made binaries, and `@scarf/scarf` only reports usage statistics. If a new dependency brings the warning back, check whether it needs its script, then run `npm install-scripts approve <package>` or `npm install-scripts deny <package>`.

Change dependencies with npm 11.21 or newer. Older versions, such as npm 10 from Node 22, write some flags in `package-lock.json` differently; if `npm install` changes only that file, don't commit it.

## Working specs

Task specs used during the build live in [`specs/`](specs/). They are kept for history and are not the final documentation.
