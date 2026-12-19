# PRD · From an inbound call to a resolved customer question

Draft 0.8 · 19 December 2026 · [Shape Up pitch](https://basecamp.com/shapeup/1.5-chapter-06)

## 1. Problem

- **User** — A small sales and support team at an online store selling made-to-order furniture.
- **Situation** — A customer calls again after a missed call. Even after speaking to the team, they may still be waiting for information they need to place an order.
- **Impact** — Across several calls, the team can lose track of a promise to follow up. The store risks losing the order. [Meble Furnio case study](https://www.cloudtalk.io/customer-stories/meble-furnio/)

## 2. Appetite

The entire assignment has a time budget of about four hours. The priority is to demonstrate one complete journey from the first call to the customer getting an answer.

## 3. Solution

### Demo entry point · Run a simulation

The presenter starts a simulation from the app using a sample dataset of call events. Each event goes through the app’s normal call handling logic. The presenter sees the case appear in the owner’s pipeline and works on it as the scenario unfolds.

**Example dataset**

| Simulated input | Expected result |
| --- | --- |
| A new customer calls and nobody answers. | A case opens in the owner’s pipeline. |
| The customer calls again about the same purchase. The team misses the call. | The same case now shows both attempts. |
| A connected call includes sample audio of the customer asking whether the chairs fit under a table. | The app transcribes the audio and links the transcript to that call in the case history. |

The presenter records the next action, enters the supplier’s answer manually and closes the case once the customer has received the answer.

### Six core use cases

1. **Capture inbound calls.** The first call about a new need automatically opens a case, whether answered or missed. If nobody answers, the case appears in the owner’s pipeline for human follow-up, even when the caller leaves no message. Repeat calls about the same need belong to the existing case.
2. **Maintain ownership.** Every open case has one owner, a next action and a deadline. The case appears in the owner’s personal pipeline.
3. **Track the case lifecycle.** Team members can see where a case stands, from trying to reach the customer through waiting for information to resolving the question.
4. **Review case events.** A chronological history shows repeat calls, unsuccessful contact attempts, conversation outcomes, information received and changes in case status.
5. **Act on a case.** Team members can add information, change the status, set the next action and deadline, transfer ownership or close the case.
6. **Preserve call context.** The system automatically transcribes conversations and links each transcript to its call. From the case history, team members can open a specific transcript to verify the customer’s original question, agreed actions and promised deadlines.

## 4. Rabbit holes

- **Premature closure.** A conversation can create a new commitment. Reaching the customer alone does not close the case.
- **Mixing up customer needs.** One customer may have several unrelated questions. Each transcript must remain linked to the correct call and case.

## 5. No-gos · Out of scope for this prototype

- **Live telephony and supplier integrations.** The demo uses simulated call events, sample audio and manually entered supplier information.
- **AI answering and automated call handling.** Voice agents, virtual receptionists and interactive phone menus.
- **Automated follow-up.** Automatic callbacks, scheduled redial attempts and automated replies to customers.
- **Workflow automation.** Bots or rules that decide the next action, advance a case or close it on the team’s behalf.
- **Other communication channels.** Chat, social media, email and SMS.

The system captures missed calls automatically and transcribes conversations when they occur. Team members speak to customers and decide how to proceed.
