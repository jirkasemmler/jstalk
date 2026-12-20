---
name: write-spec
description: Write the working specification for one task of the build task's work tree, before any code. Use when asked to spec a task or the contract.
---

# Write a task spec

Specs are working documents and the implementer's input. They may iterate. They are not the final documentation, so describe what to build and how to know it works, not every field.

## Inputs

- The build task section for your task, the PRD, `AGENTS.md`.
- For leaf specs: the reviewed contract spec `docs/specs/1-contract.md`.

## Output

`docs/specs/<task id>-<name>.md`, for example `docs/specs/2.2.3-timeline.md`, with these headings:

1. **Purpose:** one or two sentences, and the user story it serves.
2. **Provides / uses:** endpoints (method, path, request and response in short), screens or files.
3. **Rules:** the behaviour that must hold, with references to the case rules in the build task.
4. **Acceptance criteria:** numbered, in Given / When / Then. Each one becomes a test. Say which kind: integration, end-to-end or unit.
5. **Files owned:** the folders and files this task may change.
6. **Out of scope:** what this task deliberately does not do.
7. **Open questions:** anything the build task doesn't answer. Propose a default.

## Rules

- Don't invent product behaviour. If the build task and PRD are silent, list it under open questions.
- Keep within the task's scope and the no-gos.
- Hand the spec to a `reviewer` before anyone codes from it.
