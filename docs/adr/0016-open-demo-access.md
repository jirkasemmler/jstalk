# 0016 · The hosted demo is open: sign-up and known demo accounts

Status: accepted · Date: 2026-12-21

## Context

The build task asks for sign-up without e-mail verification, and for two seeded operators with known passwords listed in the README, so evaluators can try the handover. The same images run locally and on the hosted VM, and the seed loads into any empty database, also in production.

## Decision

The hosted demo keeps both: anyone who reaches the URL can create an operator account, and the seeded accounts work there with the documented passwords. There are no roles, so every account can act on every case ([ADR 0014](0014-api-decides-allowed-actions.md)). The control center and its API key are open in the same way ([ADR 0005](0005-control-center-separate-app.md)).

## Alternatives considered

- **Invite-only or a shared gate in front of the demo.** Safer, but evaluators would need credentials from us first.
- **No seeded accounts in production.** Evaluators would have to create two accounts before they can see a handover.

## Consequences

- The demo must hold only simulated data. Never point a real call feed at it.
- Anyone can change or close the demo's cases. Deleting the data volume restores the seed.
- A real deployment needs closed sign-up, its own accounts and no seed. That is a new decision, not a setting.
