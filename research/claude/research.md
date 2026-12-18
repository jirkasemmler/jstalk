# CloudTalk · Výběr vertikály a problému pro prototyp

Fáze 1 z Opportunity Solution Tree: jen obchodní výsledek a potřeby uživatelů. Řešení, funkce a srovnání konkurence patří do další fáze.

Značení: **[Fakt]** = ze zdroje (s odkazem), **[Odvození]** = můj závěr z faktů, **[Scénář]** = vymyšlená modelová situace.

---

## 1. Srovnání odvětví

Stejná kritéria pro všechna tři. Škála: silné / střední / slabé.

| Kritérium | Nábytek na míru (Meble Furnio) | Tepelná čerpadla (Aira) | Pronájem lodí (Boataround) |
|---|---|---|---|
| **Doklad o práci malého týmu** | **Silné.** Majitel Michał + první asistentka, dřív každý na svém mobilu; firma „runs lean“; routing asistentka → majitel. [Fakt, [case study](https://www.cloudtalk.io/customer-stories/meble-furnio/)] Telefon a e‑mail jen Po–Pá 9–17, bez showroomu, „chętnie doradzimy i przyjmiemy zamówienie“. [Fakt, [kontakt](https://meblefurnio.pl/pl/contact)] | **Slabé u zákazníka.** Aira je „Large (501+)“, oddělené týmy sales/support/instalace. [Fakt, [case study](https://www.cloudtalk.io/customer-stories/aira/)] Pro malé firmy v oboru jsou ale silná oborová data (viz níže). | **Slabé.** „Medium (101–500)“, 35+ čísel v 70+ zemích, 20 280+ hovorů za 3 měsíce. [Fakt, [case study](https://www.cloudtalk.io/customer-stories/boataround/)] |
| **Souvislost nedostupnosti a ztráty zakázky** | **Silné, ale vendorské.** Z ~800 příchozích 37 „not properly handled“; část z nich byla v systému vedena jako *přijatá* (krátké spojení, zvednutí hlasovou schránkou). Firma připisuje dohledaným leadům +4 % tržeb. [Fakt, case study] | **Střední.** Aira: „calls got missed, leads went stale“, bez čísel. [Fakt] Obor: malé firmy (<5 techniků) zarezervují 24 % hovorů vs. 59 % u 25+ techniků; po 18:00 jen 9 %. [Fakt, [ServiceTitan 2022](https://www.servicetitan.com/blog/data-call-booking-rates)] | **Slabé.** „Fewer missed calls“ bez čísel; žádný citát o ztracených obchodech. [Fakt] |
| **Lze ukázat na pár událostech?** | **Ano.** Jeden zájemce, 3–5 hovorů během odpoledne, dva lidé v týmu. | Ano pro havarijní servis; prodej čerpadla trvá týdny (lead time ~10–12 týdnů dle [DESNZ](https://assets.publishing.service.gov.uk/media/6978d764316fd8f801552060/thematic-report-customer-journey-hpr.pdf)), takže ztráta se v pár událostech ukazuje hůř. | Částečně; ztráta závisí na sezóně, obsazenosti lodi a jazyku, což je na pár událostech těžko věrohodné. |
| **Co chce volající dokončit** | Ověřit rozměr, látku, barvu dřeva a termín dodání u drahé zakázky na míru, než objedná. | Získat nabídku/obhlídku, nebo opravit nefunkční topení (v zimě urgentní). | Zarezervovat konkrétní loď na termín, nebo řešit problém těsně před/během plavby. |
| **Kdo mu má pomoct** | Konzultantka (asistentka), záložně majitel. | Obchodník / plánovač instalace / servis. | Vícejazyčný support/sales agent. |
| **Kdy příležitost mizí** | Když zákazník objedná jinde nebo odloží nákup. Neurgentní v minutách, ale e‑shop nemá showroom, telefon je jediná „osobní“ porada. [Odvození] | Servis: hodiny (zavolá jinému technikovi). Prodej: když jiný instalatér přijede na obhlídku dřív. [Odvození] | Když loď na termín obsadí někdo jiný; během plavby jde spíš o support než o obchod. [Odvození] |
| **Zmeškaný hovor → pokus o zpětné volání → rozhovor → obchod** | Všechny čtyři kroky jsou v case study vidět odděleně (report „Unanswered & Unhandled Calls“ rozlišuje, zda proběhl skutečný rozhovor). | Zmeškaný hovor → tiket se SLA; o rozhovoru a výsledku nic. | Hlasovka je „recorded, logged, routed“; dál nic. |

### Čísla, která používám (a jak moc se dají zobecnit)

| Číslo | Zdroj | Co přesně měří | Zobecnitelnost |
|---|---|---|---|
| 37 z ~800 příchozích hovorů „not properly handled“, část vedena jako přijatá | [CloudTalk / Meble Furnio](https://www.cloudtalk.io/customer-stories/meble-furnio/) | Výsledek ruční analýzy majitele v Excelu; období u 800 hovorů neuvedeno | Jedna firma, vendorský marketing. Silné jako ilustrace mechanismu, ne jako míra. |
| +4 % tržeb připsáno dohledaným leadům | tamtéž | Vlastní atribuce firmy | Neověřené, nelze zobecnit. |
| 69 % zmeškaných firemních hovorů nemá do 48 h žádné zpětné volání | [Quo, 16,7 mil. zmeškaných hovorů, 2026](https://www.quo.com/blog/small-business-callback-statistics/) | Odchozí hovor z firmy na číslo volajícího do 48 h | Malé firmy v USA na platformě Quo. Měří **pokus**, ne rozhovor. |
| 42 % lidí nikdy nezvedá neznámá čísla | [YouGov 2026 přes CloudTalk](https://www.cloudtalk.io/blog/missed-call-statistics/), 26 684 dospělých v USA | Deklarované chování | USA; v PL neověřeno. Relevantní pro úspěšnost zpětného volání. |
| 21 % po nezvednutém hovoru hned volá jiné firmě, 42 % nechá hlasovku, 78 % už někdy firmu kvůli tomu opustilo | [CallRail 2025](https://www.callrail.com/blog/missed-calls-cost-businesses-more-than-ever), 1 000 spotřebitelů v USA | Deklarované chování | Průzkum, ne pozorování. 42 % hlasovek kontrastuje s 15 % (Quo) a <3 % (Invoca platforma). |
| 72 % dotazů na home services bez follow‑upu do 24 h | [Pied Piper 2026](https://www.greenindustrypros.com/business-management/marketing/press-release/22965698/pied-piper-management-co-llc-home-services-lead-failure-rate-hits-42-in-2026), 3 211 mystery shopů u 31 velkých značek | Telefon/chat/formulář, sledováno 24 h | Velké franšízy v USA, ne malé firmy. |
| Booking rate 24 % (<5 techniků) vs. 59 % (25+) | [ServiceTitan 2022](https://www.servicetitan.com/blog/data-call-booking-rates), 3 000+ firem | Podíl hovorů převedených na zakázku; definice hovoru neuvedena | Trades v USA/Kanadě; ukazuje, že velikost týmu souvisí s výsledkem hovoru. |
| CloudTalk: „Inbound missed, not resolved“ = zmeškané, na které **nikdo nezavolal zpět ani je neoznačil jako vyřešené** | [CloudTalk Help](https://help.cloudtalk.io/en/articles/5676795-how-are-missed-calls-stats-calculated) | Definice metriky | Platí pro CloudTalk. Stav hovoru se počítá podle konce hovoru, ne podle osoby. |

---

## 2. Odvážný pohled: zpochybněné předpoklady

| # | Běžný předpoklad | Alternativní výklad | Opora v realitě | Co by to potvrdilo / vyvrátilo |
|---|---|---|---|---|
| 1 | „Přijatý“ hovor = obsloužený zákazník. | Část „přijatých“ hovorů je krátké spojení, zvednutí hlasovkou nebo předání bez rozhovoru. Ztráta je schovaná v metrice, která vypadá dobře. | **Silná.** Furnio: některé hovory „logged as answered because of brief connections or voicemail pickups“. | Potvrdí: v logu hovorů výrazný podíl „answered“ s délkou pod ~20 s nebo s hlasovkou. Vyvrátí: téměř všechny „answered“ mají reálnou délku rozhovoru. |
| 2 | Pět zmeškaných hovorů = pět ztracených příležitostí. | Je to jeden kupující, který to zkouší znovu. Metrika po hovorech přeceňuje objem a zároveň skrývá, že jeden člověk je velmi motivovaný (a velmi naštvaný). | **Střední.** CloudTalk počítá misses po hovorech, skupinách i agentech („one missed call can produce several group and agent misses“). Seskupení podle osoby v definicích není. | Potvrdí: deduplikace logu podle čísla v rámci dne dá výrazně méně unikátních volajících než zmeškaných hovorů. Vyvrátí: poměr blízko 1:1. |
| 3 | Každý zmeškaný hovor potřebuje zpětné volání. | Zákazník se mezitím dovolal kolegovi nebo napsal e‑mail; další zpětné volání je duplicitní a obtěžuje. A naopak: zpětné volání, které nikdo nezvedl, se počítá jako „vyřešené“. | **Střední.** CloudTalk „resolved“ = někdo zavolal zpět nebo označil, ne „proběhl rozhovor“. Quo měří callback jako jakýkoli odchozí pokus. 42 % lidí nezvedá neznámá čísla (YouGov). | Potvrdí: u části zmeškaných čísel existuje do pár hodin přijatý hovor s jiným kolegou; a část callbacků nemá spojení. Vyvrátí: zmeškaná čísla se mezitím neozvala a callbacky se dovolají. |
| 4 (vlastní) | Ztráta = hovor, který nikdo nezvedl. | Ztráta = **kupující, se kterým nikdo skutečně nemluvil**, než se rozhodl. Správná jednotka není hovor, ale člověk a jeho stav (mluvili jsme / zkoušeli jsme / nic). | Spojuje 1–3; Furnio report sledoval právě to, „whether a real conversation took place“, a až to odhalilo 37 leadů. | Potvrdí: noví volající bez skutečného rozhovoru objednávají výrazně méně než ti s rozhovorem. Vyvrátí: objednávají stejně (pak telefon není pro obchod kritický). |
| 5 (vlastní) | Problém je v tom, že tým nestíhá. | U dvou lidí problém není kapacita, ale **viditelnost**: nikdo nevidí, kdo z dneška je nový zájemce a čeká. Furnio problém vyřešil reportem, ne náborem. | Střední: jeden případ. | Potvrdí: po zavedení přehledu klesne počet nevyřešených kupujících bez přidání lidí. Vyvrátí: přehled existuje, ale lidé stejně nestíhají. |

**Vybraný výklad: #4.** Mění chápání ztracené příležitosti z „nezvednutý hovor“ na „kupující bez skutečného rozhovoru“. Má přímou oporu (Furnio) a vysvětluje, proč standardní metriky (answered %, resolved %) ztrátu nevidí.

---

## 3. Výběr

**Odvětví: e-shop s nábytkem na míru (malý tým 2–5 lidí, bez showroomu, telefon jako jediné osobní poradenství).**

Proč: jediný ze tří zdrojů s přímým dokladem malého týmu, s explicitním rozlišením „přijatý ≠ rozhovor“ a s připsaným obchodním dopadem. Situace se dá věrohodně ukázat na 4–6 simulovaných událostech. Tepelná čerpadla mají silnější oborová data, ale zákazník CloudTalku je velká firma a prodejní cyklus je dlouhý. Pronájem lodí má nejslabší doklady.

### Problém jednou větou (z pohledu pracovníka)

> „Jako konzultantka malého e-shopu s nábytkem na míru nevidím, kteří dnešní noví zájemci se mnou ani s kolegou ještě skutečně nemluvili, protože se mi rozpadají do zmeškaných, krátce ‚přijatých‘ a neúspěšně zpětně volaných hovorů, a tak se kupující ztratí dřív, než si toho všimnu.“

### Obchodní výsledek (OST: outcome)

**Podíl nových zájemců, se kterými proběhl skutečný rozhovor do 2 pracovních hodin od prvního pokusu o kontakt.**
Pozorovatelné z dat ústředny (unikátní číslo, délka hovoru > práh, člověk ne hlasovka). Vedlejší (zpožděný) ukazatel: objednávka od těchto zájemců do 14 dní.

### Potřeby uživatele (OST: opportunities), bez řešení

1. Vědět, kdo ze dneška je **nový** zájemce, ne stávající zákazník řešící reklamaci.
2. Vědět, jestli s ním **už někdo skutečně mluvil** (ne jen „přijato“ nebo „zavoláno zpět“).
3. Nevolat zákazníkovi, kterého už vyřídil kolega.
4. Vidět jednoho člověka jako jednoho člověka, ne pět řádků v logu.

### Modelová situace [Scénář, vymyšleno]

Úterý, tým: konzultantka Kasia a majitel Michał (v dílně). Zájemkyně Anna, nové číslo, konfiguruje stůl 240 cm + 8 židlí (~9 000 PLN), potřebuje vědět, jestli látka vydrží děti a jestli to stihnou do 5 týdnů.

| Čas | Událost | Co ukáže běžný přehled |
|---|---|---|
| 14:10 | Anna volá, Kasia má jiný hovor, nikdo nezvedne. | Zmeškaný |
| 14:12 | Volá znovu, routing na Michała, zvedne v dílně, 4 s, spadne. | **Přijatý** |
| 14:13 | Třetí pokus, spadne do hlasovky, nic nenamluví. | Zmeškaný / hlasovka |
| 15:40 | Kasia vidí zmeškaný hovor, volá zpět. Anna nezvedá neznámé číslo. | **Vyřešený** (callback proveden) |
| 17:05 | Anna volá po pracovní době. | Mimo pracovní dobu |
| Středa 10:00 | Anna objednala jinde. | Nic |

Přehled: 1 přijatý, 3 zmeškané, 1 vyřešený. Realita: **1 kupující, 0 rozhovorů, ztracená objednávka.**

### Klíčová neověřená domněnka

**U nábytku na míru vede to, že nový zájemce nemluví s člověkem, ke ztrátě objednávky, ne jen k objednávce bez porady.** Furnio připisuje dohledaným leadům 4 % tržeb, ale jde o vlastní atribuci jedné firmy. Kdyby zájemci bez rozhovoru stejně objednávali online, problém je reálný jen pro zákaznickou zkušenost, ne pro tržby.

Ověření: v datech jednoho e‑shopu spárovat čísla nových volajících s objednávkami do 14 dní a porovnat skupinu „mluvili jsme“ vs. „nemluvili jsme“.

---

**Konec fáze 1.** Další fáze: jak tento problém řeší konkurence (Aircall, JustCall, Dialpad, RingCentral…), výběr řezu pro prototyp a implementace.
