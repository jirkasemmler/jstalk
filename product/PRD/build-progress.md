# Build progress

Live progress of the build. Only the orchestrator edits this file, right after each event, in its main checkout, so you can watch it change. It's committed at each checkpoint. Legend per task: **spec** written · **spec ok** reviewed · **code** pull request open · **review ok** · **merged**.

Status: step 1 and leaf specs · Last update: 00:45

## Before code

- [x] Frontend-design skill installed
- [x] Initial ADRs written (7)
- [x] Contract spec written
- [x] Contract spec reviewed
- [x] Design token plan reviewed
- [x] **Checkpoint 1: Jiri approved specs and token plan**

## Step 1 · Foundation and design system

| Task | spec | spec ok | code | review ok | merged |
| --- | --- | --- | --- | --- | --- |
| 1 Foundation | [x] | [x] | [x] | [x] | [x] |
| 1D Design system | [x] | [x] | [x] | [ ] | [ ] |

## Step 2 · Work tree

| Task | spec | spec ok | code | review ok | merged |
| --- | --- | --- | --- | --- | --- |
| 2.1.1 POST /calls and case core | [x] | [x] | [ ] | [ ] | [ ] |
| 2.1.2 Case actions | [x] | [x] | [ ] | [ ] | [ ] |
| 2.1.3 Read endpoints | [x] | [x] | [ ] | [ ] | [ ] |
| 2.1 API branch merged | | | | [ ] | [ ] |
| 2.2.1 App shell and auth pages | [x] | [x] | [ ] | [ ] | [ ] |
| 2.2.2 Work list | [x] | [x] | [ ] | [ ] | [ ] |
| 2.2.3 Customer timeline | [x] | [x] | [ ] | [ ] | [ ] |
| 2.2.4 Dialogs | [x] | [x] | [ ] | [ ] | [ ] |
| 2.2 Operator UI branch merged | | | | [ ] | [ ] |
| 2.3 Control center | [x] | [x] | [ ] | [ ] | [ ] |
| 2.4.1 Dockerfiles, compose, Caddy | [x] | [x] | [ ] | [ ] | [ ] |
| 2.4.2 Terraform and manual | [x] | [x] | [ ] | [ ] | [ ] |
| 2.4.3 GitHub Actions | [x] | [x] | [ ] | [ ] | [ ] |
| 2.4 Infra branch merged | | | | [ ] | [ ] |

- [ ] **Checkpoint 2: Jiri approved step 2**

## Step 3 · Integration and docs

- [ ] End-to-end tests pass
- [ ] README complete
- [ ] ADRs checked against the code
- [ ] `docs/README.md` complete
- [ ] "Done when" list checked
- [ ] **Checkpoint 3: Jiri accepted the build**

## Log

Newest first, one line per event: time, task, what happened, link.

- 00:45 · 2.3 + 2.4.x specs · all four approved after second round
- 00:45 · 1D design · PR [#3](https://github.com/jirkasemmler/jstalk/pull/3) opened (112 unit + 43 a11y tests, 20 screenshots); reviewer dispatched. 2.3/2.4.x specs revised, re-review dispatched
- 00:45 · wave 1 · PR #4 (7 leaf specs) merged; implementers dispatched for 2.1.1 and 2.1.3 (PRs into branch/2.1-api); 1D PR #3 opened, waiting for designer's report
- 00:42 · 1 Foundation · PR #2 merged to main (CI green, review approved); branches branch/2.1-api and branch/2.4-infra created
- 00:41 · 2.3 + 2.4.x specs · review: 2.3 one major (DemoPanel → added to 1D), 2.4.1 smoke vs stubs, 2.4.2 deploy status per SHA + rollback + own VPC + alphanumeric secrets, 2.4.3 status per SHA; sent back
- 00:40 · 2.2.x specs · all four approved after second round
- 00:40 · 1 Foundation · review approved (3 minors: not_implemented in openapi enum, seed atomicity, ownership note); implementer fixing before merge
- 00:37 · 1 Foundation · PR [#2](https://github.com/jirkasemmler/jstalk/pull/2) opened, CI green; reviewer dispatched
- 00:37 · 2.2.x specs · review: 2.2.2 approved; 2.2.1/2.2.3/2.2.4 changes needed (401 loop, proxy cookie, shared e2e harness, dialog state after refresh); sent back
- 00:33 · 2.3 + 2.4.x specs · written (runtime config.js for control center, deploy via instance metadata without SSH); reviewer dispatched
- 00:32 · 2.1.x specs · approved by reviewer (minors only; request bodies strict, extra fields give 400)
- 00:31 · 2.2.x specs · written (2.2.1–2.2.4); e2e via page.route fixtures validated by contract schemas; reviewer dispatched
- 00:30 · 2.1.x specs · written (2.1.1, 2.1.2, 2.1.3); new edge 2.1.3 → 2.1.2 (shared case-detail queries); reviewer dispatched
- 00:25 · wave 0 · PR #1 (ADRs, contract, token plan) merged; implementer dispatched for 1 Foundation (task/1-foundation), designer building 1D (task/1D-design-system); 3 spec-writers dispatched for the 11 leaf specs
- 00:23 · checkpoint 1 · Jiri approved specs, token plan and all proposed defaults
- 23:41 · checkpoint 1 · reached, waiting for Jiri's approval of contract spec and token plan
- 23:41 · 1D design · token plan approved by reviewer after 3 rounds
- 23:40 · 1D design · re-review: all 8 majors resolved, 2 small ones left (text limits from contract, Ola timeline wireframe); sent back
- 23:39 · 1D design · token plan revised (allowedActions, contract types, live WaitTime, testable criteria, standalone package); re-review dispatched
- 23:39 · 1 contract · spec approved by reviewer after 3 rounds
- 23:37 · 1 contract · spec revised (draft 2: seq ordering, allowedActions R27, TEXT_LIMITS, lint rule, ownership table); re-review dispatched
- 23:35 · 1D design · review: direction approved, changes needed (8 major: fit with contract, allowed actions, live wait ticking, testable criteria); sent back to designer, contract gets allowedActions
- 23:33 · 1 contract · review: changes needed (7 major: timeline tie-break, promise on unowned case, test ownership, mock reachability, file ownership gaps); sent back to spec-writer
- 23:30 · 1D design · token plan written: `docs/specs/1D-design-system.md` (petrol action colour, red only for long waits, Atkinson Hyperlegible Next + Bricolage Grotesque); reviewer dispatched
- 23:29 · 1 contract · spec written: `docs/specs/1-contract.md` (Drizzle, `packages/contract`, rules R1–R32, 14 open questions); reviewer dispatched
- 23:26 · ADRs · seven initial ADRs written in `docs/adr/` (0001–0007), index in `docs/README.md`
- 23:26 · 1 contract · spec-writer dispatched for `docs/specs/1-contract.md`
- 23:26 · 1D design · designer dispatched for the token plan `docs/specs/1D-design-system.md`
- 23:22 · orchestrator · build started, frontend-design skill verified in `.claude/skills/frontend-design/`
