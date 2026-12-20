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

## 22. Competitor analysis of missed-call handling · 20 December 2026

The [competitor analysis](research/competitors-missed-calls.md) compares how CloudTalk and its competitors make sure a caller eventually gets an answer. We tested CloudTalk (demo), Aircall (trial) and Quo (trial) hands-on with calls from a mobile. Dialpad, JustCall, RingCentral and Zoom Phone come from documentation only.
- CloudTalk keeps each missed call as a separate row. An answered call from the same number resolves the older missed call automatically, even after 18 seconds.
- Aircall and Quo already group repeat calls into one conversation per customer. Aircall has one owner per conversation, Quo has a shared inbox.
- In all three, "done" is a click, a callback or any answered call. None checks whether the customer got an answer.
- Our differentiators are "done = the customer got an answer" and "who is waiting and for how long". Grouping by customer is a necessary base, and "no setup" is a principle.

The analysis ends with an alignment check against PRD 0.16. Two PRD claims need correcting: the unanswered-callback claim about CloudTalk is unverified, and "three calls appear as three rows" holds for CloudTalk only. The overview should be framed as the operator's work list so it does not clash with the "team lead monitoring" no-go. The PRD is unchanged.

**Resume here:** apply the alignment notes to the PRD and fix the README competitor table.
