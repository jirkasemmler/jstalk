# JSTalk · Who's still waiting for an answer?

In my CloudTalk test, **an 18-second answered call marked an earlier missed call from the same number as resolved**. But what if the operator only said "I'm in a meeting, I'll call you back"? The call log says "resolved", the customer still has no answer, and a small store selling made-to-order furniture can lose the order without noticing.

JSTalk is a work list for the support operators of such a store. It keeps each customer on the list until an operator confirms that they got an answer.

![The work list: what the call log says next to who is really waiting](apps/web/tests/e2e/2.2.2-work-list/screenshots/work-list-1280.png)

<!-- When the video is recorded: link the picture above to YouTube and add the chapters.
Chapters: The problem / A missed call / Take, promise and call back / A short answered call doesn't close the case / Handover and closing / Reopening -->

## Try it in a minute

1. Open the [operator app](https://jstalk.jirisemmler.eu/) and sign in as `eva@jstalk.test` / `eva-demo-2026`.
2. In a second tab, open the [control center](https://control.jstalk.jirisemmler.eu/), which simulates calls. Record a **Missed call** from a made-up number. In the operator app, click **Take** on the new row.
3. Record an **Answered call** of 18 seconds from the same number. **The customer stays on the list.** Open the customer and click **Close case** once they have their answer.

To try a handover, use the second account, `tomas@jstalk.test` / `tomas-demo-2026`.

## What competitors do

I tested CloudTalk, Aircall and Quo with real calls. Dialpad is from its public documentation. Details and sources: [competitor analysis](product/research/competitors-missed-calls.md).

| Product | Repeat calls from one customer | Owner | When a missed call is done |
| --- | --- | --- | --- |
| **CloudTalk** | Separate rows | Per call | Manual resolve, a callback, or any answered call from that number |
| **Aircall** | One conversation | One per conversation | Closed by hand, or automatically after a call |
| **Quo** (formerly OpenPhone) | One thread | None, shared inbox | Marked as done by hand |
| **Dialpad** | Grouping not documented | Not documented | Marked as read; queue callbacks end with a disposition |

**The gap:** grouping calls and closing them by hand already exist. JSTalk puts three other things at the centre: how long a customer has been waiting, who owns the question, and an explicit confirmation that it was answered.

## What I built

- A missed call or voicemail puts the **customer** on the list, not the call. Repeat calls join the same case.
- A case has **at most one owner**. The owner can log a promise, call back or hand the case over with its whole history.
- A call never closes a case. **An operator does**, and can reopen it.
- The top of the list compares what the call log says with who is really waiting.

**Left out:** real telephony, automatic callbacks, SMS and AI answering, because competitors already have them and they handle the attempt, not the answer. Also helpdesk features, integrations, manager dashboards and call transcription, to keep the tool small.

**Assumptions:** one phone number is one customer. The operator judges what counts as an answer. That faster answers save orders is still untested.

**What I would measure:** the time from the first missed call to a confirmed answer. Then how many customers are still waiting at the end of the day, and orders from customers who were followed up.

## Run it locally

With Docker, which opens the app at <http://localhost> and the control center at <http://control.localhost>:

```bash
docker compose up
```

Or with Node.js 22 or newer, at <http://localhost:3000> and <http://localhost:5173>:

```bash
npm install && npm run dev
```

Both load demo data on the first start and use the same demo accounts. Tests and commands: [development guide](docs/development.md).

## How I used AI

Claude, Codex, Grok and Mistral researched the problem and challenged my PRD. I tested the competitors and made the product decisions. The biggest change was from one case per call to one case per waiting customer. Claude Code agents then wrote the specs, code and tests, and I approved the specs and the design before any code. I tried the first version and asked for [five changes](product/feedback/feedback-next-version.md), which became the second round. [The whole process](docs/how-ai-was-used.md).

<!-- TODO before submitting: add a "Time spent" section with the hours. The assignment asks for it. -->

## Repository

| Folder | What it is for |
| --- | --- |
| [`apps`](apps/) | The operator app with the REST API, and the control center |
| [`packages`](packages/) | The API contract and the design system that both apps share |
| [`docs`](docs/README.md) | [Architecture](docs/architecture.md), [decision records](docs/adr/), [specs](docs/specs/) and the development guide |
| [`product`](product/) | The [PRD](product/PRD/PRD.md), research, feedback and [how the idea changed](product/CHANGELOG.md) |
| [`docker`](docker/), [`deploy`](deploy/) | Containers, and the Google Cloud deployment |
| [`.claude`](.claude/) | Roles and skills of the AI agents |

API documentation: [Swagger UI](https://jstalk.jirisemmler.eu/api/docs) and [OpenAPI JSON](https://jstalk.jirisemmler.eu/api/openapi.json).
