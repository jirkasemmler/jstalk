# How I used AI

I worked with **Claude**, **Codex**, **Grok** and **Mistral** (in its Vibe app). They gave me independent research and criticism of the PRD, and Claude then wrote the specs, code and tests. The product decisions were mine.

Each step produced a document that the next step started from:

1. **Research and competitor analysis.** Four AI agents studied the problem independently, starting from customer needs (Opportunity Solution Tree). I compared their findings, then tested CloudTalk, Aircall and Quo with real calls, which corrected a claim in my first draft. Output: [research](../product/research/) and [competitor analysis](../product/research/competitors-missed-calls.md).
2. **PRD.** I wrote it in conversation with AI, using the [Shape Up](https://basecamp.com/shapeup) method: problem, appetite, solution, rabbit holes and no-gos, plus a breadboard and rough sketches. Codex, Grok and Mistral then challenged it, and the product changed: at first every call was a case, now only a waiting customer is. Output: [PRD](../product/PRD/PRD.md) and [how it changed](../product/CHANGELOG.md).
3. **Architecture decision records (ADRs).** Each important technical decision has a short record with its context, alternatives and consequences. Output: [18 ADRs](adr/).
4. **Specs.** One contract spec came first, with the data model, the API and the case rules. The specs of the single tasks followed in parallel. A separate agent reviewed each spec before any code. Acceptance criteria are written as Given / When / Then, and each one becomes a test. Output: [specs](specs/).
5. **Skills and agents.** Before any code, I set up five agent roles (spec writer, designer, implementer, branch lead and reviewer) and five skills for the repeated work: orchestrating, writing specs, writing ADRs, implementing a task and reviewing. The designer also used Anthropic's `frontend-design` skill. Each role had its own instructions and model. Output: [agents](../.claude/agents/) and [skills](../.claude/skills/).
6. **Build as a DAG.** The [build tasks](../product/build/build-task.md) form a directed acyclic graph: a task starts only when everything it depends on is merged, so independent tasks run in parallel waves. The first version came from one Claude Code session with an orchestrator and 48 sub-agents: Opus wrote and reviewed the specs, Sonnet wrote the code. I approved the specs and the design before any code, and the first working parts before integration.
7. **Second round.** I tried the first version and wrote five points of feedback. A new round of agents built them.

Separate agents reviewed the pull requests, and automated tests run on every one. The agents' rules are in [AGENTS.md](../AGENTS.md), and the token usage of the first version is in [docs/ai-usage.md](ai-usage.md).
