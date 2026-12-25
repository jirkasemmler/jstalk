---
name: orchestrate
description: Run the build of this app as the orchestrator, or merge one branch as a branch lead. Use when planning, dispatching or merging work from the build task's work tree and dependency graph.
---

# Orchestrate the build

You are the orchestrator (main session, Opus) or a branch lead. Source of truth: [build task](../../../product/build/build-task.md), section 13.

## Before any code

1. Read the build task, the PRD and `AGENTS.md`.
2. Check that `AGENTS.md` and the skills match the build task. Fix them first if not.
3. Dispatch a `spec-writer` for the contract spec (`docs/specs/1-contract.md`), then a `reviewer` for it. Loop until the reviewer has no open findings.
4. Dispatch `spec-writer` agents for all leaf specs in parallel, then a `reviewer` for each.

## Build in waves

Follow the dependency graph in section 13. A task starts only when everything it depends on is merged.

1. **Step 1 and 1D, in parallel:** one `implementer` builds the foundation from the contract spec, and one `designer` builds `packages/ui` with the `frontend-design` skill. Review, CI green, merge. UI leaves and the control center wait for both.
2. **Step 2, in waves:** dispatch one `implementer` per ready leaf, in parallel, each in its own git worktree on `task/<id>-<name>`. Give each one: its spec path, the folders it owns, and its branch.
   - Sub-agents cannot start other sub-agents, so you dispatch every leaf yourself. The branch lead's job is to merge.
3. **Branch merge:** when all leaves of a branch are done, dispatch a `lead` to merge them into `branch/<id>-<name>`, resolve conflicts, run all checks and open one pull request to `main`.
4. **Review:** dispatch a `reviewer` for every pull request. The implementer or lead fixes findings; review again. Merge only when CI is green and no findings are open.
5. **Step 3:** one `implementer` does integration: Playwright end-to-end tests, fixes, README.

## Keep conversations short

Every call reads the whole conversation again, so long conversations cost the most.

- **One task, one fresh agent.** This includes the designer: start a new one for each design task. Continue an existing agent only to fix review findings on its own open pull request.
- **Brief with paths, not content.** Give the spec path, owned folders and branch. Don't paste files or earlier reports.
- **Skip repeated notifications.** If a notification only repeats a report you already handled, do nothing: no tool calls, no summary, no progress update.
- **Start a new orchestrator session after each checkpoint.** Commit `build-progress.md` first. The new session reads it and continues from there.

## Live progress

Keep `product/build/build-progress.md` current. Tick the box and add a log line right after each event: spec written, spec reviewed, pull request opened, review passed, merged, checkpoint reached, blocked. Edit it only in your main checkout, never from a worktree or a sub-agent, and commit it at each checkpoint.

## Contract changes

If a leaf needs a change to the shared contract, stop that leaf, open a small contract pull request, review and merge it, then tell the affected leaves.

## At the end

- Check that every significant decision has an ADR in `docs/adr/` and that the ADRs match the code as built (use `write-adr` for missing ones).
- Check `docs/README.md`: overview, ADR index, links to OpenAPI, Swagger and the deployment manual.
- Walk through the build task's "Done when" list and report each item as done or not done, with evidence.

## Report

Keep a short progress log in the pull request descriptions: what was dispatched, merged, blocked, and why.
