# Can a promised answer still get lost?

Independent review of [JSTalk PRD](../../PRD/PRD.md) · Draft 0.15 · 19 December 2026 · Codex

**Yes.** An operator can meet the first-response target, record the supplier’s reply, close the case and leave the customer waiting. The strongest part of the pitch is the distinction between reaching someone and answering their question. That distinction disappears at closure and in the main metric.

I would keep the furniture-store scenario and reopen §8 before data modeling. Four product decisions below determine what the team can know and what the demo can prove. All proposed rules are recommendations for discussion.

## One test for the whole pitch

Anna calls at 09:00 and leaves no message. At 09:05 Eva reaches her. Anna wants to know whether the chairs fit under the table. Eva promises an answer by 14:00. At 13:30 the supplier confirms they fit. Consider two endings to this fictional example.

| What the evaluator observes | A · Promise kept | B · Promise missed |
| --- | --- | --- |
| 13:45 callback | Anna hears the answer. | Anna does not pick up. |
| Operator action allowed by §4 | Eva closes the case. | Eva closes it because she has the measurements. |
| Average time to first conversation | 5 minutes | 5 minutes |
| Open cases overdue at day end | 0 | 0 |
| Order from that number within 14 days | Table and chairs | Table only |
| Did Anna get the answer? | Yes | No |

**All three proposed metrics give the same result.** The timeline may reveal the difference on inspection. The next operator needs to see it when deciding whom to call. The evaluator should be able to run both endings and see a different outcome without reading every transcript.

## Four decisions before data modeling

### 1. What can the team legitimately call resolved?

**Conflict between the stated value and the available evidence** · §1 lines 8–11, §3 use cases 5–6, §4 line 49, §7.

“Closed” records an operator’s decision to stop work. That decision can be reasonable even if the caller withdrew the request or could never be reached. Counting all closures as answers overstates success. Keeping every unreachable caller open forever would also make the overview less useful.

**Recommendation.** Keep human judgment. At closure, distinguish “answer delivered” from “closed without an answer.” A free-text note can stay optional. A failed callback after the supplier replies leaves the answer ready to deliver unless the operator explicitly ends follow-up. A transcript can support the operator’s account, but it cannot establish that the customer understood the answer.

### 2. Which deadline survives a change of plan?

**Missing product rule** · §1 stories 3–5, §3 use cases 2–6, §7–8.

Eva promises Anna an answer by 14:00. Her next action is to check with the supplier at noon. At noon the supplier asks her to try again at 16:00. If Eva moves the only deadline to 16:00, the overview can look current at 14:01 while Anna is already waiting. If she keeps 14:00, the plan for 16:00 disappears from the actionable overview.

**Recommendation.** Preserve what the customer is waiting for and any time promised to them independently of the team's next task. Rescheduling internal work leaves the promise intact. Show a revised commitment only when staff agree it with the customer. For this slice, one outstanding customer question and one current next action are enough. Their meaning belongs in the pitch even if their storage belongs in the data model.

### 3. What exists before anyone knows why the customer called?

**Contradiction at intake** · §1 stories 1–2, §3 use cases 1, 3–4, §4 line 50, §7.

Every case must be pre-sale or existing order. A missed call without a message supplies neither fact. If the number already has an open chair enquiry and a delivery issue, the team also lacks the information to choose a case. Assigning the call by number can contaminate a history. Treating every retry as a new need can generate duplicate callbacks and inflate the case count.

**Recommendation.** Capture the call immediately and allow the reason to remain unknown. Keep it visible for follow-up even when there are several possible matches. Once the need is known, let staff attach the call to an existing case or keep a separate case. Preserve the original call time and clear any duplicate follow-up. Count unknowns explicitly so type filters cannot hide the intake backlog.

### 4. Who can see work that nobody has taken?

**Gap in coverage** · §1 stories 3–5, §3 use cases 2–3 and 5, §4 line 51, §7.

Three paths expose the gap. A missed call can sit unclaimed all day without a deadline. An answered call can create a promise without passing through the missed-call claim step. A colleague can start a shift with an empty personal list while Eva’s promises are due. Story 5 describes “my open cases,” while story 4 requires visibility across owners.

**Recommendation.** Keep manual claiming. Show the age of unclaimed work from the first missed call. Make the answering operator responsible for any new promise until transferred. Let the next shift see all open commitments, including another operator’s overdue ones. This defines visibility and responsibility while leaving shift scheduling and routing out of scope.

## What would count as evidence?

**§1 and §7 test different claims.** The [original research](analyza.md) documents mishandled calls and describes a partial purchase. How often a team loses a promise after contact, and how often that changes an order, remain separate hypotheses.

| Question | Minimum useful evidence |
| --- | --- |
| Did the team keep its promise? | Of the distinct pre-sale cases with a first promised answer due today, how many had an operator-confirmed answer delivered by that deadline? Keep late, still-open and closed-without-answer cases in the denominator. Show the counts. |
| What falls outside that measure? | Show unclaimed calls and unresolved questions without a promised time separately. A team could otherwise improve its score by making fewer promises. |
| How quickly did contact happen? | For cases starting with a missed call, report first conversation and first attempted callback separately. Show how many have never connected. A caller retry can produce a conversation without any team outreach. |
| Did the store lose part of the sale? | In a later sample, compare intended items with full, partial, absent or unknown purchases and ask why the order changed. A number match alone cannot attribute a purchase to a specific question. No store integration is needed for this demo. |

For the four-hour assignment, I would demonstrate the first two rows with the paired scenario. The prototype can demonstrate correct tracking. Testing whether the product improves sales requires real cases.

## Smaller issues and scope trade-offs

- **Outcome note ambiguity (§3.1, §4).** Immediate resolution is described with a short note, while the general rule makes it optional. Say explicitly whether immediate closure is an exception.
- **Workload arithmetic (§2).** At steady state, 15 new cases per day × 3 calls per case gives 45 total calls per day against 50 inbound alone, before callbacks. The figures are approximate. Clarify whether “3” counts only inbound calls or covers a subset of cases.
- **Four-hour trade-off (§2, §3.7, §4).** Two identifiable operators help prove continuity. Registration, password recovery and a local mail catcher add little to that test. If time runs short, use two prepared operator accounts and preserve both endings of the scenario.

**Suggested first review question** — When Anna misses the final call, what should the next operator see, and what should count as success? The answer determines the meaning of closure, the overview and the metric.
