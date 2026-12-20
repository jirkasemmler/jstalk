# PRD · No missed call slips through

Draft 0.18 · 20 December 2026 · [Shape Up pitch](https://basecamp.com/shapeup/1.5-chapter-06)

## 1. Problem

- **User** — A small online store selling made-to-order furniture, where one or two busy people handle the phone for both sales and support.
- **Situation** — A customer calls while everyone is on another call. They try again, reach a colleague for a few seconds, or get a callback they don't pick up. The call log shows these calls as answered or resolved, yet nobody has taken ownership of the customer's question.
- **Impact** — The question slips. A missed call is often new business, a buyer asking something before ordering, so the store can lose the order without noticing. [Meble Furnio case study](https://www.cloudtalk.io/customer-stories/meble-furnio/)
- **Value** — Every caller who is owed an answer has an owner until they get it. That protects the customer experience and the new business hidden in missed calls.
- **Why we don't model a business increase** — We don't focus on estimating how much more business this brings. Without real data from the store, any number would be invented, a wild guess. Instead we rely on how the market sees companies known for excellent customer service, such as Rohlík, Alza and Prusa Research: they are also seen as commercially successful. Good follow-through on customer questions is the part we can build and show.
- **Key assumption (untested)** — A caller whose question stays unanswered does not order, or orders only part of the set. We do not claim a measured sales increase. The metrics in chapter 7 are how we would test it.

### Why the call log is not enough

Phone systems track calls, not customers. A few-second connection counts as answered. In our CloudTalk test, an 18-second answered call from the same number marked an earlier missed call as resolved, whether or not the customer got an answer. Whether an unanswered callback does the same is not verified. In CloudTalk and a plain call log, three missed calls from one buyer appear as three rows; some competitors, such as Aircall and Quo, group calls per contact. [Competitor analysis](../research/competitors-missed-calls.md) None of this tells the team whether the customer still waits for an answer.

### Persona

**Support operator.** One of a few people on the shared line who handles pre-sale questions and existing orders, calls customers back and checks details with suppliers. The team lead is out of scope for this assignment. Customers and suppliers never use the workspace.

### User stories

As a support operator:

1. **Missed call.** After a missed call, I want the caller to appear as waiting until someone takes ownership, so the call doesn't slip while we are busy.
2. **Repeat call.** When the same customer calls again, I want to see them as one waiting customer with their earlier calls, so I don't start from zero.
3. **Answered call with a promise.** After a call where I promised to come back with an answer, I want the customer to stay on my list, so the promise isn't forgotten after I hang up.
4. **Shift handover.** When I start my shift, I want to see who is still waiting, who owns them and what was promised, so I can carry on smoothly.
5. **My work list.** I want my own list of who is waiting for an answer and for how long, compared with what the call log says, so I know what to do next.

## 2. Appetite

The entire assignment has a time budget of about four hours. The priority is one complete journey: a missed call, ownership, follow-up, and the customer getting an answer.

This is a prototype for one small store: a few operators, about 50 inbound calls a day and a few dozen customers waiting at any moment. No performance work is needed.

## 3. Solution

A standalone tool on top of the call log that answers one question: **who called us and is still waiting for an answer?**

1. **Standalone, on top of the call log.** The prototype is a separate tool fed by a simulated call log. It is not built into the CloudTalk platform.
2. **The customer timeline.** Every call lands on the customer’s timeline, answered, missed or voicemail, including calls solved on the first touch. The timeline is the main view of a customer and gives a colleague or the next shift the full context.
3. **A case means a waiting customer.** A case opens only when the customer is owed something: after a missed call, or when an operator promises a follow-up. A call solved on the first touch opens nothing. A customer has at most one open case, and repeat calls join it instead of creating new rows.
4. **One owner.** Each open case has one owner, who stays responsible until it is closed or handed over. Operators take ownership themselves.
5. **A conversation does not close a case.** Reaching the customer is not enough, for example “call me in 15 minutes, I’m in a meeting”. Closing is the operator’s action, confirming that the customer got an answer, ideally with a short outcome. The timeline and how long the customer has waited back that decision.
6. **Call log vs. reality.** The operator’s own work list shows what the call log says next to who is really still waiting, how long they have waited and who owns them. It is a working view for operators, not a team lead’s monitoring screen.
7. **Operator accounts.** Each operator has a standalone account provided by the framework’s built-in authentication, so ownership and handover show who did what.

**Demo requirement.** A mock control center lets the presenter or an evaluator simulate calls, including missed calls, short connections and failed callbacks, and see the difference between the call log and who is really waiting.

## 4. Rabbit holes

*Risky areas inside the scope that could swallow the time budget. We name them up front and decide how to keep each one small.*

- **Premature closure.** Reaching the customer is not the same as answering them. Closing is the owner's judgement and can be reversed.
- **Mixing up customer needs.** One number can bring more than one question. With one open case per customer, they share that case. Leave the details to the specification.
- **Assignment and scheduling.** Deciding who takes which call opens many questions (shifts, load, skills). Operators take ownership themselves.
- **Authentication scope.** Use the framework’s built-in accounts as they come, so sign-in does not eat the appetite.
- **Over-specification.** Statuses, deadlines, matching rules and metric formulas belong to the specification, not to this pitch.

## 5. No-gos · Out of scope for this prototype

*Things we deliberately leave out of this prototype, so the scope stays small and finishable.*

- **A general ticketing or helpdesk tool.** Every call lands on the timeline, but cases open only when a customer is waiting. No helpdesk features such as queues, SLAs, macros or customer portals.
- **Building inside the CloudTalk platform.** A promising idea for the future, but not part of this assignment. The prototype stays a standalone tool with its own accounts.
- **Customer accounts and self-service.** The workspace is for staff only.
- **Telephony infrastructure.** No VoIP server, live phone numbers or telephony provider.
- **AI answering and automated call handling.** No voice agents, virtual receptionists or phone menus.
- **Automated follow-up.** No automatic callbacks, redial attempts or automated replies to customers.
- **Workflow automation.** No rules that decide or close follow-up on the team's behalf.
- **Other channels.** Chat, social media, email and SMS.
- **Integrations.** No CRM, helpdesk, e-shop or supplier integrations.
- **Team lead monitoring.** No dashboards for load or performance per operator.

## 6. Version 2

Planned for the next iteration, not a no-go.

- **Automatic speech-to-text.** Conversations are transcribed automatically, so the context of each call is preserved without typing.
- **AI summary of the transcript.** Each transcript gets a short AI summary of what the customer asked and what was promised, so the owner or the next shift can catch up without reading the whole conversation.

## 7. Metrics

The direction, with exact definitions left to the specification:

- **Main** · How quickly a waiting customer gets a real answer, not just a callback attempt.
- **Supporting** · How many customers are still waiting at the end of the day, and for how long.
- **Business result (README only)** · Orders from customers whose missed call was followed up, as a later test of the key assumption.
