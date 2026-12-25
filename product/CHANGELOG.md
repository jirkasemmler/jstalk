# CloudTalk · Průběh práce na zadání

Záznamy řadíme od začátku projektu. Při každém významném kroku doplníme datum, co jsme udělali, proč jsme se tak rozhodli a jaký výstup vznikl. Pokud se rozhodnutí změní, zachytíme změnu v dalším záznamu.

## 1. Výzkumný prompt · 19. 12. 2026

Zadání jsme zúžili na první výzkumnou otázku. Ve kterém odvětví a v jaké konkrétní situaci může malý tým přijít o zakázku kvůli zmeškanému hovoru?

Do promptu jsme zahrnuli porovnání odvětví i hledání méně zřejmých příčin ztráty. Z metodiky Opportunity Solution Tree jsme použili obchodní výsledek a potřeby uživatelů. Cílem této fáze bylo vybrat problém pro prototyp. Výstupem byl výzkumný prompt v souboru `product-research-prompt.md`.

## 2. Analýzy čtyř agentů · 19. 12. 2026

Ve [výzkumných podkladech](research/) se sešly čtyři pohledy na stejnou otázku.

- **Claude** sledoval, zda se kupující po několika pokusech skutečně spojil s člověkem.
- **Codex** zkoumal, zda kupující dostal odpověď potřebnou k nákupu i v případě, že se dovolal.
- **Grok** porovnal odvětví a popsal, jak se na společné lince mísí předprodejní dotazy s podporou stávajících zákazníků.
- **Vibe** se zaměřil na rychlost reakce, odpovědnost za další krok a ověření výsledku zpětného volání.

## 3. Společná metaanalýza a výběr problému · 19. 12. 2026

S Codexem jsme porovnali závěry agentů a jejich zdroje. Claude i Codex čerpali ze stejné [případové studie Meble Furnio](https://www.cloudtalk.io/customer-stories/meble-furnio/), takže jsme ji započítali jako jediný zdroj. Grok upřednostnil B2B prodej. Pro náš prototyp rozhodla konkrétní zkušenost malého týmu a možnost ukázat obchodní riziko na jednom dotazu.

Vybrali jsme **předprodejní poradenství v malém e-shopu s nábytkem na míru**. I po zpětném zavolání může zákazník dál čekat na informaci, která rozhodne o nákupu. Tým potřebuje vědět, co ještě zbývá vyřídit, kdo za to odpovídá a do kdy. Výběr jsme založili na potřebě zákazníka a týmu. Rozsah funkcí CloudTalku jsme jako kritérium vyřadili.

## 4. Definice PRD · od 19. 12. 2026 · rozpracováno

Pro vedení produktového rozhovoru jsme vybrali [hack-prd](https://github.com/jirkasemmler/prd-vibe-kit/blob/main/.claude/commands/hack-prd.md). Pro vymezení rozsahu v rámci přibližně čtyř hodin na celé zadání jsme navrhli využít [Shape Up](https://basecamp.com/shapeup/1.5-chapter-06).

- **Verze 0.1** popsala odpovědnost za jednu potřebu zákazníka. Hlavním scénářem bylo potvrzené předání rozpracovaného dotazu mezi dvěma směnami.
- **Verze 0.2** přesunula těžiště na vznik a životní cyklus případu. Celý dotaz může vyřešit jeden pracovník. Opakované hovory, neúspěšné pokusy o spojení a získávání podkladů tvoří historii případu. Předání je jednou z možných odboček.

Po verzi 0.2 zůstávalo otevřené, zda případy zakládat také u přijatých hovorů.

## 5. Vymezení první verze · 19. 12. 2026

V [PRD verze 0.3](PRD/PRD.md) jsme do rozsahu zahrnuli **každý příchozí telefonní hovor**. I při okamžitém spojení může vzniknout závazek, například ověřit rozměr u výrobce. Nová potřeba založí případ, další pokusy o vyřešení stejné potřeby rozšíří jeho historii.

Chat, sociální sítě a další kanály jsme odložili, abychom v prototypu prošli celý životní cyklus na telefonních hovorech. Doplnili jsme čtyři kontrolní scénáře. Způsob přiřazování opakovaných hovorů ke konkrétní potřebě zůstává otevřený.

## 6. Odpovědnost za další krok a párování hovorů · 19. 12. 2026

Na příkladu předání mezi Evou a Petrem jsme v [PRD verze 0.4](PRD/PRD.md) upřesnili, kdo rozhoduje o propojení hovoru s jediným otevřeným případem. Stejný zákazník může volat s jinou potřebou. Rozhodnutí proto patří vlastníkovi rozpracovaného kroku a přechází na kolegu okamžikem potvrzeného převzetí.

Oddělili jsme zadání dalšího kroku od odpovědnosti za jeho provedení. Krok může zapsat kolega. Každý otevřený případ musí mít po každé změně konkrétního vlastníka, další krok a termín.

## 7. První vlastník zmeškaného hovoru · 19. 12. 2026

V [PRD verze 0.5](PRD/PRD.md) jsme prošli situaci, kdy všichni na směně telefonují. Nový zmeškaný hovor se ihned zaeviduje jako případ a systém přidělí odpovědnost jednomu člověku ze vstupní skupiny. Případ se objeví v jeho osobní pipeline s dalším krokem a termínem. Konkrétní způsob výběru vlastníka zůstává otevřený.

## 8. Focus the PRD on product scope · 19 December 2026

We reorganized [PRD 0.6](PRD/PRD.md) around the five elements of a Shape Up pitch. The six core use cases include automatic call transcription so the team can revisit the original question and any commitments. We deferred detailed assignment, handoff and call matching rules to the next analysis phase.

## 9. Switch to English · 19 December 2026

We switched the project conversation to English and translated the PRD into English. Future discussions and changelog entries will use English. Entries 1–7 preserve the original Czech project history.

## 10. Define automation boundaries · 19 December 2026

[PRD 0.7](PRD/PRD.md) makes automatic case creation for missed calls explicit, including calls without a message. The team handles follow-up. AI answering, automated call handling, automatic outreach and workflow decisions are out of scope. Transcripts preserve the context of conversations. Detailed operating rules remain a topic for later analysis.

## 11. Start the demo from a dataset · 19 December 2026

[PRD 0.8](PRD/PRD.md) adds an in-app simulation that feeds sample calls into the case workflow. The example shows a missed call opening a case, a repeat call extending its history and a recorded conversation triggering transcription. The presenter handles the next action and resolution.

## 12. Define the simulation control center · 19 December 2026

[PRD 0.9](PRD/PRD.md) specifies a control center that sends sample call events directly to the application without a VoIP server. The presenter can supply audio for transcription, text representing a conversation, or a missed call without a message. The application owns case creation and updates.

## 13. Clarify the purpose of the demo · 19 December 2026

[PRD 0.10](PRD/PRD.md) replaces the detailed simulation specification with one requirement. Both the presenter and assignment evaluators must be able to use a mock control center to explore realistic cases and assess the value of the follow-up process. The design is open.

## 14. Find related cases by phone number · 19 December 2026

[PRD 0.11](PRD/PRD.md) keeps contact details on each case. Staff can look up open and closed cases by phone number without creating a customer profile. Distinct requests retain separate histories.

## 15. Link related cases in the staff workspace · 19 December 2026

[PRD 0.12](PRD/PRD.md) adds explicit links between cases alongside phone-number lookup. Staff can review related history from either case while each retains its own owner, status and timeline. Customer accounts, logins and a support portal are outside the scope.

## 16. Handoff · 19 December 2026

**Current stage:** Product discovery is complete. [PRD 0.12](PRD/PRD.md) is the working English Shape Up pitch. The [hack-prd](https://github.com/jirkasemmler/prd-vibe-kit/blob/main/.claude/commands/hack-prd.md) discussion has reached the data model. Implementation has not started.

| Area | Handoff |
| --- | --- |
| Target | A small furniture e-commerce team needs to keep track of unanswered purchase questions after missed calls. The demo should show one case from first contact through resolution. |
| Agreed scope | Every new need opens a case, including a missed call without voicemail. Each open case has one owner, a next action and a deadline. Calls, transcripts and other events preserve context. Staff decide what to do next. |
| Latest decision | Keep contact details on cases. Use phone numbers for lookup and explicit links between related cases. Each case retains its own history. No customer accounts or portal. |
| Demo | A presenter or evaluator can simulate realistic cases through a mock control center. Its design is open. Live telephony, AI answering, automated outreach and additional channels are out of scope. |
| Resume here | Decide whether staff can maintain a short, editable description of the current customer need alongside individual call transcripts. Then review a minimal model for team members, cases, events, transcripts and case links. The schema and technical stack are still open. |
| Documentation | Continue in English, one decision at a time. Keep the PRD concise. Reserve detailed routing, matching and handoff rules for implementation analysis. Update this log as decisions change. |
| Delivery | The [assignment](Product_Builder_Assignment_December_2026.pdf) allows about four hours overall. Remaining deliverables include a working UI, one-command setup, a public repository, a one-page README covering three competitors, scope and metrics, an AI-use note, time spent and a product demo. |

## 17. PRD review and grill-me pass · 19 December 2026

We reviewed [PRD 0.12](PRD/PRD.md) against the four researches and added an **Open TODOs** section listing the gaps to resolve before data modeling: personas, user stories, expected usage and performance, the current-need field, metrics, case type, overdue cases, the key assumption, scope cuts for the four-hour appetite and competitors.

In the grill-me pass we decided on a single persona, the support operator. The team lead is out of scope for now. The main user story for the demo is written as a proposal.

**Resume here:** confirm the main user story, then continue the grill-me pass one question at a time: expected usage and performance, solution edges, rabbit holes, no-gos and metrics.

## 18. Close the PRD gaps · 19 December 2026

In the grill-me pass we resolved most open TODOs in [PRD 0.13](PRD/PRD.md):
- five user stories for the support operator
- expected workload for the prototype
- the main metric, average time to first response, with a filter for unanswered callback attempts
- case types, pre-sale or existing order
- the untested key assumption
- value framed as customer experience, with Rohlík, Alza and Prusa Research as examples
- unassigned missed-call cases taken with one click
- scope cuts: no explicit case links, typed transcripts, and a new Version 2 chapter for speech-to-text
- assignment and scheduling as a rabbit hole
- competitors moved out of the PRD into the README

**Resume here:** confirm the PRD is complete, then move to the data model and technical stack.

## 19. Restructure and close the PRD gaps · 19 December 2026

[PRD 0.15](PRD/PRD.md) moves the decisions from the TODO list into their chapters. It now has persona and user stories under Problem, workload under Appetite, and a new Metrics chapter. Each use case lists the stories it serves. The remaining gaps are resolved:
- a call solved on the spot opens and closes a case
- closing is the operator's judgement, can be reopened, and the outcome note is optional
- a new seventh use case adds simple operator accounts: register, log in, log out and reset password
- authentication scope is listed as a rabbit hole

**Resume here:** independent review of the PRD by other agents, then data model and technical stack.

## 20. Independent review of PRD 0.15 · 19 December 2026

The [Codex review](research/codex/prd-oponentura.md) compares two cases with identical scores on all three proposed metrics. Only one customer received the promised answer. It flags four decisions for discussion before data modeling — what counts as an answer, how a customer promise survives rescheduling, how to capture an unknown need and who can see outstanding work. The review leaves the PRD unchanged.

## 21. Re-anchor on missed calls · 20 December 2026

The reviews by [Vibe](research/vibe/oponentura-prd.md), [Grok](research/grok/prd-oponentura.md) and [Codex](research/codex/prd-oponentura.md) raised three themes: metrics, too much detail for a PRD, and drift from the CloudTalk assignment towards a mini helpdesk. We addressed the drift first.

[PRD 0.16](PRD/PRD.md) re-anchors the product as a thin layer on top of the call log: who called us and is still waiting for an answer.
- A missed call never slips, and repeat calls join one waiting customer.
- Every call is a case for the full history. A call solved on the spot closes automatically.
- One operator owns an open case until the customer gets an answer.
- The overview contrasts the call log with reality.
- Case types, the lifecycle, detailed rules and metric formulas move to the specification. Metrics keep only their direction.
- Version 2 adds an AI summary of the transcript next to speech-to-text.
- Rabbit holes and no-gos have short notes explaining each chapter.

**Resume here:** fix the CloudTalk row in the README (it does have Automatic Callback), then write the specification using the review points parked there.

## 22. Competitor analysis of missed-call handling · 20 December 2026

The [competitor analysis](research/competitors-missed-calls.md) compares how CloudTalk and its competitors make sure a caller eventually gets an answer. We tested CloudTalk (demo), Aircall (trial) and Quo (trial) hands-on with calls from a mobile. Dialpad, JustCall, RingCentral and Zoom Phone come from documentation only.
- CloudTalk keeps each missed call as a separate row. An answered call from the same number resolves the older missed call automatically, even after 18 seconds.
- Aircall and Quo already group repeat calls into one conversation per customer. Aircall has one owner per conversation, Quo has a shared inbox.
- In all three, "done" is a click, a callback or any answered call. None checks whether the customer got an answer.
- Our differentiators are "done = the customer got an answer" and "who is waiting and for how long". Grouping by customer is a necessary base, and "no setup" is a principle.

The analysis ends with an alignment check against PRD 0.16. Two PRD claims need correcting: the unanswered-callback claim about CloudTalk is unverified, and "three calls appear as three rows" holds for CloudTalk only. The overview should be framed as the operator's work list so it does not clash with the "team lead monitoring" no-go. The PRD is unchanged.

**Resume here:** apply the alignment notes to the PRD and fix the README competitor table.

## 23. Align PRD and README with the competitor analysis · 20 December 2026

[PRD 0.17](PRD/PRD.md) applies the corrections from section 11 of the [competitor analysis](research/competitors-missed-calls.md):
- The CloudTalk claim now states what we observed: a missed call counts as resolved after a callback or any answered call from the same number, however short, whether or not the customer got an answer.
- "Three missed calls appear as three rows" is limited to CloudTalk and a plain call log. Aircall and Quo group calls per contact.
- The overview is described as the operator's own work list, not a team lead's monitoring screen, so it fits the no-gos.

The README's CloudTalk row now says CloudTalk has Automatic Callback but does not track whether the customer was answered.

This commit also includes the uncommitted history from entries 16 to 21, the earlier reviews by Vibe and Grok, and the research prompt moved into `research/`.

## 24. Second Codex review of PRD 0.17 · 20 December 2026

The [second review](research/codex/prd-oponentura-2.md) challenges the proposed advantage over an Aircall conversation left open until the customer gets an answer. It proposes a narrower CloudTalk feature for the moment a missed caller gets through. The proposal is open for discussion. The PRD remains unchanged.

## 24. A case means a waiting customer · 20 December 2026

The second-round reviews by [Codex](research/codex/prd-oponentura-2.md) and [Grok](research/grok/prd-oponentura-2.md) both recommended changing the slice, not killing it. Most of their points belong to the specification. We kept the slice and changed its model in [PRD 0.18](PRD/PRD.md):
- The prototype stays a standalone tool on top of a simulated call log, with operator accounts provided by the framework's built-in authentication. Building inside the CloudTalk platform is a promising idea for the future, but a no-go for this assignment.
- Every call lands on the customer's timeline, including calls solved on the first touch. The timeline is the main view.
- A case means a waiting customer. It opens only on a missed call or an operator's promise, with at most one open case per customer. Repeat calls join it.
- A conversation does not close a case. Closing is the operator's action, confirming the customer got an answer.
- The CloudTalk claim now states only what we observed: an 18-second answered call resolved an earlier miss.

This reverses the "every call is a case" decision from PRD 0.16.

## 25. No business-increase estimate · 20 December 2026

[PRD 0.18](PRD/PRD.md) now says explicitly why we don't model how much more business the product brings: without real store data, any number would be a wild guess. We rely instead on how the market sees companies known for excellent customer service, such as Rohlík, Alza and Prusa Research, which are also seen as commercially successful.

## 26. Breadboard and fat-marker sketches · 20 December 2026

Instead of a formal specification, we shaped the main flows in the Shape Up way. The [breadboard](PRD/breadboard.md) shows the places, what an operator can do there, and where each action leads, as a Mermaid diagram. The [fat-marker sketches](PRD/sketches.md) show the rough layout of the work list, the customer timeline, closing a case and the demo control center. A voicemail behaves like a missed call. The work list shows unowned, my and colleagues' waiting customers under a "call log vs. reality" strip.

## 27. Build task, agent setup and new folder layout · 20 December 2026

We turned the PRD into a single [build task](build/build-task.md) that an AI orchestrator can build in one go. It fixes the decisions taken in the review: Next.js with Better Auth and SQLite, no password reset, seed data without a reset button, the call log vs. reality strip, and reopening the last closed case. It adds the operational parts: one Docker image per app on a GCP Compute Engine VM with Terraform and a deployment manual, GitHub Actions for checks before merge and deploy on merge, integration and end-to-end tests first, an API-first design with OpenAPI and Swagger, a separate control center app on a subdomain, a design system in code built first with Anthropic's frontend-design skill, specs before code, and architecture decision records as the final documentation.

The build runs as a work tree of agents along a dependency graph: Opus orchestrates, writes specs and reviews in standalone sessions, Sonnet implements. The rules live in `AGENTS.md`, five skills and five agent definitions in `.claude/`. The [orchestrator prompt](build/orchestrator-prompt.md) starts the build, and [build progress](build/build-progress.md) shows it live.

All discovery material (PRD, research, reviews, this changelog and the assignment) moved into `product/`, so it stays apart from the code.
