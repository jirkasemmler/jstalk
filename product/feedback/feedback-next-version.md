# Feedback for the next version

Collected from Jiri after trying the first version. Items 1 to 5 are the scope of the next version. Quotes are Jiri's own words. Suggestions marked "not confirmed" need his approval.

## 1. Overview of all customers

*21 December 2026*

**Feedback (Jiri):** "I am missing one important thing - the main overview of all clients (numbers). It shouldn't be on the main page, but there should be a way to see it. Now, the only way to see all the clients is to wait for them call. It should be for the case when I am trying to get some details from the history (e.g. colleague asks me in the office)."

**Problem:** An operator can't look up a customer who isn't on the work list, so there is no way to reach their history.

**Asked for:**
- A list of all customers (numbers), separate from the main page, with a way to get to it.
- It serves looking up details from the history.

**Suggestions from Claude, not confirmed:**
- A link in the header, visible on every screen.
- Search by name or part of a phone number.
- Each row shows name, number, last contact and whether a case is open. Most recent contact first.
- Clicking a row opens the existing customer timeline.

## 2. Control center: answered call without a chosen operator

*21 December 2026*

**Feedback (Jiri):** "In the control center, it should be able to send the request without specified operator - simply somebody will answer (if the scenario is for answering) the phone."

**Problem:** To simulate an answered call, you have to say which operator picked up, even when it doesn't matter.

**Asked for:**
- The operator is optional when sending an answered call.
- With no operator chosen, the call still counts as answered, by "somebody".

**Suggestions from Claude, not confirmed:**
- The operator field starts on "Anyone", and picking a specific operator stays possible.
- With "Anyone", the app picks one of the existing operators at random, so the customer's timeline still shows who answered. The alternative is to record the call with no name and show only "Answered".
- The choice happens in the API (`POST /api/v1/calls` accepts an answered call without an operator), because the control center holds no logic.

## 3. Open case: button to simulate a call back

*21 December 2026*

**Feedback (Jiri):** "And in the open case, please add there a button to simulate a 'call back'."

**Problem:** An operator can't record calling the customer back from the open case. The build task only knows incoming calls (answered, missed, voicemail).

**Asked for:**
- A button in the open case that simulates calling the customer back.

**Suggestions from Claude, not confirmed:**
- A **Call back** button in the open case box on the customer's page, in the operator app.
- After pressing it, the operator picks what happened: the customer answered, or didn't pick up. An optional note can be added.
- The call back appears on the timeline as an outgoing call, with the operator's name and the time.
- It never closes the case, even when the customer answered. Closing stays a manual step, as in the current case rules.
- To decide: whether calling back a case nobody owns also makes that operator the owner.

**Affects:** the data model and API need an outgoing call, which they don't have in the build task. It stays a simulation, with no real telephony.

## 4. Work list: waiting time column

*21 December 2026*

**Feedback (Jiri):** "The timing column should have a fixed and wide enough size to fit each possible content and do not vary. And there should be a bigger delimiter."

![Waiting time column in the work list](feedback-screens/04-waiting-time-column.png)

**Problem:** With a longer text such as "under 1 min", the waiting time and its bars run right up against the phone number. The bars also sit at a different place in each row, because they follow the text.

**Asked for:**
- A fixed width for the waiting time column, wide enough for the longest possible content, the same in every row.
- A bigger delimiter between the waiting time and the customer.

**Suggestions from Claude, not confirmed:**
- I read "delimiter" as clear empty space between the two columns, not a drawn line.
- The bars line up at the same place in every row, whatever the text length.
- The same width in all three blocks: Nobody owns, Mine and Colleagues.
- Check it with the longest texts the app can show, including waits of hours and days.

## 5. Voicemail: accept the message

*21 December 2026*

**Feedback (Jiri):** "And in the voicemail, we should also accept the message."

**Problem:** A voicemail is recorded only as the fact that someone left one. In the build task, the control center has a note field only for answered calls, so what the customer said is lost.

**Asked for:**
- A voicemail can carry the customer's message.

**Suggestions from Claude, not confirmed:**
- The message is typed as text in the control center when sending a voicemail. No audio and no transcription.
- It is optional, because a real voicemail can be empty.
- The operator sees the full message on the customer's timeline, and a shortened version in the work list row, so they know what the customer wants before calling back.

**Affects:** `POST /api/v1/calls` accepts a message for voicemails.

# Process: how the agents work

## P1. Use fewer tokens in the next build

*21 December 2026*

**Feedback (Jiri):** "Check the ai-usage file, there is a note how to handle differently the process. How to change the skills?"

**What `docs/ai-usage.md` says:** the orchestrator (125M tokens) and the designer (102M) used 56% of the 405M total. Each ran as one long conversation, and every call reads the whole conversation again. It recommends a fresh agent for each design task, and an orchestrator that skips notifications repeating an earlier report.

**Status:** already applied on the branch `task/agents-keep-conversations-short`. Nothing to build here. The changes were:

### 1. `.claude/skills/orchestrate/SKILL.md`: add a section after "Build in waves"

```markdown
## Keep conversations short

Every call reads the whole conversation again, so long conversations cost the most.

- **One task, one fresh agent.** This includes the designer: start a new one for each design task. Continue an existing agent only to fix review findings on its own open pull request.
- **Brief with paths, not content.** Give the spec path, owned folders and branch. Don't paste files or earlier reports.
- **Skip repeated notifications.** If a notification only repeats a report you already handled, do nothing: no tool calls, no summary, no progress update.
- **Start a new orchestrator session after each checkpoint.** Commit `build-progress.md` first. The new session reads it and continues from there.
```

### 2. `.claude/agents/designer.md`: add at the end

```markdown
You get one design task per run. Learn the current design from `packages/ui` and its showcase, not from an earlier conversation. For a later addition, keep the existing tokens and skip the token plan. Take screenshots only of what you changed.
```

### 3. All five files in `.claude/agents/`: add at the end

```markdown
Report once, when you finish or are blocked, in at most 10 lines: the result, the link or path, and open problems. Don't repeat file contents, diffs or logs.
```

### Where each idea comes from

- From the ai-usage note: the fresh designer and skipping repeated notifications.
- Added by Claude: paths instead of content, a new orchestrator session after each checkpoint, short reports, and fewer screenshots.

`frontend-design` stays unchanged, because it's Anthropic's skill kept as published. How much this saves is not measured. Compare with the next `ai-usage.md`.
