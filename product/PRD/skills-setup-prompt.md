# Prompt: install the frontend-design skill

Paste into a Claude Code session opened in the `jstalk` repository.

---

Set up the `frontend-design` skill for this repository's `designer` agent.

1. Download Anthropic's skill from https://github.com/anthropics/skills/tree/main/skills/frontend-design: `SKILL.md` and `LICENSE.txt` (Apache 2.0). A copy of both is already in `_incoming/`. Use it if it matches the upstream files.
2. Put both files in `.claude/skills/frontend-design/`, unchanged. Keep the license file next to the skill.
3. Delete the `_incoming/` folder.
4. Check that these all exist and their frontmatter parses: the skills `orchestrate`, `write-spec`, `implement-task`, `review`, `write-adr` and `frontend-design` in `.claude/skills/`, and the agents `spec-writer`, `designer`, `implementer`, `lead` and `reviewer` in `.claude/agents/`.
5. Report the file list and anything missing. Don't commit.
