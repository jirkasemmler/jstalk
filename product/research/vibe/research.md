# Zmeškané hovory: průzkum problému a konkurence

*Deep research, Vibe (GLM), 19. prosince 2026. Doplněk k fázi 1 (výběr vertikály) a podklad pro fázi 2 (volba slicu).*
*Zdroj zadání: Product Builder Assignment – December 2026 (PDF), doručeno Effie 17. 12. 2026.*

## Otázka výzkumu

Zákazníci CloudTalku (malé a střední obchodní a supportové týmy) říkají: *„Přicházíme o byznys kvůli zmeškaným hovorům.“* Jak velký je tento problém, jak ho řeší konkurence a který slice produktu postavit jako první?

## Souhrn (executive summary)

1. **Problém je reálný a kvantifikovatelný.** Malé firmy průměrně přijmou jen ~38 % příchozích hovorů; 85 % volajících, kteří narazí na záznamník, už nevolá zpět a ~62 % okamžitě volá konkurenci. Odhadované ztráty jsou $62k–$126k ročně na firmu (směrodatné, ne přesné).
2. **Rychlost reakce je osudová.** Šance kvalifikovat lead klesne ~21× mezi 5 a 30 minutami čekání; ~28,5 % hovorů přijde mimo pracovní dobu. Klíčová metrika proto není „počet zmeškaných hovorů“, ale **time-to-callback**.
3. **Konkurence řeší hlavně dva vzorce:** (a) *in-queue callback* (Dialpad, Aircall) – volající si nechá zavolat místo čekání ve frontě; (b) *missed-call text-back + auto SMS* (Quo/OpenPhone, RingCentral) – automatická SMS zmeškanému volajícímu. Quo navíc přidává AI recepci (Sona).
4. **Nejdůležitější insight pro volbu slicu: CloudTalk dnes nemá vestavěný toggle pro missed calls.** Řeší se to ručně nastavitelnými Workflow Automations (šablony „Text back missed callers“ a „Missed call alert in Slack“) na eventu *Call ended* s podmínkami *incoming + talking time = 0*. Neexistuje ale jednotný **dohled a vynucení follow-upu** – nikdo nemá jistotu, že se zmeškaný hovor doopravdy zachránil.
5. **Doporučený směr slice:** „Missed Call Rescue“ smyčka – automaticky zachytit zmeškaný hovor, vytvořit task s kontextem (číslo, kolikátý pokus, čas, AI shrnutí zprávy), s SLA a jedním klikem callback. Měření: time-to-first-callback, rescue rate, konverze callbacku na obchod. Tím se lišíme od konkurence, která posílá notifikace, ale **nesleduje, zda došlo k záchraně**.

## Metodologie

- **Úhly hledání:** (1) kvantifikace problému zmeškaných hovorů pro SMB, (2) funkce konkurence: Aircall, Dialpad, RingCentral, Quo/OpenPhone, (3) současný stav CloudTalku (oficiální dokumentace), (4) doporučené postupy (missed-call text back).
- **Typy zdrojů:** oficiální dokumentace a feature stránky výrobců (primární), průzkumy a statistiky (sekundární, s vyznačenou nejistotou).
- **Limitace:** statistiky pocházejí převážně od amerických SMB a často od dodavatelů telefonních řešení (motivace zveličovat); jedná se o směrodatné odhady. Stránky help.aircall.com a některé články Nextivy se nepodařilo otevřít; u Aircallu se opírám o vyhledávací extrakty z oficiální dokumentace.

## Zjištění

### 1. Jak je problém velký

- Průměrná malá firma přijme jen ~38 % příchozích hovorů; 85 % volajících u záznamníku už nevolá zpět a 80 % ani nenechá vzkaz. Odhad: $62k–$126k ztraceného příjmu ročně na firmu, u zubařů a právních kanceláří přes $150k. (Studie sama uvádí, že jde o směrodatné odhady z průměrů průzkumů, ne přesné projekce.) ([Impact Research Group – Missed Calls Lost Revenue Study 2026](https://impactresearchgroup.com/reports/Missed_Calls_Lost_Revenue_Study_2026.pdf))
- Na jeden zmeškaný hovor připadá $125–$350 bezprostřední ztráty (před lifetime value); kvalifikační šance leadu klesne ~21× mezi 5. a 30. minutou; odpověď do hodiny = ~7× vyšší šance kvalifikace (MIT Sloan, HBR); 28,5 % hovorů přijde mimo pracovní dobu a 34,8 % těchto volajících je připraveno nakupovat. ([FuturoCorp – The True Cost of a Missed Call](https://www.futurocorp.com/blogs/missed-call-economics))
- Missed-call text back je dnes standardní „quick win“: automatický text zmeškanému volajícímu konverzaci neukončí; ale bez člověka, který odpovědi čte, může být automatický text horší než žádný. ([Back Office Bench – Missed Call Text Back](https://backofficebench.com/missed-call-text-back/))

### 2. Co dělá konkurence

**Dialpad (Contact Center)** – *In-Queue Callback*: volající ve frontě si místo čekání vyžádá návratný hovor, zachová si pozici ve frontě, může zvolit jiné číslo pro callback; agenti žádosti vyřizují přes záložku Hold Queue; lze nastavit, od kolika volajících ve frontě se callback nabízí, a autoff před koncem pracovní doby. ([Dialpad Help – In-Queue Callback](https://help.dialpad.com/hc/en-us/articles/54929003760795-In-Queue-Callback)) Doplňuje AI transkripce voicemailů a voicemail-to-email. ([Dialpad – Visual Voicemail](https://www.dialpad.com/features/visual-voicemail))

**Quo, dříve OpenPhone (SMB)** – komplexní „missed call service“: automatické SMS odpovědi na zmeškané hovory a voicemail (odděleně pro pracovní dobu / mimo ni), sdílená čísla pro celý tým, AI recepce Sona, která hovory převezme 24/7, IVR menu a analytika. ([Quo – Missed call service](https://www.quo.com/features/missed-call-service)) Detaily auto-reply: netextuje stejné číslo častěji než jednou za 3 hodiny; v USA vyžadována registrace A2P 10DLC. ([Back Office Bench](https://backofficebench.com/missed-call-text-back/))

**RingCentral** – missed-call reakce se řeší přes Workflow Builder / automations: automatická SMS odpověď na zmeškané hovory a voicemails, konfigurovatelné podle čísla. Neexistuje jako zapnutelný hotový „missed call rescue“ – je to low-code automatizace. ([RingCentral – Automating SMS replies](https://net.community.ringcentral.com/products/admin-and-developer-documentation/working-with-admin-and-developer-documentation/product-docs/automate-and-extend/automations/automating-sms-replies-and-other-common-workflows), [RingCentral Workflow Builder návod (Medium)](https://medium.com/ringcentral-developers/using-ringcentral-workflow-builder-to-send-an-sms-reply-to-missed-calls-c458712b0b53))

**Aircall** – callback requests (dva typy: po odmítnutí hovoru agentem a ve frontě), funkce má snižovat abandon rate; dále AI Assist pro shrnutí a follow-up zmeškaných hovorů. ([Aircall – Managing callback requests](https://help.aircall.com/en/articles/2245869-managing-callback-requests), [Aircall – Request a Callback Feature](https://aircall.com/features/callback))

### 3. Současný stav CloudTalku (kritické pro volbu slicu)

- CloudTalk **nemá vestavěný přepínač upozornění na zmeškané hovory**; agenti vidí zmeškané hovory v historii a na Dashboardu/Analytics, ale aktivní reakce vyžaduje ruční Workflow Automation na eventu *Call ended* (podmínky: směr = incoming, talking time = 0). Šablony: „Text back missed callers“ (SMS volajícímu) a „Missed call alert in Slack“. ([CloudTalk Help – Missed Call Notifications](https://help.cloudtalk.io/en/articles/16803102-missed-call-notifications))
- To znamená: **detekce a notifikace existují jako stavební kameny**, ale chybí uzavřená smyčka – fronta follow-upů, vlastnictví tasku, SLA a důkaz, že se hovor zachránil.

### 4. Srovnání přístupů

| Přístup | Kdo | Slabina |
|---|---|---|
| In-queue callback | Dialpad, Aircall | Řeší frontu, ne zmeškané hovory mimo frontu (po zavěšení) |
| Missed-call text-back | Quo, RingCentral | Drží lead vzhůru chvíli, ale nesleduje, zda někdo reagoval |
| AI recepce | Quo (Sona) | Silné, ale drahé a mimo rozsah 4hodinového zadání |
| **Rescue smyčka (návrh)** | – nikdo nemá jako celek | Detekce → task s kontextem → SLA → callback → měření záchran |

## Poznámky ke zdrojům

| Zdroj | Důvěryhodnost | Naposledy aktualizováno |
|---|---|---|
| [Impact Research Group – Missed Calls Lost Revenue Study (PDF)](https://impactresearchgroup.com/reports/Missed_Calls_Lost_Revenue_Study_2026.pdf) | 3/5 | březen 2026 |
| [FuturoCorp – The True Cost of a Missed Call: 2026 Statistics](https://www.futurocorp.com/blogs/missed-call-economics) | 3/5 | 2026 |
| [CloudTalk Help Center – Missed Call Notifications](https://help.cloudtalk.io/en/articles/16803102-missed-call-notifications) | 5/5 (primární, budoucí zaměstnavatel) | prosinec 2026 |
| [Dialpad Help – In-Queue Callback](https://help.dialpad.com/hc/en-us/articles/54929003760795-In-Queue-Callback) | 5/5 (primární dokumentace) | ~prosinec 2026 |
| [Quo (OpenPhone) – Missed call service](https://www.quo.com/features/missed-call-service) | 4/5 (marketingová stránka výrobce) | 2026 |
| [Back Office Bench – Missed Call Text Back guide](https://backofficebench.com/missed-call-text-back/) | 3/5 (nezávislý testovací blog) | říjen 2026 |
| [RingCentral – Automating SMS replies](https://net.community.ringcentral.com/products/admin-and-developer-documentation/working-with-admin-and-developer-documentation/product-docs/automate-and-extend/automations/automating-sms-replies-and-other-common-workflows) | 4/5 (primární dokumentace) | - |
| [Aircall – Managing callback requests](https://help.aircall.com/en/articles/2245869-managing-callback-requests) | 4/5 (primární dokumentace, čteno přes extrakt vyhledávání; stránka se nepodařila otevřít přímo) | - |
| [RingCentral Workflow Builder tutorial (Medium)](https://medium.com/ringcentral-developers/using-ringcentral-workflow-builder-to-send-an-sms-reply-to-missed-calls-c458712b0b53) | 3/5 (vývojářský blog) | - |

**Konflikty a výhrady:** Čísla o ztrátách ($62k–$126k, 85 %, 62 %…) se mezi zdroji liší a pocházejí od dodavatelů řešení – v README je použít jako „směrodatné odhady“ s odkazem, ne jako fakta. Aircall docs se nepodařilo otevřít přímo (chyba sítě/přesměrování); uvedené tvrzení vychází z vyhledávacího extraktu oficiální dokumentace.

## Otevřené otázky

- Má CloudTalk interní data o tom, kolik hovorů zákazníci skutečně zmeškají (event *Call ended* + talking time = 0)? V prototypu by je nahradila simulovaná data.
- Jaký podíl zmeškaných hovorů u SMB přichází od nových leadů vs. stávajících zákazníků? (Ovlivňuje prioritizaci fronty.)
- Zahrnout do slici i SMS volajícímu, nebo jen vnitřní rescue frontu? (SMS v prototypu lze simulovat.)

## Doporučení / další kroky

1. **Směr slice:** *Missed Call Rescue* – detekce zmeškaného hovoru → task s kontextem (volající číslo, počet pokusů, čas, volané číslo, volitelně AI shrnutí) → přiřazení agentovi → SLA s eskalací → jedno-klik callback → měření.
2. **Co vynecháváme (a proč):** AI voice agent (rozsah), reálnou telefonii (sandbox/simulovaná data dle zadání), CRM integrace, analytické reporty (jen 2–3 klíčové metriky).
3. **Co měřit:** time-to-first-callback, rescue rate (zachráněné / zmeškané), konverze callbacku na prodej, podíl zmeškaných hovorů podle denní doby.
4. **Předpoklady pro README:** cílíme na SMB 5–50 agentů; primárně pracovní doba; SMS volajícímu je v prototypu simulovaná; fronta je per-tým.
5. Navazuje na fázi 1 (výběr vertikály – viz claude/codex/grok): přesná vertikála a uživatel upřesní scénář rescue smyčky.
