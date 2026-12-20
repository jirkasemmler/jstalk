---
name: implement-task
description: Implement one task from its reviewed spec, with tests and self-review, and open a pull request. Use for every coding task in this repository.
---

# Implement a task

## Before coding

1. Read `AGENTS.md`, your spec in `docs/specs/`, and the build task section it comes from.
2. Confirm your branch and the folders you own. Don't touch anything else.
3. If the spec is unclear or wrong, stop and report back instead of guessing.

## Coding

1. Write the tests for the acceptance criteria first, or alongside the code.
2. Implement the smallest thing that meets the spec. No extra features, no no-gos.
3. API work: Zod schema first, then the handler, then regenerate `openapi.json`.
4. Commit in small steps with conventional commit messages.

## Self-review, before hand-over

Run and fix until all pass:

- `npm run lint`, `npm run typecheck`, `npm run test`, and `npm run test:e2e` when the UI changed.
- `npm run openapi` and check that `openapi.json` has no unexpected diff.

Then read your own diff and check:

- Every acceptance criterion is covered by a test that would fail without your code.
- You changed only files you own.
- No secrets, debug output, dead code or TODOs without a reason.
- Any decision that matters beyond this task has an ADR (`write-adr`).

## Pull request

Description with: what was built, which acceptance criteria and "Done when" items it covers, any deviation from the spec and why, and how to try it.
