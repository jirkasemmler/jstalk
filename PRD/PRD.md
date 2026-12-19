# PRD · From an inbound call to a resolved customer question

Draft 0.12 · 19 December 2026 · [Shape Up pitch](https://basecamp.com/shapeup/1.5-chapter-06)

## 1. Problem

- **User** — A small sales and support team at an online store selling made-to-order furniture.
- **Situation** — A customer calls again after a missed call. Even after speaking to the team, they may still be waiting for information they need to place an order.
- **Impact** — Across several calls, the team can lose track of a promise to follow up. The store risks losing the order. [Meble Furnio case study](https://www.cloudtalk.io/customer-stories/meble-furnio/)

## 2. Appetite

The entire assignment has a time budget of about four hours. The priority is to demonstrate one complete journey from the first call to the customer getting an answer.

## 3. Solution

### Six core use cases

1. **Capture inbound calls.** The first call about a new need automatically opens a case, whether answered or missed. If nobody answers, the case appears in the owner’s pipeline for human follow-up, even when the caller leaves no message. Repeat calls about the same need belong to the existing case.
2. **Maintain ownership.** Every open case has one owner, a next action and a deadline. The case appears in the owner’s personal pipeline.
3. **Track the case lifecycle.** Team members can see where a case stands, from trying to reach the customer through waiting for information to resolving the question.
4. **Link cases and review history.** Each case stores the caller’s contact details and a timeline of calls, contact attempts, outcomes, information received and status changes. Staff use the phone number as the primary way to find open and closed cases. They can explicitly link related cases and open the other case’s history from either side. Each case keeps its own owner, status and timeline.
5. **Act on a case.** Team members can add information, change the status, set the next action and deadline, transfer ownership or close the case.
6. **Preserve call context.** The system automatically transcribes conversations and links each transcript to its call. From the case history, team members can open a specific transcript to verify the customer’s original question, agreed actions and promised deadlines.

**Demo requirement.** The prototype must include a mock control center that lets the presenter or an assignment evaluator simulate realistic cases and see how the team keeps track of follow-up from a missed call through resolution.

## 4. Rabbit holes

- **Premature closure.** A conversation can create a new commitment. Reaching the customer alone does not close the case.
- **Mixing up customer needs.** A matching phone number helps staff find prior cases. Different requests from the same number stay separate, each with its own call history and transcripts.

## 5. No-gos · Out of scope for this prototype

- **Customer accounts and self-service.** The case workspace is for staff only. The system creates no customer accounts or profiles from case data. Customer logins and a customer-facing support portal are out of scope.
- **Telephony infrastructure.** The demo runs without a VoIP server, live phone numbers or a telephony provider.
- **Supplier integrations.** The presenter enters supplier information manually.
- **AI answering and automated call handling.** Voice agents, virtual receptionists and interactive phone menus.
- **Automated follow-up.** Automatic callbacks, scheduled redial attempts and automated replies to customers.
- **Workflow automation.** Bots or rules that decide the next action, advance a case or close it on the team’s behalf.
- **Other communication channels.** Chat, social media, email and SMS.

The system captures missed calls automatically and transcribes conversations when they occur. Team members speak to customers and decide how to proceed.
