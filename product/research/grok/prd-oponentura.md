# Oponentura PRD (Draft 0.15) · Konceptuální mezery a protimluvy

*Předmět oponentury:* \`PRD/PRD.md\` (Draft 0.15, 19. 12. 2026) + kontrola proti \`README.md\`, zadání CloudTalku (\`Product_Builder_Assignment_December_2026.pdf\`) a předchozím výzkumům (\`grok\`, \`claude\`, \`codex\`).  
*Cíl:* Odhalit vnitřní rozpory, slepá místa v mentálním modelu a slabiny pro obhajobu na pohovoru **dřív, než se začne psát kód**.

---

## Verdikt v kostce

**Co funguje dobře:**  
Volba vertikály (malý e-shop s nábytkem na míru typu Meble Furnio) a posun od „vyřizování zmeškaných hovorů“ k „dotažení slibu a zodpovězení otázky zákazníka“ je silná a realistická. Struktura Shape Up (Problem → Appetite → Solution → Rabbit holes → No-gos) je přehledná a dobře čitelná.

**Kde to ale aktuálně drhne (a proč by PRD v téhle podobě u pohovoru dostalo zabrat):**
1. **PRD ztratilo svůj nejostřejší „CloudTalk-native“ vhled.** V předchozím výzkumu (\`claude\` + \`codex\`) byla hlavní myšlenka, že **call log lže** (krátké spojení / hlasovka / nezvednutý callback se tváří jako *answered* nebo *resolved*). V PRD 0.15 tenhle vhled zmizel a produkt se proměnil v **obecný mini-ticketing (mini-Zendesk)**, kde se ručně zakládají případy a píšou poznámky.
2. **Obsahuje minimálně 5 přímých vnitřních protimluvů** (hodnota vs. zadání, 4h appetite vs. auth s mail catcherem, auto-vytváření případu vs. neznámý typ u zmeškaného hovoru, team-lead no-go vs. manažerské metriky v live UI, a matematika 50 hovorů vs. 15 případů).
3. **V \`README.md\` je nebezpečná faktická chyba o samotném CloudTalku** (tvrdí, že CloudTalk nemá vestavěný missed-call follow-up, ačkoliv má nativní Automatic Callback, Missed Call Text Back i Missed Calls Analytics).

---

## 1. Protimluvy a vnitřní rozpory (Contradictions)

### 1.1 „Netvrdíme růst tržeb“ vs. zadání CloudTalku vs. vlastní byznysová metrika
- **Citace z PRD:**
  - §1 *Impact* (ř. 9): *„The store risks losing the order.“*
  - §1 *Value* (ř. 10): *„The primary value is customer experience… Better experience may lead to sales, **but we do not claim a sales increase.**“*
  - §1 *Key assumption* (ř. 11): *„A customer whose purchase question stays unanswered **does not order, or orders only part of the set.** The metrics in chapter 7 are how we would test it.“*
  - §7 *Business result* (ř. 78): *„An order from the same phone number within 14 days.“*
- **Proč to nejde dohromady:** Zadání CloudTalku zní doslova *„We lose business because of missed calls.“* PRD v jednom odstavci defenzivně utíká od byznysového dopadu k obecnému CX („Rohlík, Alza, Prusa“), aby hned o řádek níž a v §7 stavělo celou hypotézu na tom, že bez odpovědi zákazník **neobjedná**.
- **Důsledek:** Působí to nejistě. Místo popírání obchodního dopadu je lepší čistá formulace: *primární přímý výstup produktu je zodpovězený dotaz; naše obchodní hypotéza (měřená 14denní konverzí objednávek) je, že tím snižujeme ztrátu zakázek.*

### 1.2 Appetite ~4 hodiny + „one command setup“ vs. plná autentizace s resetem hesla a lokálním mail catcherem
- **Citace z PRD:**
  - §2 *Appetite* (ř. 29): *„The entire assignment has a time budget of about four hours. The priority is to demonstrate one complete journey from the first call to the customer getting an answer.“*
  - §3 *UC 7* (ř. 43): *„Simple authentication with a profile per operator: **register, log in, log out and reset a password**.“*
  - §4 *Rabbit holes* (ř. 52): *„…deliver reset emails to a **local mail catcher** in the demo setup, not a real email provider.“*
- **Proč to nejde dohromady:** Pro 2–4 operátory v 4hodinovém prototypu, který musí hodnotitel spustit **jedním příkazem**, přidávat registraci, login, password-reset flow a **další běžící službu (SMTP mail catcher)** požírá 20–25 % celého časového rozpočtu na komoditu, která s problémem zmeškaných hovorů nijak nesouvisí. Navíc hodnotiteli komplikuje zkoušení „shift handoveru“ (místo 1 kliknutí se musí odhlásit a přihlásit jako jiný účet).
- **Důsledek:** Zbytečně spálený čas a křehčí one-command setup. V prototypu stačí **1-klikový přepínač operátora** (např. *Kasia / Michał*) s explicitní poznámkou v No-gos/Assumptions, že reálný auth dědí z CloudTalk účtu.

### 1.3 „Automaticky otevře case s typem“ vs. nulová informace u zmeškaného hovoru
- **Citace z PRD:**
  - §3 *UC 1* (ř. 37): *„The first call about a new need **automatically opens a case**, whether answered or missed, **even when the caller leaves no message**. **Each case has a type, pre-sale or existing order.**“*
  - §5 *No-gos* (ř. 56, 61): žádné customer účty/profily, žádná workflow automatizace / boti.
- **Proč to nejde dohromady:** Když zavolá neznámé číslo, nikdo to nezvedne a volající nenechá hlasovku (což je ~85 % případů), **systém nemá jak vědět**:
  1. zda jde o „novou potřebu“ (*new need*), nebo jen o opakovaný pokus k existujícímu případu, spam či kurýra,
  2. zda je typ případu \`pre-sale\` nebo \`existing order\`.
- **Důsledek:** Datový model nucený vyplnit \`type\` při auto-vytvoření buď bude hádat (a tím lhát operátorovi), nebo vyžaduje třetí výchozí stav \`Unknown / Unclassified\` do prvního reálného kontaktu.

### 1.4 „Team lead monitoring je No-go“ vs. živé manažerské KPI v prototypu
- **Citace z PRD:**
  - §1 *Persona* (ř. 15): *„The team lead is out of scope: **we don't need their monitoring for this assignment**…“*
  - §5 *No-gos* (ř. 64): *„Team lead monitoring. Dashboards for load or performance per operator.“*
  - §7 *Metrics* (ř. 76–77): *„Main · **Average time to first response to the client. Shown live in the prototype.** … Supporting · **Overdue cases at the end of the day. Shown live.**“*
- **Proč to nejde dohromady:** *Average time to first response* (navíc s přepínačem definice metriky!) a *Overdue cases at the end of the day* jsou klasické **manažerské / team-lead metriky**. Operátor při odbavování linky nepotřebuje vědět týmový průměr odezvy — potřebuje vědět, komu zavolat jako prvnímu.
- **Důsledek:** Buď v UI stavíte kus manažerského monitoringu, který jste o dvě kapitoly výš zakázali, nebo musíte jasně říct, že jde o sdílený „team pulse“ na hlavičce přehledu pro celý malý tým (kde majitel je zároveň jeden z operátorů).

### 1.5 „Každý hovor vyřešený hned taky otevře case“ vs. workload 50 hovorů / 15 případů vs. „optional note“
- **Citace z PRD:**
  - §2 *Workload* (ř. 31): *„about **50 inbound calls a day**, about **15 new cases a day**, about 3 calls per case.“*
  - §3 *UC 1* (ř. 37): *„A call solved on the spot **still opens a case**, which the operator closes right away **with a short outcome note**…“*
  - §4 *Rabbit holes* (ř. 49): *„**An outcome note is optional** when closing.“*
- **Proč to nejde dohromady:**
  1. Matematicky: pokud i každý jednohovorový dotaz („do kdy máte otevřeno?“, „už přišla platba?“, omyl) otevírá nový case, pak 50 hovorů denně nikdy nevygeneruje „15 nových případů po 3 hovorech“ — vygeneruje 30–40 případů, z nichž polovina je administrativní balast.
  2. UX: nutit 2 operátory v malém e-shopu pro každý 30sekundový vyřízený hovor otevírat a zavírat case je přesný důvod, proč malé týmy opouštějí klasické ticketingy.
  3. Přímý textový rozpor mezi ř. 37 (*„with a short outcome note“*) a ř. 49 (*„optional when closing“*).

### 1.6 Bonusová kritická chyba mimo PRD — \`README.md\` fakticky nesedí k CloudTalku
- **Citace z \`README.md\`:** *„CloudTalk (baseline): **No built-in missed-call follow-up.** Teams build Workflow Automations on the Call ended event…“*
- **Realita:** CloudTalk má nativní **[Automatic Callback](https://www.cloudtalk.io/callback/)** (automatické zpětné volání až 10× během 24–48 h s automatickým označením *resolved*), nativní **[Missed Call Text Back](https://www.cloudtalk.io/missed-call-text-back/)**, dedikovaný report **[Analytics > Missed calls](https://help.cloudtalk.io/en/articles/6737082-missed-calls-in-analytics)** i **AI Receptionist**.
- **Důsledek:** Odevzdat CloudTalku \`README.md\`, které tvrdí, že jejich vlastní produkt nemá vestavěný missed-call follow-up, by na pohovoru okamžitě podkopalo důvěryhodnost celého výzkumu. Skutečná mezera CloudTalku není *absence* follow-upu, ale to, že jeho follow-up sleduje **hovor (dovolání/pokus)**, nikoliv **zda zákazník skutečně dostal odpověď na svou otázku**.

---

## 2. Konceptuální mezery (Conceptual Gaps)

### 2.1 Nikde není definováno, co je „skutečný rozhovor“ (*first real conversation*)
- §7 (ř. 76) stojí na rozdílu mezi *„first real conversation“* a *„callback attempts nobody picked up“*.
- V celém PRD ale **chybí definice**, jak systém pozná „real conversation“. V předchozím výzkumu bylo jádrem problému to, že **4–8sekundové spadlé spojení nebo hlasovka je v ústředně označené jako \`answered\`**.
- **Nezodpovězená otázka:** Poznává se „real conversation“ podle prahu délky (např. > 20 s + ne hlasovka), nebo to musí operátor ručně odkliknout u každého hovoru? Bez jasného pravidla nejde metriku v §7 ani naprogramovat, ani obhájit.

### 2.2 Chybí stavový automat případu (Case Lifecycle) a logika \`overdue\`
- UC 3 (ř. 39) mluví jen vágně: *„from trying to reach the customer through waiting for information to resolving the question.“*
- **Co v PRD zcela chybí:**
  - Konečný výčet stavů případu (např. \`Unassigned\` → \`Trying to reach\` → \`Waiting on supplier\` → \`Ready to call back\` → \`Closed\`).
  - Jak se chová \`deadline\` a \`overdue\`: je deadline slib *zákazníkovi* („zavolám do 15:00“), nebo interní termín na *dodavatele*? Co když operátor nastaví deadline při převzetí případu, pak se nedovolá — posouvá deadline ručně?
  - Co se stane s \`owner\`, \`next action\` a \`deadline\` při **znovuotevření** případu (§4 ř. 49) nebo při **předání směny** (UC 5)?

### 2.3 Co se stane při opakovaném zmeškaném hovoru ze stejného čísla?
- UC 1 (ř. 37): *„When a known number calls again, the operator adds the call to the matching case or opens a new one.“*
- **Díra v konceptu:** To funguje jen u **zvednutého** hovoru, kdy u linky sedí operátor. Co když zákaznice Anna zavolá v 14:10 (zmeškáno → otevře se \`Unassigned\` case), v 14:12 spadne hovor po 4 s, a v 14:13 volá potřetí (zase zmeškáno)?
- Vzniknou **tři samostatné \`Unassigned\` casy** (čímž se zopakuje přesně ta chyba call logu, kterou chceme opravit!), nebo je systém **automaticky sloučí** do jednoho otevřeného případu podle telefonního čísla? PRD tuto naprosto základní situaci vůbec neřeší.

### 2.4 Chybí ošetření šumu (spam, omyl, kurýr, skryté číslo)
- Pokud každý zmeškaný hovor bez hlasovky automaticky založí case a posadí ho na vrchol overview, reálný provoz (kurýři, spam ~10 %, omyly) zaplaví frontu.
- Chybí lehká akce typu **\`Dismiss / Not a customer need\`**, která případ odstraní ze statistik (*Average time to first response*, *Overdue*) a nebude křivit reporty.

### 2.5 Strategická mezera: „Proč je to CloudTalk, a ne mini-Zendesk?“
- PRD v0.15 se z velké části čte jako generický ticketingový nástroj: *case, type, owner, status, next action, deadline, timeline*.
- Přitom nejsilnější trumf pro CloudTalk Product Builder demo je ukázat **něco, co žádný obecný ticketing ani klasický VoIP nedělá**:
  - Srovnání **„Co ukazuje běžný call log (1 answered, 3 missed, 1 resolved)“ vs. „Pravda o zákazníkovi (1 kupující, 0 skutečných rozhovorů, čeká na odpověď o rozměru stolu)“**.
- V současném PRD tenhle kontrast zmizel. Hrozí, že demo bude vypadat jako „další Kanban/tabulka úkolů“, ne jako nečekaný řez problémem zmeškaných hovorů v telefonii.

### 2.6 Metrika v §7 neměří slíbenou hodnotu a matematicky se rozpadá na okrajích
- **Rozpor s tezí:** Celé PRD říká, že *dovolání se ≠ zodpovězená otázka* (protože často musíte volat dodavateli). Přesto hlavní metrika v §7 měří jen **Average time to first response** (čas do prvního rozhovoru), ne **čas do vyřešení otázky** ani **podíl zákazníků, kteří dostali odpověď včas**.
- **Statistická past průměru (Average):** Jeden páteční hovor v 17:05 vyřízený v pondělí v 9:05 přidá **64 hodin** a kompletně zničí průměr celého týdne. Pro malý e-shop s pracovní dobou Po–Pá 9–17 má smysl buď **medián v pracovních hodinách**, nebo **podíl případů se skutečným rozhovorem do 2 pracovních hodin** (jak bylo v \`claude/research.md\`).

### 2.7 Skrytý „customer profile“ vs. zákaz v No-gos
- §5 (ř. 56) zakazuje vytvářet zákaznické profily z dat případů, ale UC 4 (ř. 40) ukládá kontaktní údaje na case a seskupuje všechny případy podle telefonního čísla.
- **Konceptuální nejasnost:** Když v prvním případu zjistím, že \`+48 601 234 567\` je *Anna Kowalska*, a za dva týdny Anna zavolá s novou objednávkou (případ #2), zobrazí se operátorovi její jméno ze starého případu, nebo ne? Pokud ano, implicitní kontakt/profil v systému existuje (a není důvod se tomu v No-gos bránit — stačí zakázat *customer login / self-service portal*).

### 2.8 Nejasná hranice mezi „Mock Control Center“ a prací operátora (UC 6 přepisy)
- UC 6 (ř. 42) říká, že každý rozhovor má přepis, který v v1 „zadá nebo vloží prezentér v control centeru“.
- Jak ale probíhá demo, když operátor klikne na „Zavolat zpět“ a nasimuluje reálný rozhovor? Přepisuje se v control centeru i odchozí callback, nebo jen příchozí hovor? A jak se v demu simuluje 4sekundový spadlý hovor vs. hlasovka vs. plnohodnotný hovor? Bez jasného scénáře hrozí, že při živém demu bude prezentér zdlouhavě psát texty do formuláře místo plynulého vyprávění příběhu (lepší je mít předpřipravené 1-klikové události scénáře + možnost zadat vlastní).

---

## 3. Slabá místa pro obhajobu na pohovoru u CloudTalku (Interview Stress-Test)

Toto je 5 nejtvrdších otázek, na které může narazit prezentace před Product Leadem / EM v CloudTalku (např. Jaroslav Tomeček):

1. **„Proč bychom v CloudTalku stavěli vlastní mini-ticketing, když naši zákazníci už mají HubSpot, Pipedrive nebo Zendesk?“**  
   *Kde jsi teď zranitelný:* PRD 0.15 vypadá jako obecný case manager. Chybí v něm vysvětlení, co je unikátně *telefonního* (detekce falešně „answered/resolved“ hovorů, slučování opakovaných zmeškaných pokusů jednoho volajícího, nulový třecí odpor pro 2–4členný tým bez těžkého CRM).
2. **„V README píšete, že CloudTalk nemá built-in missed-call follow-up — my ale máme Automatic Callback, Missed Call Text Back i Missed Calls Analytics. Proč tvrdíte, že to nemáme?“**  
   *Kde jsi teď zranitelný:* Přímá faktická chyba v \`README.md\`. Nutno opravit ještě před stavbou.
3. **„Na 4hodinové zadání jste stavěli registraci, login, reset hesla a lokální mail catcher. Proč jste ten čas raději nevěnovali jádru problému?“**  
   *Kde jsi teď zranitelný:* UC 7 jde proti vlastnímu Appetite i proti zadání (*„we value a small, finished slice“*).
4. **„Vaše hlavní metrika je *Average time to first response* — ale právě jste 5 minut vysvětloval, že první spojení neznamená zodpovězenou otázku. A co udělá s průměrem páteční hovor v 17:05?“**  
   *Kde jsi teď zranitelný:* Nesoulad mezi hodnotovou tezí (§1) a hlavní metrikou (§7) + statistická chyba průměru přes nepracovní hodiny.
5. **„Když každý zmeškaný hovor (i spam) a každý rychlý vyřešený dotaz založí case, nezahltíte malý 2členný tým papírováním?“**  
   *Kde jsi teď zranitelný:* UC 1 nemá filtr šumu (\`Dismiss\`) ani lehké zalogování jednohovorového dotazu bez vytváření plného případu.

---

## 4. Co opravit před stavbou (Prioritized Fix List)

### P0 — Nutno opravit v PRD před psaním kódu

1. **Vyhodit plný Auth + password reset + mail catcher (UC 7).**  
   Nahradit 1-klikým přepínačem operátora (*Kasia / Michał*) v hlavičce. Ušetří 45–60 min, zjednoduší one-command spuštění a udělá demo shift handoveru okamžité a plynulé.
2. **Vrátit do produktu „telefonní pravdu“ (odlišení od obecného Zendesku).**  
   - Explicitně definovat **skutečný rozhovor** (např. spojený hovor s člověkem > 20 s, nikoliv hlasovka nebo 4s pád) vs. **falešně vyřízený hovor** (krátké spojení, hlasovka, nezvednutý callback).
   - Přidat do UI jednoduchý kontrastní proužek **„Call log vs. Realita“** (klasický pohled: *1 answered, 3 missed, 1 resolved* → náš pohled: *1 kupující stále čeká na odpověď*). Tím se produkt okamžitě přilepí k doméně CloudTalku.
3. **Vyčistit pravidla UC 1 (auto-vytváření, opakované zmeškané hovory, typ, šum).**  
   - Opakovaný zmeškaný hovor ze stejného čísla při existujícím otevřeném \`Unassigned\` případu **sloučit do něj** (zvednout počítadlo pokusů, nevytvářet duplikát).
   - Přidat výchozí typ \`Unclassified\` (protože u zmeškaného hovoru bez hlasovky nevíš, zda jde o \`pre-sale\` nebo \`existing order\`).
   - Přidat rychlou akci \`Dismiss (spam / omyl)\` mimo metriky.
   - U hovorů vyřešených hned na místě netvořit plný case (jen zapsat událost do historie čísla), aby seděla i vlastní matematika *50 hovorů → 15 případů*.
4. **Definovat pevný stavový automat (4–5 stavů) a pravidlo pro \`overdue\`.**  
   Např.: \`Unassigned\` → \`Trying to reach\` → \`Waiting on supplier\` → \`Ready to follow up\` → \`Resolved\` (s možností \`Reopen\`). Jasně určit, že \`deadline\` = slib zákazníkovi (nebo interní SLA do prvního spojení).
5. **Opravit hlavní metriku v §7 (a sladit ji s No-gos).**  
   - Nahradit obyčejný průměr za **medián v pracovních hodinách** nebo **% případů se skutečným rozhovorem do 2 pracovních hodin** (plus volitelně druhý údaj: % případů se zodpovězenou otázkou).
   - V §5 No-gos upřesnit, že mimo scope je *per-operator performance dashboard pro team leada*, zatímco lehký týmový přehled v hlavičce je pro samotný tým.

### P1 — Opravit v PRD a \`README.md\` před odevzdáním

6. **Opravit faktickou chybu o CloudTalku v \`README.md\`.**  
   Uvést přesně, že CloudTalk *má* Automatic Callback, Missed Call Text Back, AI Receptionist i Missed Calls Analytics — a ostře pojmenovat mezeru: **všechny nástroje na trhu sledují událost hovoru, ne stav zákazníkovy otázky.**
7. **Vyhladit rozpor kolem obchodní hodnoty v §1.**  
   Odstranit defenzivní větu *„we do not claim a sales increase“* a místo ní uvést: přímý produktový cíl = žádná nezodpovězená otázka; obchodní hypotéza k ověření přes 14denní objednávky = méně ztracených nebo zmenšených zakázek.
8. **Sjednotit drobnosti v PRD.**  
   - Rozpor „outcome note“ (ř. 37 vs. ř. 49) — nechat volitelnou.
   - Zpřesnit Control Center pro demo: nabídnout 1-kliková tlačítka pro klíčové události scénáře (zmeškaný hovor, 4s spadlý hovor, hlasovka, odpověď dodavatele, nezvednutý callback) + volitelné vlastní zadání přepisu.
   - V §5 No-gos místo „no customer profiles“ napsat čistě „no customer logins / self-service portal“ (když už číslo sdružuje historii a jméno volajícího).
