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

## Run it locally

Needs Node 22 or newer (`.nvmrc` says 24). No `.env` file is needed; `.env.example` lists the variables and their development defaults.

```bash
npm install
npm run dev
```

This applies the migrations, loads the demo data when the database is empty, and starts the operator app on <http://localhost:3000> and the control center on <http://localhost:5173>. The API documentation is at <http://localhost:3000/api/docs>.

**Demo operators** (created by the seed):

| Name           | Email              | Password          |
| -------------- | ------------------ | ----------------- |
| Eva Nováková   | `eva@jstalk.test`   | `eva-demo-2026`   |
| Tomáš Svoboda  | `tomas@jstalk.test` | `tomas-demo-2026` |

The seed is relative to the time of the first start and never runs again on a non-empty database, so waits keep growing and "today" empties out on an old database. For fresh demo data, delete `apps/web/data/` and start again.

To build the UI without the backend, run `npm run mock` (Prism, port 4010) and start the web app with `API_MOCK_URL=http://localhost:4010`. Sign-in stays real; `/api/v1` is answered from the examples in `openapi.json`.
