# 0017 · Unit tests also cover design components, the contract and configuration

Status: accepted · Date: 2026-12-21 · Amends [0007](0007-integration-and-e2e-tests.md)

## Context

[ADR 0007](0007-integration-and-e2e-tests.md) limits unit tests to the case core and phone normalisation. During the build, three kinds of code turned out to have rules that integration and end-to-end tests reach badly or too late: the design system, which had no app around it when it was built; the contract package, which both apps trust; and small configuration and session helpers that only matter in environments the tests don't run in.

## Decision

The focus of ADR 0007 stays: case rules are proven by integration tests, journeys by end-to-end tests. Unit tests are also used for:

- **`packages/ui`**: component rules such as the wait levels, which buttons the flags show, dialog limits and token contrast.
- **`packages/contract`**: schema limits, examples and the generated OpenAPI document.
- **Configuration and session helpers**: the control center's config order, the page proxy with the production cookie name, and the handling of `401` answers.
- **The allowed-actions helper**, whose flags every screen relies on.
- **Branches a request can't force**, such as a write conflict in the case core.

## Alternatives considered

- **Keep strictly to ADR 0007.** These rules would be covered only by slow browser tests, or not at all.
- **Unit tests everywhere.** Repeats what the integration tests already prove.

## Consequences

- More unit tests than ADR 0007 suggests, mostly in `packages/ui`. They run in seconds.
- A case rule tested only by a unit test is still a gap: it needs an integration test.
