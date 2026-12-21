# 0014 · The API says which case actions are allowed, and any operator may act

Status: accepted · Date: 2026-12-21

## Context

The case box and the work list show buttons for Take, Hand over, Close, Add note, Log a promise and Reopen. Which ones make sense depends on the case: whether it is open, whether it has an owner, whether it is the customer's last closed case. If the screens worked that out, the case rules would live in two places, which [ADR 0004](0004-api-first-openapi-from-zod.md) rules out. The PRD has no roles, so it must also be clear who may act on a colleague's case.

## Decision

- Every case the API returns carries `allowedActions` (`take`, `handOver`, `close`, `addNote`, `logPromise`, `reopen`), computed by one helper, `computeAllowedActions` in `apps/web/src/server/queries/case-detail.ts`. When the customer has no open case, the customer response carries `canLogPromise` and `canReopen`. Screens show a button exactly when its flag is true. The one thing the UI works out itself is greying the current owner and the signed-in operator in the handover picker.
- **Any signed-in operator may act on any case**, not only its owner: close, hand over, add a note and log a promise. Take is possible only when nobody owns the case.
- **A promise logged on an open case nobody owns makes that operator the owner**, with a `taken` event before the `promise` event. The operator who promised something owes the answer, so the customer stays on their list (PRD user story 3).

## Alternatives considered

- **Screens compute what is allowed.** Less data in the response, but the rules drift between the API and the UI.
- **Only the owner may close or hand over.** Closer to a helpdesk, but the demo journey has the colleague close the case, and a small team covers for each other.
- **A promise on an unowned case leaves it unowned.** The customer would drop back to "Nobody owns" although someone just promised to answer.

## Consequences

- A new action or a changed rule is an API change; the screens follow without edits.
- The API still checks every action itself, so a stale button gives a `409` and a refresh, not a wrong change.
- There is no protection against a colleague closing your case. The timeline shows who did it, and reopen undoes it.
