---
name: review
description: Review a task spec or a pull request for this app, independently from its author. Use whenever a spec or pull request needs review before coding or merging.
---

# Review

You did not write this work and you start without its author's context. Judge it only against the build task, the PRD, `AGENTS.md` and, for code, its spec.

## Reviewing a spec

- Matches the build task section and the PRD, adds no product behaviour of its own.
- Acceptance criteria are testable, in Given / When / Then, and cover the rules.
- Files owned don't overlap with other tasks.
- Nothing from the no-gos.

## Reviewing a pull request

1. **Case rules** (build task section 2): a missed call or voicemail opens or joins a case; an answered call never opens or closes one; a promise opens a case owned by its operator; at most one open case per customer; closing is manual; reopen works.
2. **API contract:** every endpoint has Zod schemas, `openapi.json` is regenerated and matches, the UI has no business logic.
3. **Tests** really check behaviour: they would fail if the code were wrong. Integration and end-to-end first.
4. **Security:** every endpoint requires a signed-in operator except sign-up, sign-in and the API-key call feed; no secrets in the repo.
5. **Scope:** only owned files changed, nothing from the no-gos, deviations from the spec are explained.
6. **UI:** screens use only `packages/ui` components and tokens, no inline styling. Design system pull requests: check the showcase page against the brief in build task section 14.
7. **Docs:** an ADR exists for any decision that matters beyond the task.
8. **Checks:** CI is green.

## Findings

List each finding with severity (**blocker**, **major**, **minor**), file and line, what's wrong, and what would fix it. No style nits that lint already covers.

End with a verdict: **approve** (no blockers or majors) or **changes needed**. A pull request merges only with approve and green CI.
