# Build progress

Live progress of the build. Only the orchestrator edits this file, right after each event, in its main checkout, so you can watch it change. It's committed at each checkpoint. Legend per task: **spec** written · **spec ok** reviewed · **code** pull request open · **review ok** · **merged**.

Status: checkpoint 2, waiting for Jiri · Last update: 01:52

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
| 1D Design system | [x] | [x] | [x] | [x] | [x] |

## Step 2 · Work tree

| Task | spec | spec ok | code | review ok | merged |
| --- | --- | --- | --- | --- | --- |
| 2.1.1 POST /calls and case core | [x] | [x] | [x] | [x] | [x] |
| 2.1.2 Case actions | [x] | [x] | [x] | [x] | [x] |
| 2.1.3 Read endpoints | [x] | [x] | [x] | [x] | [x] |
| 2.1 API branch merged | | | | [x] | [x] |
| 2.2.1 App shell and auth pages | [x] | [x] | [x] | [x] | [x] |
| 2.2.2 Work list | [x] | [x] | [x] | [x] | [x] |
| 2.2.3 Customer timeline | [x] | [x] | [x] | [x] | [x] |
| 2.2.4 Dialogs | [x] | [x] | [x] | [x] | [x] |
| 2.2 Operator UI branch merged | | | | [x] | [x] |
| 2.3 Control center | [x] | [x] | [x] | [x] | [x] |
| 2.4.1 Dockerfiles, compose, Caddy | [x] | [x] | [x] | [x] | [x] |
| 2.4.2 Terraform and manual | [x] | [x] | [x] | [x] | [x] |
| 2.4.3 GitHub Actions | [x] | [x] | [x] | [x] | [x] |
| 2.4 Infra branch merged | | | | [x] | [x] |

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

- 01:52 · checkpoint 2 · reached, waiting for Jiri's approval before integration
- 01:52 · 2.2 Operator UI · branch PR #22 approved (4 minors for step 3) and merged to main. Step 2 complete
- 01:51 · 2.2 Operator UI · lead opened branch PR [#22](https://github.com/jirkasemmler/jstalk/pull/22), CI green, full journey walked by hand (incl. repeat call joining the case); reviewer dispatched
- 01:43 · 2.4 Infra · deadlock fix verified (systemctl --no-block + terraform test), branch PR #20 merged to main; Deploy workflow on main ran and was skipped as designed (2.4.3 AC4 proven)
- 01:41 · 2.2.4 · PR #19 fixes applied (journey self-sufficient, repeat-each=2 green) and merged into branch/2.2-ui; all UI leaves done, lead dispatched
- 01:40 · 1D follow-up · PR [#21](https://github.com/jirkasemmler/jstalk/pull/21) (handover Select keeps focus, list no longer covers the footer) approved and merged to main
- 01:38 · 2.4 Infra · review: 1 blocker (startup script and deploy agent deadlock under systemd ordering; fix: systemctl --no-block); sent back to lead
- 01:37 · 2.2.4 · PR #19 approved; journey flake root-caused (test reuses seeded Anna, not idempotent) and being fixed before merge
- 01:36 · 2.4 Infra · lead opened branch PR [#20](https://github.com/jirkasemmler/jstalk/pull/20), all 9 CI jobs green, local docker smoke + terraform validate/test pass; reviewer dispatched
- 01:32 · 2.2.4 · PR [#19](https://github.com/jirkasemmler/jstalk/pull/19) opened (66 e2e tests, full journey works by hand against the real API); reviewer dispatched; designer fixing Select focus and overlap in packages/ui
- 01:29 · 2.4.3 · PR #18 fixes applied (deploy only from main, gcloud errors shown, exact tags) and merged into branch/2.4-infra; all infra leaves done, lead dispatched
- 01:28 · 2.4.3 · PR #18 approved (3 small deploy.yml fixes before merge)
- 01:26 · 2.4.3 · PR [#18](https://github.com/jirkasemmler/jstalk/pull/18) opened; full CI proven green on throwaway draft #14 (closed), failures proven on #17 (closed); reviewer dispatched
- 01:22 · 2.2.2 · PR #15 fixes applied (Take stays busy until refresh, tab order) and merged into branch/2.2-ui
- 01:22 · 2.2.3 · PR #16 fixes applied and merged into branch/2.2-ui; 2.2.4 implementer dispatched (last leaf)
- 01:21 · 2.2.3 · PR #16 approved (fixing double toast on refetch failure, two test gaps)
- 01:20 · 2.2.2 · PR #15 approved (fixing Take re-enabled before refetch completes)
- 01:19 · 2.4.3 · first CI run on draft #14: all jobs green except Docker images (smoke.sh posted phone instead of from); 2.4.3 authorised to fix smoke.sh
- 01:19 · 2.2.3 · PR [#16](https://github.com/jirkasemmler/jstalk/pull/16) opened (15 e2e tests, seam for dialogs); reviewer dispatched. Note: parallel worktrees collide on fixed e2e ports
- 01:18 · 2.2.2 · PR [#15](https://github.com/jirkasemmler/jstalk/pull/15) opened (33 e2e tests, seeded numbers match the contract); reviewer dispatched
- 01:14 · 2.4.2 · PR #13 fixes verified (IAM replace trigger, agent timeouts) and merged into branch/2.4-infra; 2.4.3 implementer dispatched
- 01:13 · 2.4.2 · review: changes needed (deploy IAM binding lost on VM replace; agent can hang on --wait); 4 minors; sent back
- 01:11 · 2.3 · PR #11 fixes applied, CI green, merged to main
- 01:11 · 2.4.2 · PR [#13](https://github.com/jirkasemmler/jstalk/pull/13) opened (terraform validate + 12 mocked tests pass, scripts shellchecked, untested until first apply); reviewer dispatched
- 01:09 · 2.2.1 · PR #12 fixes applied and merged into branch/2.2-ui; 2.2.2 and 2.2.3 implementers dispatched
- 01:08 · 2.3 · PR #11 approved, CI green, verified against the real API (Anna's 4th call); 2 small fixes before merge
- 01:07 · 2.2.1 · PR #12 approved (7 minors on shared seams, fixed before merge)
- 01:06 · 2.3 · PR [#11](https://github.com/jirkasemmler/jstalk/pull/11) opened (CI had not triggered; re-triggered by close/reopen); reviewer dispatched
- 01:05 · 2.2.1 · PR [#12](https://github.com/jirkasemmler/jstalk/pull/12) opened (20 e2e tests, screenshots); reviewer dispatched
- 01:02 · 2.4.1 · PR #9 fixed (newline bypass), approved and merged into branch/2.4-infra; 2.4.2 implementer dispatched
- 01:01 · 2.1 API · branch PR #10 approved with no findings, CI green, merged to main
- 01:00 · 2.4.1 · review: changes needed (newline bypass in control-center config.js check; leftover container); native SQLite module verified on amd64 and arm64; sent back
- 01:00 · 2.1 API · lead opened branch PR [#10](https://github.com/jirkasemmler/jstalk/pull/10), CI green, live journey smoke passed; reviewer dispatched
- 00:58 · 1D · PR #3 approved and merged to main (CI green, ADR 0010, lockfile and root scripts included); branch/2.2-ui created; 2.2.1 and 2.3 implementers dispatched
- 00:54 · 2.1.2 · PR #8 approved (3 minor test nits) and merged into branch/2.1-api; all three API leaves done, lead dispatched for 2.1
- 00:53 · 2.4.1 · PR [#9](https://github.com/jirkasemmler/jstalk/pull/9) opened (images build, smoke passes, ADR 0010 runtime config); reviewer dispatched
- 00:53 · 2.1.2 · PR [#8](https://github.com/jirkasemmler/jstalk/pull/8) opened (210 web tests green, no deviations); reviewer dispatched
- 00:50 · 2.1.3 · PR #7 fixed (Czech sort, reopened timeline test), rebased and merged into branch/2.1-api; 2.1.2 implementer dispatched
- 00:49 · 2.1.1 · PR #6 approved (3 minors, optional) and merged into branch/2.1-api. 2.1.3 PR #7 approved; small fixes (Czech operator sort) and rebase before merge
- 00:48 · 1D · review: changes needed (CI red: lockfile missing @jstalk/ui after foundation merge; 6 minors). Lockfile + root scripts authorised in #3. 2.1.1 PR #6 and 2.1.3 PR #7 opened; reviewers dispatched
- 00:47 · wave 1 · PR #5 (control center + infra specs) merged; implementer dispatched for 2.4.1 (PR into branch/2.4-infra). All 11 leaf specs reviewed and on main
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
