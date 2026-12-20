# What does the operator do differently on the second call?

Codex · Round 2 · [PRD 0.17](../../PRD/PRD.md) · [Trial evidence](../competitors-missed-calls.md) · [Round 1](prd-oponentura.md)

## 1. Verdict

**Change the slice.** Build a CloudTalk feature for the moment a previously missed caller gets through. Drop the standalone work list unless a busy operator can show which customer it would save beyond what an assigned Aircall conversation already allows.

## 2. Five attacks, ranked by severity

### 1. The demo can manufacture its own success

> “A call solved on the spot is closed automatically.” (§3)

**Reasoning.** “Yes, the chairs fit” settles the question. “I’ll ask the supplier” creates a promise. Both calls can last 18 seconds and look identical in the log. If the simulator supplies “solved,” the presenter has done the product’s hardest job. If the operator decides, “Done means answered” is self-reported, just like Close. The new metric fixes round one’s choice of goal. It still relies on the same operator remembering the promise.

**What would change my mind.** Give an evaluator both calls without labelling either outcome. Show how the team catches the forgotten promise even when the operator gets interrupted.

### 2. The strongest competitor can adopt your rule tomorrow

> “The owner marks the customer as answered when they actually got their answer.” (§3)

**Trial evidence, §§7–10, and inference.** Aircall grouped nine events and offered Assign and Close. Quo grouped repeat calls and offered Done and tasks. The [README](../../../README.md) compares callbacks and automation, omitting this direct challenge. An Aircall team can agree to leave a conversation open until it delivers the answer. The trial never tested that practice. A native CloudTalk improvement is credible. A reason to maintain a separate tool is missing.

**What would change my mind.** Replay the same interruption with an assigned Aircall conversation left open. Identify one missed follow-up that JSTalk prevents under equal operator effort.

### 3. The pitch never chooses what the team owes

> “Every call is a case” (§3)

**Reasoning.** Anna calls three times about chair clearance. On the third call she also gets a delivery date. The team has taken three calls, spoken to one buyer and answered one of two questions. Asking whether Anna is “answered” now has two valid answers. Making staff reconcile three cases brings back the helpdesk this pitch excludes.

**What would change my mind.** Show why recording every call as history and carrying forward just the outstanding promise loses something the operator needs.

### 4. The busiest person has to keep the promise visible

> “Operators take ownership themselves.” (§4)

**Reasoning.** A solo operator already knows who owns the work. With two people, each can assume the other took it. A missed call appears automatically, but the promise made on a later conversation depends on someone remembering to preserve it just as the next call arrives. The trials observed software behaviour. They tell us little about that habit.

**What would change my mind.** Watch two operators through a busy spell. Can the second pick up a real outstanding promise without prompting the first or maintaining parallel notes?

### 5. The research proves a narrower problem than the pitch sells

> “A missed call is often new business” (§1)

**Source evidence.** The [Furnio research](analyza.md) found 37 mishandled calls among roughly 800 inbound calls. That gives no share of missed callers intending to buy. The [CloudTalk test](../competitors-missed-calls.md) (§6) showed one 18-second inbound retry resolving an earlier miss. [Entry 23](../../CHANGELOG.md) generalises that observation to “however short.” The trial established no minimum duration, and unanswered callbacks remain unverified.

**What would change my mind.** Review recent misses with a store. Find buyers who got through later, still needed an answer and changed their purchase because it never came. Until then, claim better follow-through and treat revenue as a hypothesis.

## 3. Strongest alternative — catch the promise on the return call

In the CloudTalk trial (§6), the old miss linked to the answered retry, but the retry gave the answering colleague no clue about the miss. Bring that earlier miss to the colleague’s attention while the buyer is still on the line so they can ask whether the original question was covered. Keep responsibility for the missed call with that colleague through any promised supplier check, even if another call interrupts them. Cut general case history, separate account setup and unrelated answered calls from the four-hour build. Demo two identical 18-second retries after a miss — both logs say resolved, yet the buyer promised a supplier check still gets a call back and the buyer who heard “yes, they fit” avoids a needless call.

## 4. Keep

Keep the operator’s perspective, the elapsed wait and the buyer’s concrete purchase question. Keep the simulator neutral so the evaluator can discover the difference between contact and an answer.

## 5. Interview question

If I train my Aircall team to leave conversations open until the customer has an answer, which buyer will your product save that my team would still lose, and why?
