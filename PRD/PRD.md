# PRD · From an inbound call to a resolved customer question

Draft 0.6 · 19 December 2026 · [Shape Up pitch](https://basecamp.com/shapeup/1.5-chapter-06)

## 1. Problem

- **User** — A small sales and support team at an online store selling made-to-order furniture.
- **Situation** — A customer calls again after a missed call. Even after speaking to the team, they may still be waiting for information they need to place an order.
- **Impact** — Across several calls, the team can lose track of a promise to follow up. The store risks losing the order. [Meble Furnio case study](https://www.cloudtalk.io/customer-stories/meble-furnio/)

## 2. Appetite

The entire assignment has a time budget of about four hours. The priority is to demonstrate one complete journey from the first call to the customer getting an answer.

## 3. Solution · Six core use cases

1. **Capture inbound calls.** Every inbound call, answered or missed, opens a case for a new customer need or becomes part of an existing case for the same need.
2. **Maintain ownership.** Every open case has one owner, a next action and a deadline. The case appears in the owner’s personal pipeline.
3. **Track the case lifecycle.** Team members can see where a case stands, from trying to reach the customer through waiting for information to resolving the question.
4. **Review case events.** A chronological history shows repeat calls, unsuccessful contact attempts, conversation outcomes, information received and changes in case status.
5. **Act on a case.** Team members can add information, change the status, set the next action and deadline, transfer ownership or close the case.
6. **Preserve call context.** The system automatically transcribes conversations and links each transcript to its call. From the case history, team members can open a specific transcript to verify the customer’s original question, agreed actions and promised deadlines.

## 4. Rabbit holes

- **Premature closure.** A conversation can create a new commitment. Reaching the customer alone does not close the case.
- **Mixing up customer needs.** One customer may have several unrelated questions. Each transcript must remain linked to the correct call and case.

## 5. No-gos

- **Other channels.** The first version covers phone calls only. Chat, social media, email and SMS are outside its scope.
- **Detailed operating rules.** The next analysis phase will define how to assign cases, handle handoffs and match repeat calls to existing cases.
