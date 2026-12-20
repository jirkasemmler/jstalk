# 0002 · A case means a waiting customer, one open case per customer

Status: accepted · Date: 2026-12-20

## Context

A call log counts calls. Three missed calls from one buyer are three rows, and a few seconds of an answered call marks a missed call as resolved. The question operators need answered is about customers: who is still owed an answer, and who owns that.

## Decision

- A **case** stands for a customer who is waiting for an answer. A customer has at most one open case.
- A missed call or voicemail opens a case, or joins the customer's open case.
- An answered call never opens and never closes a case. It only lands on the timeline.
- Logging a promise opens a case if none is open, owned by the operator who logged it.
- Closing is always a manual operator action. A closed case can be reopened with its original owner and waiting time.
- **Waiting since** is the time the case opened.
- Customers are matched by phone number with simple normalisation: strip spaces and separators, keep the leading `+`.

## Alternatives considered

- **One ticket per call.** It repeats the call log's problem: three rows for one buyer.
- **Close a case automatically on an answered call.** It repeats the call log's false "resolved"; reaching the customer is not answering them.
- **Several open cases per customer, one per question.** More precise, but it needs triage rules and UI the prototype can't afford. One number with two questions shares one case.

## Consequences

- The work list counts customers, and the "call log vs. reality" strip can show the difference.
- The case core (open, join or leave a case) is the one piece of logic worth unit tests.
- Two different questions from one customer share one case and one owner.
