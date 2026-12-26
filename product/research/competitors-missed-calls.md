# CloudTalk and competitors · How they handle missed calls and getting the customer an answer

Phase 2 follows on from `claude/research.md` (phase 1). The question: how do CloudTalk and its competitors make sure that a customer who could not get through eventually **gets an answer**. I track six things: what the unit of work is (a call or a person), what "done" means, who owns it, what happens to repeat calls, what the automation does, and whether a colleague can see that someone else has already handled it.

Markers: **[Fact]** = from a source (with a link), **[Inference]** = my conclusion, **[Unverified]** = the source does not describe it or could not be loaded. State as of 20 December 2026.

> **Level of verification:** we **tested CloudTalk, Aircall and Quo ourselves** on 20 December 2026 (demo or trial, test calls from a mobile phone to our own numbers). For these three the findings are first-hand experience and a grounded opinion, see sections 6, 7, 9 and the conclusion in section 10. We did not test Dialpad, JustCall, RingCentral or Zoom Phone (JustCall rejected the sign-up, Dialpad asked for a payment card). Information about them comes only from documentation and public sources.

> **Note:** this is a record from the research phase. Its proposal that a case closes itself after a conversation was replaced by manual confirmation, see [ADR 0002](../../docs/adr/0002-case-is-a-waiting-customer.md). The README correction in section 11 has been made.

---

## 1. Summary in five points

1. **Almost everywhere the unit is the call, not the customer.** CloudTalk, JustCall, Dialpad, RingCentral and Zoom work with individual missed calls. Only Aircall (Workspace Inbox) and Quo group calls and messages into a conversation per contact.
2. **"Done" never means "the customer got an answer".** Done is either a callback (CloudTalk: "Calling back resolves the call") or a manual click (Resolve, Done, Close). Nobody checks that a real conversation took place.
3. **Ownership is the weak spot of the whole market.** In RingCentral and Zoom queues everyone sees a missed call even after a colleague answered it, and users complain about double callbacks. CloudTalk and JustCall assign each call separately. Only Aircall has the "one customer, one owner" model (one assignee per conversation).
4. **Automation handles the attempt, not the outcome.** The market goes three ways: automatic callback (CloudTalk up to 10 attempts, Dialpad without retries), SMS after a missed call (everyone, often via workflows or Zapier) and AI receptionists (Quo Sona, JustCall, CloudTalk). None of them tracks whether the customer's question was resolved.
5. **The gap for our proposal:** a view of "who among today's callers is still waiting for an answer", where repeat calls merge into one waiting customer, the case closes itself only after a real conversation (inbound or outbound) and has one owner. The closest is Aircall Conversations, but it closes by call or manually, not by whether the customer got an answer [Inference, see 3.2].

---

## 2. Comparison table

| | Unit of work | What "resolved" means | Owner | Repeat calls from one number | Automation | Can a colleague see it is resolved? |
|---|---|---|---|---|---|---|
| **CloudTalk** | Call | Anyone calls back from CloudTalk, an answered inbound call from the same number (verified in the demo), or manual Resolve | Manual assignment per call; automatic to the CRM via a chain of rules | "Each call is assigned separately", not grouped | Auto callback 1–10 attempts by end of day / 24 h / 48 h; SMS via Workflow Automation; email/Slack alerts | Yes, in Call History (Unresolved filter), desktop app only |
| **Aircall** | Conversation per contact (+ Calls view) | Conversation Closed: manually, or auto-close after a call | One assignee per conversation, cleared on close | Joined in one contact conversation | Queue callback; "Callback requests" category; Unanswered Calls dashboard with reasons | Yes, conversation state |
| **Dialpad** | Call (personal inbox) | "Mark as read"; for callbacks the "Callback" disposition + Complete | Not described for missed calls | Not grouped [Unverified] | In-queue callback **without retries** ("Not yet"); if the customer declines, the callback is dropped | Not described |
| **JustCall** | Call | Not described | Automatically by ring strategy, or a fixed agent per number | Each call assigned separately | Auto SMS via workflow, API, Zapier; AI voice agent | Not described |
| **Quo (OpenPhone)** | Conversation per contact within a number | Manual "Done" (Done can be reverted to Open) | Shared inbox at number level, not per conversation [Unverified] | In the contact's thread | Auto-reply SMS on missed call / voicemail; AI receptionist Sona | Unresponded / Open filter |
| **RingCentral** | Call | Nothing for the agent; only the admin sees the outcome in the Call Queue Log | None | Not grouped | SMS only via integrations (Workato) | **No**, other queue members see the call as missed even after a colleague answered |
| **Zoom Phone** | Call | Nothing; deleting applies only to the personal account | None | Not grouped | – | **No**, leads to double callbacks |

---

## 3. Detail by company

### 3.1 CloudTalk

- **Definition of a missed call:** "Inbound calls where the caller didn't end up talking to anyone". The state depends on how the call ended for the caller. [Fact, [Help: missed calls stats](https://help.cloudtalk.io/en/articles/5676795-how-are-missed-calls-stats-calculated)]
- **Unresolved:** the "Inbound missed, not resolved" card = "Missed calls nobody has called back or marked as resolved". The new Analytics has separate auto-resolved and manually resolved metrics. [Fact, same source]
- **Agent work:** Call History in the desktop app has the filters Missed, Unresolved, Resolved, Assigned to me, Unassigned. A call is resolved with the tick icon or the Resolve button. "Calling back resolves the call": when anyone on the team calls back from CloudTalk, the call is resolved. Only an unresolved missed call can be assigned, "Each call is assigned separately", and assignment notifications are in-app only. Not yet available in the CloudTalk Go mobile app. [Fact, [Help: Resolve and assign missed calls](https://help.cloudtalk.io/en/articles/2480625-how-to-handle-missed-calls)]
- **Automatic Callback:** 1 to 10 attempts spread evenly until the chosen deadline (end of day or business hours, 24 h, 48 h). The first attempt as soon as an agent is free, the second at least an hour later. 4–5 attempts recommended. Calling stops once the customer is reached. Set per company or per group. [Fact, [Help: configure callback](https://help.cloudtalk.io/dashboard/how-to-configure-callback)]
- **SMS after a missed call:** via Workflow Automation (trigger Call Ended, inbound call with zero talk time → SMS), from the Essential plan. [Fact, [CloudTalk: missed call text back](https://www.cloudtalk.io/missed-call-text-back/)]
- **CRM:** a missed call is logged as an open task (HubSpot, Salesforce, Pipedrive). The owner is found through a chain: last agent in the call flow → voicemail email → contact owner in the CRM → favourite agent → integration fallback. [Fact, [missed calls](https://www.cloudtalk.io/missed-calls), [automatic missed call assignment](https://help.cloudtalk.io/en/articles/8732309-automatic-missed-call-assignment)]

**What follows** [Inference]:
- The documentation never says that a callback has to be answered or have a minimum length to mark the call as resolved. If an attempt is enough, this is exactly Anna's scenario from phase 1 ("Resolved (callback made)"). **This needs to be verified in the product**, it is a key argument.
- Five missed calls from Anna = five rows, five assignments. CloudTalk does not see the customer as a waiting person.
- Does Automatic Callback keep dialling even if the customer has meanwhile reached a colleague? The documentation only says it stops once it "reaches" her. [Unverified]
- The stricter definition of "missed" (the caller talked to nobody) is a good base. It does not cover the opposite problem from Furnio (a call "answered" by a short connection).

### 3.2 Aircall

- **The Workspace Inbox has three views:** Conversations ("Groups all calls and messages per contact"), Messages and Calls ("Lists individual call events"). Calls has the categories Missed calls and **Callback requests**. [Fact, [Aircall Help: Inbox views](https://support.aircall.io/en-gb/articles/21534390904093)]
- **State and owner:** a conversation is Open or Closed. It can be closed manually or automatically after calls (auto-close setting). "Only one assignee is possible at a time", "When a conversation is Closed, the assignee is cleared automatically", "Actions apply to the entire conversation, not to a single call or message." [Fact, same source]
- **Reporting:** the Unanswered Calls dashboard in Analytics+ shows the reasons (no agent available, caller hung up) and how many missed calls requested a callback. [Fact, [Aircall blog](https://aircall.io/blog/features/how-to-track-unanswered-calls/)]

**What follows** [Inference]: conceptually Aircall is the closest to our idea (customer as a conversation, one owner, automatic closing). The documentation does not show **what** closes a conversation after a call. If every call closes it, a 4-second "answer" or an unanswered callback closes it too. [Unverified: the Aircall help pages did not load fully, worth testing in a trial.]

### 3.3 Dialpad

- **In-queue callback:** the caller asks to be called back and keeps their place in the queue. If they decline the call (press 2), the callback is dropped. Retries: "Not yet, but this is something we are planning to add in the future." After the call the agent picks the "Callback" disposition and Complete. [Fact, [Dialpad Help](https://help.dialpad.com/docs/in-queue-callback)]
- **Missed calls:** personal Inbox, Missed section, "mark the call as read". Sharing, assignment and a "done" state are not described. [Fact, [Dialpad Help: Inbox](https://help.dialpad.com/docs/check-your-inbox.md)]

### 3.4 JustCall

- **Missed call assignment:** automatic by ring strategy (ring all = a random available agent, ring in order = the last in order, IVR/queue = the number owner), or a fixed agent for the whole number. Each call is assigned separately, agents see them in Call Logs. [Fact, [JustCall Help](https://help.justcall.io/en/articles/7262641-missed-calls-assignment-in-justcall)]
- **SMS after a missed call:** via API, webhooks or Zapier. [Fact, [JustCall Help](https://help.justcall.io/en/articles/11369127-auto-reply-to-missed-calls-voicemails-using-apis-and-webhooks)] Marketing today leans mainly on the AI voice agent. [Fact, [JustCall](https://justcall.io/product/ai-voice-agent/no-missed-sales-calls/)]

### 3.5 Quo (formerly OpenPhone)

- **Thread per contact:** "shows all interactions with each contact, including texts, calls, recordings, and internal comments", but within the inbox of one number. States Open / Done, filters Unread / Unresponded. Done can be reverted to Open manually. The documentation does not say whether a new call reopens a Done conversation. [Fact, [Quo Help: Inboxes](https://support.quo.com/core-concepts/inboxes/overview.md)]
- **Sharing:** the inbox is shared with the whole team; the documentation does not describe assigning a single conversation. [Fact, same source]
- **Automation:** auto-reply SMS on a missed call, voicemail or after-hours message; AI receptionist Sona. [Fact, [Quo: missed call service](https://www.quo.com/features/missed-call-service), [Quo blog](https://www.quo.com/blog/prevent-conversations-from-slipping-through-cracks/)]
- Quo also publishes that 69 % of missed business calls get no callback within 48 h (see phase 1). So it considers the problem unsolved itself. [Inference]

### 3.6 RingCentral and Zoom Phone (large UCaaS platforms)

- **RingCentral:** when one agent takes a queue call, the others see it as missed. RingCentral's answer: "This is normal behavior", the admin sees the outcome in the Call Queue Call Log, and vote in the Ideas portal. Users worry about needless callbacks. [Fact, [RingCentral Community](https://community.ringcentral.com/phone-6/call-queue-calls-showing-as-missed-when-another-member-of-the-call-queue-answered-the-call-4334)]
- **Zoom Phone:** account managers in a shared queue call the same customer back several times because they cannot see that a colleague already did. There is no "called back" marker; Zoom recommends sending feedback. [Fact, [Zoom Community](https://community.zoom.com/phone-4/mark-a-missed-call-in-the-call-queue-as-called-back-55683)]

---

## 4. Market patterns and what they mean for our proposal

| Pattern | Who | Why it is not enough for a small team [Inference] |
|---|---|---|
| **Missed call list + manual Resolve** | CloudTalk, Dialpad | Five calls = five rows. Someone has to click, and nothing checks whether the customer really got an answer. |
| **"Callback = resolved"** | CloudTalk (callback resolves the call) | Measures the attempt, not the conversation. 42 % of people do not pick up unknown numbers (YouGov, phase 1). |
| **Automatic callback dialler** | CloudTalk (up to 10×), Dialpad (1×), Aircall (queue callback) | Reduces the number forgotten, but dials into the void and cannot see whether the customer has meanwhile reached a colleague. |
| **SMS / AI receptionist** | Everyone (Quo Sona, JustCall, CloudTalk) | Captures that the customer called and what they want, but the question stays open. Phase 1 deliberately left these out. |
| **Conversation per contact with an owner** | Aircall, partly Quo | Closest to our model. The difference: closing by action (a call happened, someone clicked), not by outcome (the customer got an answer). |
| **No ownership in the queue** | RingCentral, Zoom | Nobody calls, or two people call. Documented user complaints. |

**How our proposal differs** (wording for the PRD):
1. The unit is **the waiting customer and their question** (a case), not the call. Repeat calls from one number merge into one case.
2. **Done = the customer got an answer:** a real conversation with a person (inbound or outbound, above a length threshold), not a callback attempt or an "answer" by voicemail.
3. The case **closes itself** when the conversation happens, whoever on the team holds it. A colleague sees it is done and does not call again.
4. The case has **one owner** until the customer is served.

## 5. What to verify in the products (trial or demo)

1. **CloudTalk:** does an **unanswered** callback close a missed call? Does Automatic Callback stop when a colleague has meanwhile taken the customer?
2. **Aircall:** what exactly triggers conversation auto-close (every call, or only an answered call with a conversation)? Does a new missed call reopen a closed conversation?
3. **Quo:** does a new call reopen a conversation in the Done state?

The answers to point 1 decide how strongly the PRD can claim that CloudTalk today counts "resolved" by the attempt.

---

## 6. Verified in the CloudTalk demo (20 December 2026)

- **Dashboard (Home):** card "Missed calls 1 (0)". According to the tooltip, the number in brackets is the "Count of successful callback calls from the total count of missed calls". A missed-call row in the dashboard's Call history offers only "Copy call ID", no action. [Fact, demo]
- **The actions are in the Phone app** (phone.cloudtalk.io → Call history): filters All / Missed / Unresolved / Resolved / Assigned to me / Unassigned. The call detail has the sections **State → Resolve**, **Assignment → Assign**, Notes, Tags and the buttons **Call back** and **Send message**. [Fact, demo, screenshot `screens/cloudtalk-missed-call-detail.png`]
- **Analytics** (analytics.cloudtalk.io) has the metrics "Resolved missed calls (inbound)" and "Unresolved missed calls (inbound)", for reporting only. [Fact, demo]
- **Settings → Calls → Callback:** off in the demo. Description: "Redials callers a group missed, through that group, as soon as one of its agents is online. Calls that never reached a group are not called back." Window "By the end of the day", 1 to 10 attempts, the first immediately, the rest at least an hour apart. [Fact, demo]

**What follows** [Inference]: a missed call is handled in three separate places in the product (dashboard = overview without actions, Phone = Resolve/Assign per call, Analytics = counts). A small team that looks at the dashboard will not find the action at all.

**Phone app UX (Jiří's observation)** [Fact, demo + assessment]:
- The Phone app behaves like the recents list on an iPhone: who called, when and to which number. Each call is a separate row. Nothing here tracks whether the caller eventually got an answer. Resolve and Assign are hidden in the detail of each call.
- The layout is designed for a phone: in a desktop browser it is a narrow column in the middle of the screen (about 320 px) and the rest of the screen stays empty. On a phone that is fine. For a consultant who handles missed calls at a computer, working in such a narrow view is painful: she sees only a few rows, has to click through the detail to reach the actions, and has no overview of the whole day.
- [Inference] For our proposal this means the "who is waiting for an answer" view should be a desktop work list (a wide table by person, actions right in the row), not a phone-style list of calls.

**Repeat call from the same number (20 December 2026, 15:31)** [Fact, demo, screenshot `screens/cloudtalk-missed-call-auto-resolved.png`]:
- Jiří called the CloudTalk number again from the same mobile as the missed call of 19 December at 14:55, and this time the call was answered (18 s).
- **The calls stay separate rows.** In Call history (Phone and dashboard) the new answered call is a new row under "Today", the missed call is separate under "Yesterday". Nothing groups them by number or contact.
- **But the answered inbound call resolved the missed call automatically.** The missed call's detail now shows in the State section "By Jiri Semmler, December 20, 2026 3:31:28 PM" and a "Go to call detail" link that leads to the answered call at 15:31. The time matches the start of the answered call; nobody clicked Resolve.
- **The link is one-way only.** The answered call's detail says nothing about the missed call (it has only the recording, notes, tags, agent).
- The assignment (Assign) stays on the missed call and does not carry over to the answered call.
- The dashboard still shows "Missed calls 1 (0)": the number in brackets counts only successful callbacks, so resolution by an inbound call is not visible there.

**What follows** [Inference]: under the hood CloudTalk has the rule "an answered call from the same number resolves an older missed call", but it never turns that into one customer. The user still sees individual calls and finds the connection only in the detail of the old missed call. For our proposal: the automatic closing rule already exists in CloudTalk (a good feasibility argument), but the "waiting customer" unit that would join the calls and show the whole story in one place is missing. At the same time an 18-second call counts as resolution, whatever was discussed in it.

**Still unverified:** whether an unanswered callback marks the call as resolved. Test: in the Phone app press Call back on a missed call, do not pick up, and check the Unresolved filter and the number in brackets on the dashboard.

## 7. Verified in the Aircall trial (20 December 2026)

Test: Jiří called the Canadian Aircall number from his mobile. First 8 short calls with no call flow set (15:39), then once after setting up the "Direct line" flow (ring Jiří, then voicemail) while he was offline (15:45). [Fact, trial, screenshot `screens/aircall-conversation-per-customer.jpg`]

- **Workspace (the agent app) shows one customer as one conversation.** All 9 events from +420 734 417 421 are in one thread: 8× "Missed call, Abandoned within 10s" and 1× "Voicemail, No one available" with the recording. In the list it is one item in the Open state with an unread count.
- **Actions are at conversation level, not call level:** Make a call, Assign conversation, Add to Power Dialer, Close. Filters Unread / Open / Assigned to you / All.
- **The admin Dashboard, by contrast, is call-based and incomplete.** The Dashboard's Conversation center showed only the voicemail as one row with no user and no actions. Dashboard Call History showed 0 calls, because the default filter only includes calls of users in the team. The 8 missed calls were not visible there at all.

**What follows for the PRD** [Inference]:
- Aircall already has the "one customer = one open conversation with an owner and a Close button" model. This is where it differs most from CloudTalk. So our proposal is not new in grouping calls by customer. It has to stand out by **when the customer counts as served**: Aircall shows 8 missed calls and a voicemail, but "done" is still a manual Close (or auto-close after a call), not "the customer got an answer".
- A manager does not see lost customers in the Dashboard: missed calls without an assigned user drop out of the default view. This supports our argument that standard reporting hides the loss.

## 8. "Yes, Aircall does it, but…" · How our proposal differs

The core of the proposal stays: a customer who called is one open case with one owner until they get an answer. Aircall already has grouping by customer and a conversation owner (section 7). So we do not build the differentiation on grouping, but on the three things below. Each lists what it rests on.

| # | Yes, Aircall… | But our proposal… | What it rests on |
|---|---|---|---|
| 1 | …has a conversation per customer with an Open / Closed state. | …closes the case only when the customer **actually spoke with a person**. Aircall closes the conversation by clicking Close, or automatically after a call (optional auto-close), without checking whether the customer got an answer. | Close in the trial [Fact]; auto-close after calls in the Aircall help [Fact]. That auto-close does not check the call's length or content is [Inference], the help does not say. Similarly CloudTalk: an 18-second call from the same number resolved the missed call by itself [Fact, demo]. |
| 2 | …shows the agent all of a customer's missed calls in one thread in Workspace. | …shows **"who is still waiting for an answer and for how long"**, also to the owner or manager. Aircall shows events (8× missed call, voicemail), not the customer's state. In the default view of the manager Dashboard the lost customers are missing entirely. | Workspace: 9 events in one thread, no "waiting since 15:39" state [Fact, trial]. Dashboard Call History: 0 calls with the default filter; Conversation center: only the voicemail, no user and no actions [Fact, trial]. |
| 3 | …is a strong tool for call centres and teams. | …is for **1–2 busy people with no setup**. It works as soon as the number is connected: no call flow, user assignment or team filters. | The new Aircall number had an empty call flow and 0 users. Calls were not visible in the Dashboard at all at that point, and reached Workspace only as missed [Fact, trial]. Onboarding has 7 steps [Fact]. |

**Where to be careful** [Inference]:
- For point 2, do not say Aircall "hides" missed calls in general. The agent sees them well in Workspace; they are hidden only in the manager view. Precise wording: "Aircall shows calls, not who is still waiting for an answer."
- Point 1 needs a definition of a "real conversation" (length threshold, a person and not voicemail, possibly agent confirmation). Otherwise the difference from Aircall's auto-close disappears.
- Point 3 claims our product will need no setup. That is a product promise, not a finding. In the PRD it belongs among the principles, not the evidenced facts.

## 9. Verified in the Quo trial (20 December 2026)

Test: after sign-up Quo assigned a US number +1 (616) 953-3347 by itself (inbox "Customer support") and put Jiří on it straight away. No call flow and no user assignment. Jiří called twice from his mobile and nobody answered. [Fact, trial, screenshot `screens/quo-conversation-per-customer.jpg`]

- **One caller = one thread.** The inbox has one item "+420 734 417 421 · Missed call" with a counter of 2. Inside, both calls are listed: "Missed call, Caller hung up while ringing" (16:03).
- **Thread actions:** Call, **Mark as done**, Mark as read and other commands. On the right is the contact card with Tasks ("Add task") and notes. Filters Open / Unread / Unresponded.
- **Owner:** the thread has no assignee of its own. It belongs to the number's inbox, which is shared (access "Everyone"). I did not see assignment to a specific person in the thread detail.
- **Done = manual Mark as done.** The state comes from a click, not from whether the customer got an answer.

### Summary of the three tested products (PRD level) [Inference from verified facts]

| | CloudTalk | Aircall | Quo |
|---|---|---|---|
| Repeat calls from one number | Separate rows | One conversation | One thread |
| Owner | On each call separately | One per conversation | None, shared inbox |
| "Done" | Resolve, callback, or an answered call from the same number | Close (manual or auto-close) | Mark as done (manual) |
| Setup before the first call | Number and group | Number, call flow, users | Nothing, works immediately |
| Can a manager see who is waiting? | Only counts in Analytics | Not in the Dashboard | Unresponded / Open filter |

**Position of our proposal:** neither grouping by customer (Aircall, Quo) nor simple setup (Quo) is a differentiator on its own. The differentiation stays in point 1 of section 8: the case closes only when the customer **actually spoke with a person**, not after a click. And in point 2: the state "who is waiting for an answer and for how long" comes first. Point 3 (no setup) holds against CloudTalk and Aircall, not against Quo.

## 10. Conclusion

**What we actually tested:** CloudTalk (demo), Aircall (trial) and Quo (trial). We called each product from a mobile, repeatedly and without an answer, and watched what the person who should answer the customer gets to see. The conclusions below about these three rest on first-hand experience. The other competitors (Dialpad, JustCall, RingCentral, Zoom Phone and others) we know only from documentation and public sources, so we treat them as less certain.

**CloudTalk.** Thinks in individual calls. Each missed call is a separate row with its own Resolve and Assign, hidden in a narrow phone-style app. On the dashboard, where the user looks first, nothing can be done with it. Under the hood it has a sensible rule: an answered call from the same number resolves the older missed call by itself. But it never shows the customer as a whole, and it counts even an 18-second call as resolved. Automatic callback exists, off by default.

**Aircall.** Closest to our model. In the agent app one customer is one conversation (in our test 8 missed calls and a voicemail in one thread) with one owner and a Close button. But it requires setup before the first call: call flow and users. Without them the calls did not show in the manager Dashboard at all, and even afterwards the Dashboard's default view did not show them. "Done" is a click on Close, not an answer to the customer.

**Quo.** The simplest start: the number works immediately, with no setup. Repeat calls are in one thread per caller, with Call and Mark as done actions and an Unresponded filter. The thread has no owner, it belongs to a shared inbox. "Done" is a manual Mark as done.

**What this means for our proposal:**
1. Aircall and Quo already group calls by customer. On its own that is not a differentiator, but it is a necessary base and CloudTalk lacks it.
2. **Main differentiator: done means the customer got an answer.** None of the three products closes a case by whether the customer actually spoke with a person. They all rely on a click, a callback or any answered call.
3. **Second differentiator: "who is waiting and for how long" comes first.** All three show events (missed calls), not the customer's state. The manager views of CloudTalk and Aircall hide lost customers or show them only as numbers.
4. **No setup** is an advantage over CloudTalk and Aircall, not over Quo. In the PRD it belongs among the principles, not among the main differentiators.

## 11. Alignment with PRD 0.16

Checked against [PRD 0.16](../PRD/PRD.md) ("No missed call slips through"). The PRD text is unchanged; the points below are for its next revision.

**What the analysis supports** [Inference from verified facts]:
- **The problem.** All three tested products show events (missed calls), not the state of the customer. That is the PRD's "call log vs reality" in practice: CloudTalk's dashboard shows "1 (0)" with no action, Aircall's manager Dashboard showed 0 calls.
- **Repeat calls join one waiting customer** (solution item 1). CloudTalk keeps separate rows, so for a CloudTalk add-on this is real new value, and Aircall and Quo show that users understand the model.
- **A call solved on the spot closes automatically** (item 2). CloudTalk already does this under the hood: an answered call from the same number resolved the older missed call. This supports feasibility.
- **Done means answered** (item 4). No tested product does this. It is the main differentiator and should stay at the centre of the PRD.
- **One owner until the customer gets an answer.** CloudTalk assigns per call, Quo has no owner, only Aircall has one owner per conversation. The PRD's choice is consistent with the best of the market.

**What needs correcting in the PRD:**
1. **"A callback attempt marks a missed call as resolved even when nobody picks up, as CloudTalk's Automatic Callback does."** This is not verified. The documentation says only "Calling back resolves the call" and does not say whether the callback has to be answered. What we did verify is weaker but still useful: an 18-second answered call from the same number resolved the missed call automatically. Suggested wording: "CloudTalk counts a missed call as resolved after any callback or any answered call from the same number, however short. Whether the customer got an answer does not matter." Or verify the unanswered callback first (test in section 6).
2. **"Three missed calls from one buyer appear as three rows."** True for CloudTalk, not for Aircall or Quo, which group calls per contact. The PRD should keep this claim scoped to CloudTalk and the plain call log, so it does not read as a claim about the whole market.

**Positioning:** grouping by customer and a single owner are not new on the market (Aircall has both). If the PRD positions the product against competitors, the differentiators are "done = the customer got an answer" and "who is waiting and for how long". "No setup" is a principle, not a differentiator (Quo has it too).

**Tension with the no-gos:** the PRD lists team lead monitoring as a no-go, while differentiator 2 in section 8 talks about the owner or manager seeing who is waiting. There is no conflict if the overview (item 3) is the operator's own work list for the day. The PRD should say so explicitly, so the differentiator is not read as a monitoring feature.

**README:** the "What competitors do" table says it is based on public documentation only, and its CloudTalk row ("No built-in missed-call follow-up") is wrong: CloudTalk has Automatic Callback and Resolve/Assign in the Phone app. CHANGELOG entry 21 already flags this. The table should point to this analysis.
