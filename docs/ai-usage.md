# AI usage of the build

The app was built on 20 and 21 December 2026 in one Claude Code session: an orchestrator and 48 sub-agents, following section 13 of the [build task](../product/build/build-task.md). Jiri approved the specs and the design before any code, and step 2 before integration.

The session used about **405 million tokens**. Of these, 96.5% is cached context that was read again, which is billed at a much lower rate than new tokens. New tokens come to about 14.2 million: 12.6 million input and 1.6 million output.

## By role

| Role | Model | Model calls | New input | Cached input re-read | Output | Total |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Orchestrator | Opus 5.5 | 339 | 1.18M | 124.0M | 0.19M | 125.4M |
| Designer | Sonnet 5.5 | 255 | 2.75M | 98.9M | 0.28M | 102.0M |
| Implementers | Sonnet 5.5 | 457 | 2.34M | 71.8M | 0.48M | 74.6M |
| Reviewers | Opus 5.5 | 427 | 4.74M | 61.8M | 0.38M | 66.9M |
| Leads | Opus 5.5 | 138 | 0.39M | 18.3M | 0.06M | 18.7M |
| Spec writers | Opus 5.5 | 91 | 1.19M | 15.9M | 0.22M | 17.3M |
| **Total** | | **1,707** | **12.59M** | **390.7M** | **1.60M** | **404.9M** |

The session started on Sonnet 5.5 for a small setup task and switched to Opus 5.5 for the build, so a few of the orchestrator's calls ran on Sonnet.

## By model

| Model | New input | Cached input re-read | Output | Total |
| --- | ---: | ---: | ---: | ---: |
| Opus 5.5 | 7.38M | 219.7M | 0.84M | 227.9M |
| Sonnet 5.5 | 5.21M | 171.0M | 0.76M | 177.0M |

## How it was measured

- The numbers come from the session's local transcripts, which record the usage of every model call. Each call is counted once.
- They cover the session from its start until 21 December 2026, 11:27, after the final audit. Work after that is not included.
- Earlier sessions, such as the product research and the PRD, are not included.
- They are token counts, not a cost. Cached, new and output tokens have different prices.

## What we would do differently

The orchestrator and the designer account for 56% of the total. Each ran as one long conversation, and every call reads the whole conversation again.

- Use a fresh agent for each design task instead of one designer for all of them.
- Let the orchestrator skip notifications that only repeat an earlier report.
