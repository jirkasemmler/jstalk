---
name: write-adr
description: Record an architecture decision as an ADR in docs/adr. Use when a decision matters beyond a single task, or when the orchestrator checks the final documentation.
---

# Write an architecture decision record

The repository documents architecture decisions, not every field or screen.

## When

A decision that another agent, or a future reader, would need to know: stack and libraries, data model and case rules, API design, security, deployment, test strategy, or reversing an earlier ADR.

## Where

`docs/adr/NNNN-<short-title>.md`, numbered in order (`0001-standalone-tool.md`). Add it to the index in `docs/README.md`.

## Format

```markdown
# NNNN · Title

Status: accepted · Date: YYYY-MM-DD

## Context
What forces the decision, in a few sentences.

## Decision
What we decided.

## Alternatives considered
Each option and why it lost.

## Consequences
What gets easier, what gets harder, what we must watch.
```

## Rules

- One decision per ADR, half a page is enough.
- Never edit an accepted ADR's decision. To change it, write a new ADR and mark the old one `superseded by NNNN`.

## Initial ADRs

The orchestrator writes these before step 1, from decisions already made in the build task:

1. Standalone tool instead of building inside CloudTalk.
2. A case means a waiting customer, one open case per customer.
3. Next.js, Better Auth and SQLite.
4. API first, OpenAPI generated from Zod.
5. Control center as a separate app on a subdomain with an API key.
6. Compute Engine VM instead of Cloud Run.
7. Integration and end-to-end tests over many unit tests.
