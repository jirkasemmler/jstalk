# JSTalk · From a missed call to an answered customer question

*Work in progress. The full one-page spec (problem, slice, what we left out, metrics, AI use, time spent) will be added here. See [PRD](product/PRD/PRD.md) and [CHANGELOG](product/CHANGELOG.md).*

## What competitors do

Based on vendors' public documentation and the hands-on [competitor analysis](product/research/competitors-missed-calls.md).

| Product                      | How it handles missed calls                                                                                                                                                                                                                                                |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CloudTalk** (baseline) | Automatic Callback redials missed callers (1 to 10 attempts), and missed calls can be resolved or assigned in the Phone app. A missed call counts as resolved after a callback or any answered call from the same number, however short. It does not track whether the customer actually got an answer. [Callback](https://www.cloudtalk.io/callback/) · [Competitor analysis](product/research/competitors-missed-calls.md) |
| **Aircall**                  | Callback requests, both from the queue and after an agent declines a call, plus AI Assist summaries. [Callback feature](https://aircall.com/features/callback)                                                                                                             |
| **Dialpad**                  | In-queue callback: the caller asks to be called back instead of waiting, and keeps their place in the queue. Voicemail transcription. [Help Center](https://help.dialpad.com/hc/en-us/articles/54929003760795-In-Queue-Callback)                                           |
| **Quo (formerly OpenPhone)** | Automatic SMS replies to missed calls and voicemails, plus Sona, an AI receptionist. [Missed call service](https://www.quo.com/features/missed-call-service)                                                                                                               |

**The gap:** all of them react to the missed call itself, with a callback, an SMS or AI. None of them tracks whether the customer actually got an answer to the question they called about.
