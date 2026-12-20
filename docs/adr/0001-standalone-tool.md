# 0001 · Standalone tool instead of building inside CloudTalk

Status: accepted · Date: 2026-12-20

## Context

Operators need to see who called and is still waiting for an answer. CloudTalk's call log tracks calls, not customers, and a short answered call marks an earlier missed call as resolved. The assignment has a budget of about four hours and no access to the CloudTalk codebase.

## Decision

Build a standalone web app with its own operator accounts, fed by a simulated call log through a public API (`POST /api/v1/calls`). It does not run inside CloudTalk and does not integrate with it.

## Alternatives considered

- **Build inside CloudTalk.** It would reach real users and real calls, but it needs platform access and review cycles far beyond the time budget. Kept as a later idea (PRD chapter 5).
- **A CloudTalk marketplace integration.** It would need a real CloudTalk account, webhooks and OAuth, and integrations are a no-go for this prototype.

## Consequences

- We control the data model and can model customers and cases, not just calls.
- Calls come only from the demo control center, so the demo depends on simulated data.
- The `POST /calls` endpoint is shaped like a call log feed, so a real feed could replace the control center later.
