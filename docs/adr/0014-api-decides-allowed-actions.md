# 0014 · The API says which case actions are allowed, and any operator may act

Status: accepted · Date: 2026-12-21 · Call back added 2026-12-25

## Context

The case box and the work list show buttons for Take, Hand over, Close, Add note, Log a promise and Reopen. Which ones make sense depends on the case: whether it is open, whether it has an owner, whether it is the customer's last closed case. If the screens worked that out, the case rules would live in two places, which [ADR 0004](0004-api-first-openapi-from-zod.md) rules out. The PRD has no roles, so it must also be clear who may act on a colleague's case.

## Decision

- Every case the API returns carries `allowedActions` (`take`, `handOver`, `close`, `addNote`, `logPromise`, `reopen`, `callBack`), computed by one helper, `computeAllowedActions` in `apps/web/src/server/queries/case-detail.ts`. The customer response also carries `canLogPromise` and `canReopen`, for the state with no open case. Screens show a button exactly when its flag is true. The one thing the UI works out itself is greying the current owner and the signed-in operator in the handover picker.
- **Any signed-in operator may act on any open case**, not only its owner: close, add a note, log a promise and call back. Take needs a case nobody owns. Hand over needs a case that has an owner, and the target can be neither that owner nor the operator doing it.
- **A promise logged on an open case nobody owns makes that operator the owner**, with a `taken` event before the `promise` event. The operator who promised something owes the answer, so the customer stays on their list (PRD user story 3).
- **A call back takes an unowned case the same way** ([spec 4.3](../specs/4.3-call-back.md)), with a `taken` event before the call. Otherwise the customer stays under "Nobody owns" and two colleagues may call them. A call back never opens or closes a case.

## Alternatives considered

- **Screens compute what is allowed.** Less data in the response, but the rules drift between the API and the UI.
- **Only the owner may close or hand over.** Closer to a helpdesk, but in a team of one or two people a colleague must be able to finish a case when its owner is away.
- **A promise on an unowned case leaves it unowned.** The customer would drop back to "Nobody owns" although someone just promised to answer.

## Consequences

- A changed rule is an API change only; the screens follow. A new action also needs its button and handler in the UI.
- The API still checks every action itself, so a stale button gives a `409` and a refresh, not a wrong change.
- Nobody can take over a colleague's case directly: the owner or a third operator has to hand it over.
- There is no protection against a colleague closing your case. The timeline shows who did it. Reopen restores the owner and the waiting time, but only for the customer's last closed case while no other case is open.
