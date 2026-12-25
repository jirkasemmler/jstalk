# Build progress

Live progress of the build. Only the orchestrator edits this file, right after each event, in its main checkout, so you can watch it change. It's committed at each checkpoint. Legend per task: **spec** written · **spec ok** reviewed · **code** pull request open · **review ok** · **merged**.

Status: next version (step 4) complete, waiting for Jiri to accept it · Last update: 12:44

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

- [x] **Checkpoint 2: Jiri approved step 2**

## Step 3 · Integration and docs

- [x] End-to-end tests pass
- [x] README complete (setup, accounts, journey; the one-page spec text is Jiri's)
- [x] ADRs checked against the code
- [x] `docs/README.md` complete
- [x] "Done when" list checked
- [x] **Checkpoint 3: Jiri accepted the build**

## Step 4 · Next version

Scope: [build task section 15](build-task.md#15-next-version). Jiri gave the go for the whole plan in advance (21 December), so there is no approval stop after the specs.

| Task | spec | spec ok | code | review ok | merged |
| --- | --- | --- | --- | --- | --- |
| 4.0 Contract and migration | [x] | [x] | [x] | [x] | [x] |
| 4.1 Customers overview | [x] | [x] | [x] | [x] | [x] |
| 4.2 Answered by anyone | [x] | [x] | [x] | [x] | [x] |
| 4.3 Call back | [x] | [x] | [x] | [x] | [x] |
| 4.4 Waiting time column | [x] | [x] | [x] | [x] | [x] |
| 4.5 Voicemail message | [x] | [x] | [x] | [x] | [x] |

- [x] "Done when" list of section 15 checked

## Log

Newest first, one line per event: time, task, what happened, link.

- 12:44 (25 Dec) · 4.6 · PR [#45](https://github.com/jirkasemmler/jstalk/pull/45) approved and merged; the next version is complete. Open, not blocking: the CI job Docker images fails on some runners because port 443 is taken (Jiri decides on the fix); journey/1-seeded-demo fails when midnight falls between seeding and the test; upgrading an existing Docker volume or a hosted database is untested, so back up first
- 12:24 (25 Dec) · final audit · approved by an independent reviewer: "Done when" 4 of 4 and all five feedback items done, checked by hand on a migrated first-version database; CI green on main. 4 minors and one styling leftover go to a last pull request (4.6)
- 12:13 (25 Dec) · 4.5 · PR #43 approved after the fixes and merged; all six tasks done, final audit of section 15 started
- 12:03 (25 Dec) · 4.5 · PR #43 approved with 4 minors; 3 fixed before the merge (long tooltip cut off, control center buttons below the fold, dragging over row text opened the customer), 1 accepted (no link in the right-click menu on the row text)
- 11:56 (25 Dec) · 4.5 · PR [#43](https://github.com/jirkasemmler/jstalk/pull/43) opened with the six follow-ups, CI green; reviewer dispatched
- 11:41 (25 Dec) · 4.1 · PR #41 approved after the fixes and merged; 4.5 dispatched (last task)
- 11:27 (25 Dec) · 4.3 · PR #40 approved and merged; 3 small follow-ups go to 4.5
- 11:27 (25 Dec) · 4.1 · PR #41 approved with 2 minors, fixed before the merge: a click right after typing could be lost, and a search of only an accent matched everybody
- 11:23 (25 Dec) · 4.1 · PR [#41](https://github.com/jirkasemmler/jstalk/pull/41) ready, CI green; reviewer dispatched. 4.3 · PR [#40](https://github.com/jirkasemmler/jstalk/pull/40) open, implementer finishing
- 11:13 (25 Dec) · 4.2 · PR #39 approved and merged; 3 minor test improvements go to 4.5
- 11:12 (25 Dec) · 4.2 · PR [#39](https://github.com/jirkasemmler/jstalk/pull/39) opened, CI green; reviewer dispatched
- 10:53 (25 Dec) · 4.0 · PR #37 approved (migration checked on 20,000 calls, no data lost), CI green, merged; 4.1, 4.2 and 4.3 dispatched in parallel. Before a hosted deploy: back up the database first
- 10:50 (25 Dec) · 4.0 · CI on PR #37 failed once in Docker images: Caddy could not bind its port on the runner (known flake, app containers were healthy); failed job rerun
- 10:50 (25 Dec) · checkpoint 3 · Jiri accepted the build (Done when 13 of 13), as reported by the session that ran steps 1 to 3
- 10:46 (25 Dec) · 4.0 · PR [#37](https://github.com/jirkasemmler/jstalk/pull/37) opened; reviewer dispatched
- 10:44 (25 Dec) · 4.0 · stalled since 22 Dec 00:00: the implementer ended its turn while its browser suites ran in the background, and the orchestrator did not follow up; implementer resumed
- 00:09 (22 Dec) · 4.4 · PR [#36](https://github.com/jirkasemmler/jstalk/pull/36) approved and merged. Follow-ups: row tooltip never opens on hover (added to 4.5); journey/1-seeded-demo fails when midnight falls between seeding and the test (on main too)
- 23:55 (21 Dec) · 4.0, 4.4 · PR #35 (scope and specs) merged; implementer (4.0) and designer (4.4) dispatched in their own worktrees
- 23:50 (21 Dec) · step 4 · specs approved after two rounds (PR [#35](https://github.com/jirkasemmler/jstalk/pull/35)); next: 4.0 and 4.4 in parallel
- 23:41 (21 Dec) · step 4 · feedback merged (PR [#34](https://github.com/jirkasemmler/jstalk/pull/34)); build task section 15 and six specs written by the orchestrator; reviewer dispatched
- 11:05 · checkpoint 3 · reached, waiting for Jiri to accept the build
- 11:05 · packages/ui polish · PR #29 approved and merged; Done-when list 13 of 13, audited by an independent reviewer
- 10:53 · packages/ui polish · PR [#29](https://github.com/jirkasemmler/jstalk/pull/29) review: code fine and screens look the same, showcase still misses the badge slot and a few states; designer completing it
- 10:47 · docs · PR [#28](https://github.com/jirkasemmler/jstalk/pull/28) approved and merged; 12 of 13 Done-when items done, last one waits for the packages/ui PR
- 10:43 · final audit · 10 of 13 Done-when items done, 3 partly (AGENTS.md until #28 merges, two hand-styled spots + one showcase state, ADR 0012 wording); fixes in #28 and a last packages/ui PR
- 10:33 · final check · merged main verified from a fresh clone (npm run dev, seeded numbers, OpenAPI match) and with docker/smoke.sh; ADRs 0001–0017 match the code; docs PR opened, independent Done-when audit dispatched
- 10:31 · 3 integration · PR #27 approved (reviewer broke the rules on purpose, tests caught it), CI green, merged to main
- 10:23 · TextLink · PR #26 fixed (Select list limited to the window, soft navigation on auth pages), approved and merged
- 10:15 · 3 integration · PR #27 review: changes needed (4 toasts per outage, journey didn't prove reopen keeps the owner, README step 7 unfollowable); sent back
- 10:11 · 3 integration · PR [#27](https://github.com/jirkasemmler/jstalk/pull/27) opened, CI green: real-API journeys, repeat call, seeded facts, README proven on a fresh clone; reviewer dispatched
- 10:08 · TextLink · PR #26 review: changes needed (long Select list runs off screen; auth page links do a full reload); designer fixing both
- 10:07 · contract cleanup · PR #24 approved (2 minors go to integration) and merged
- 10:07 · step 3 · small PRs [#24](https://github.com/jirkasemmler/jstalk/pull/24) (contract cleanup) and [#26](https://github.com/jirkasemmler/jstalk/pull/26) (TextLink) opened; reviewers dispatched
- 10:07 · docs · PR #25 approved and merged (ADRs 0014–0017, index, AGENTS.md); 0007 and 0012 to be re-checked after integration
- 10:02 · docs · PR [#25](https://github.com/jirkasemmler/jstalk/pull/25) review: 3 majors in the orchestrator's ADRs (handover rule, private repo, ADR 0007 outgrown); fixed, ADRs 0016 (open demo access) and 0017 (unit test scope) added; re-review dispatched
- 10:00 · docs · final ADR check: ADRs 0014 (allowed actions) and 0015 (public API docs) added, index and AGENTS.md updated; PR opened, reviewer dispatched
- 09:59 · checkpoint 2 · Jiri approved step 2 and the step 3 plan; integration implementer and designer (TextLink) dispatched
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
