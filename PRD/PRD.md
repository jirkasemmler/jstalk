# PRD · No missed call slips through

Draft 0.17 · 20 December 2026 · [Shape Up pitch](https://basecamp.com/shapeup/1.5-chapter-06)

## 1. Problem

- **User** — A small online store selling made-to-order furniture, where one or two busy people handle the phone for both sales and support.
- **Situation** — A customer calls while everyone is on another call. They try again, reach a colleague for a few seconds, or get a callback they don't pick up. The call log shows these calls as answered or resolved, yet nobody has taken ownership of the customer's question.
- **Impact** — The question slips. A missed call is often new business, a buyer asking something before ordering, so the store can lose the order without noticing. [Meble Furnio case study](https://www.cloudtalk.io/customer-stories/meble-furnio/)
- **Value** — Every caller who is owed an answer has an owner until they get it. That protects the customer experience and the new business hidden in missed calls. Illustrative examples of companies known for both good customer service and business success: Rohlík, Alza and Prusa Research.
- **Key assumption (untested)** — A caller whose question stays unanswered does not order, or orders only part of the set. We do not claim a measured sales increase. The metrics in chapter 7 are how we would test it.

### Why the call log is not enough

Phone systems track calls, not customers. A few-second connection counts as answered. CloudTalk counts a missed call as resolved after a callback or any answered call from the same number, however short, whether or not the customer got an answer. In CloudTalk and a plain call log, three missed calls from one buyer appear as three rows; some competitors, such as Aircall and Quo, group calls per contact. [Competitor analysis](../research/competitors-missed-calls.md) None of this tells the team whether the customer still waits for an answer.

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

A thin layer on top of the call log that answers one question: **who called us and is still waiting for an answer?**

1. **Never lose a missed call.** Every missed call, even without a message, puts the caller on the waiting list automatically. Repeat calls from the same number join the same waiting customer instead of creating new rows.
2. **Every call is a case, and ownership follows the open ones.** Every call creates a case, so each customer has a full history, including a 15-second call that carries useful information. A call solved on the spot is closed automatically. A missed call, or an answered call where the operator promises a follow-up, stays open with one owner, who is responsible until the customer gets an answer or the owner hands it over.
3. **Call log vs. reality.** The operator's own work list shows what the call log says next to who is really still waiting, how long they have waited and who owns them. It is a working view for operators, not a team lead's monitoring screen.
4. **Done means answered.** The owner marks the customer as answered when they actually got their answer. A callback attempt or a short connection does not count.
5. **Context and history.** Each customer’s cases keep their calls, notes and promises together, open and closed, so a colleague or the next shift can continue.
6. **Operator accounts.** Simple sign-in for each operator, so ownership and handover show who did what.

**Demo requirement.** A mock control center lets the presenter or an evaluator simulate calls, including missed calls, short connections and failed callbacks, and see the difference between the call log and who is really waiting.

## 4. Rabbit holes

*Risky areas inside the scope that could swallow the time budget. We name them up front and decide how to keep each one small.*

- **Premature closure.** Reaching the customer is not the same as answering them. Marking a customer as answered is the owner's judgement and can be reversed.
- **Mixing up customer needs.** One number can bring more than one question. Keep this simple in the prototype and leave the details to the specification.
- **Assignment and scheduling.** Deciding who takes which call opens many questions (shifts, load, skills). Operators take ownership themselves.
- **Authentication scope.** Keep sign-in minimal, using the framework's built-in features, so it does not eat the appetite.
- **Over-specification.** Statuses, deadlines, matching rules and metric formulas belong to the specification, not to this pitch.

## 5. No-gos · Out of scope for this prototype

*Things we deliberately leave out of this prototype, so the scope stays small and finishable.*

- **A general ticketing or helpdesk tool.** Every call is recorded for history, but the workspace focuses on callers who are still owed an answer. No helpdesk features such as queues, SLAs, macros or customer portals.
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
