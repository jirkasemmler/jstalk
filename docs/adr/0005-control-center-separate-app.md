# 0005 · Control center as a separate app on a subdomain with an API key

Status: accepted · Date: 2026-12-20

## Context

There is no real telephony. The demo needs a way to simulate missed, answered and voicemail calls, and it should prove that the operator app works only from a call log feed, as it would with a real phone system.

## Decision

- The control center is its own single-page app (`apps/control-center`, Vite with React), built from the shared `packages/ui`, served as static files on its own subdomain (for example `control.<domain>`).
- It talks to the operator app only through the API: `POST /api/v1/calls` and `GET /api/v1/operators`.
- It authenticates with an API key from an environment variable, not an operator session. Only these two endpoints accept the key.
- The operator app has no link to the control center.

## Alternatives considered

- **A page inside the operator app.** Simpler, but it blurs the line between the phone system and the tool, and could tempt shortcuts around the API.
- **A seed script or CLI only.** Evaluators couldn't simulate calls live during the demo.

## Consequences

- The API key is visible to anyone who opens the control center. Acceptable for a demo where evaluators are meant to simulate calls; the key can only record calls and list operators.
- CORS must allow the control center's origin for those two endpoints.
- Two Docker images and two hostnames to deploy.
