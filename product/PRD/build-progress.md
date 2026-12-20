# Build progress

Live progress of the build. Only the orchestrator edits this file, right after each event, in its main checkout, so you can watch it change. It's committed at each checkpoint. Legend per task: **spec** written · **spec ok** reviewed · **code** pull request open · **review ok** · **merged**.

Status: before code · Last update: 23:26

## Before code

- [x] Frontend-design skill installed
- [x] Initial ADRs written (7)
- [ ] Contract spec written
- [ ] Contract spec reviewed
- [ ] Design token plan reviewed
- [ ] **Checkpoint 1: Jiri approved specs and token plan**

## Step 1 · Foundation and design system

| Task | spec | spec ok | code | review ok | merged |
| --- | --- | --- | --- | --- | --- |
| 1 Foundation | [ ] | [ ] | [ ] | [ ] | [ ] |
| 1D Design system | [ ] | [ ] | [ ] | [ ] | [ ] |

## Step 2 · Work tree

| Task | spec | spec ok | code | review ok | merged |
| --- | --- | --- | --- | --- | --- |
| 2.1.1 POST /calls and case core | [ ] | [ ] | [ ] | [ ] | [ ] |
| 2.1.2 Case actions | [ ] | [ ] | [ ] | [ ] | [ ] |
| 2.1.3 Read endpoints | [ ] | [ ] | [ ] | [ ] | [ ] |
| 2.1 API branch merged | | | | [ ] | [ ] |
| 2.2.1 App shell and auth pages | [ ] | [ ] | [ ] | [ ] | [ ] |
| 2.2.2 Work list | [ ] | [ ] | [ ] | [ ] | [ ] |
| 2.2.3 Customer timeline | [ ] | [ ] | [ ] | [ ] | [ ] |
| 2.2.4 Dialogs | [ ] | [ ] | [ ] | [ ] | [ ] |
| 2.2 Operator UI branch merged | | | | [ ] | [ ] |
| 2.3 Control center | [ ] | [ ] | [ ] | [ ] | [ ] |
| 2.4.1 Dockerfiles, compose, Caddy | [ ] | [ ] | [ ] | [ ] | [ ] |
| 2.4.2 Terraform and manual | [ ] | [ ] | [ ] | [ ] | [ ] |
| 2.4.3 GitHub Actions | [ ] | [ ] | [ ] | [ ] | [ ] |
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

- 23:26 · ADRs · seven initial ADRs written in `docs/adr/` (0001–0007), index in `docs/README.md`
- 23:26 · 1 contract · spec-writer dispatched for `docs/specs/1-contract.md`
- 23:26 · 1D design · designer dispatched for the token plan `docs/specs/1D-design-system.md`

- 23:22 · orchestrator · build started, frontend-design skill verified in `.claude/skills/frontend-design/`
