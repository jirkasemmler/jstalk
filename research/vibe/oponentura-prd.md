# Oponentura PRD 0.15 · From an inbound call to a resolved customer question

*Vibe (GLM), 19. prosince 2026. Oponentura [PRD 0.15](../../PRD/PRD.md) na vyžádání, se zaměřením na koncepční mezery a protimluvy. Nehodnotím styl ani formulace, jen vnitřní logiku dokumentu. Odkazy typu § odkazují na kapitoly PRD.*

## Souhrn

PRD je dobře strukturovaný a scope kázeň je nadprůměrná. Má ale tři vážné koncepční rozpory:

1. **Produkt slibuje „resolved customer question", hlavní metrika měří jen první spojení.** Tím přesně reprodukuje mezeru konkurence, kterou si sám vytyčil jako příležitost.
2. **Hodnota je vyhlášená jako zkušenost zákazníka („ne tvrdíme růst prodejů"), ale klíčová domněnka i business výsledek jsou čistě prodejní.** Dokument si protichůdně stojí na dvou odůvodněních.
3. **Říká „žádné otevřené otázky na úrovni PRD", přitom pravidlo párování hovorů s případem je klíčový koncepční neznámý** a chybí v kapitole 8 i v nové struktuře.

Dále kniha obsahuje skupinu menších protimluvů kolem typu případu, metriky overdue a role metriky „naživo". Detaily níže, seřazeno podle závažnosti.

## Závažné rozpory

### 1. Slib versus hlavní metrika: metrika měří jiný slib, než který produkt dává

- Název i value (§1) i use case 3 mluví o **dodání odpovědi na nákupní dotaz** („every customer gets an answer"). Use case 3 výslovně řeší „waiting for information" až po „resolving the question".
- Hlavní metrika (§7) je ale **average time to first response** = „time from the first call to the first real conversation". To je čas do prvního **rozhovoru**, ne čas k **odpovědi**. Podle vlastního modelu (story 3) typický zákazník po prvním rozhovoru dál čeká na ověření u dodavatele.
- README definuje mezeru konkurence takto: „None of them tracks whether the customer actually got an answer to the question they called about." PRD pak jako hlavní metriku zvolí **přesně to, co konkurence už měří či může měřit** (rychlost spojení), a nikoli to, v čem se liší (rychlost odpovědi).
- Doporučení: buď změnit název a value na „spojíme se zákazníkem", nebo posunout hlavní metriku na „time to answer" (od prvního hovoru k záznamu odpovědi v případu). Jinak pitch a metrika vyprávějí dva různé příběhy.

### 2. „Nepleťme si hodnotu s prodejem" versus prodejní klíčová domněnka a prodejní business výsledek

- §1 Value: „The primary value is customer experience… **we do not claim a sales increase**." Hned pod tím Key assumption: zákazník bez odpovědi **neobjedná**. §7 Business result: objednávka ze stejného čísla do 14 dnů.
- Dokument tedy zároveň tvrdí, že (a) hodnota je zkušenost, ne prodej, a (b) celý byznys argument stojí na prodeji, který se měří. To není škála odstupňování, to jsou dvě protichůdné rámcování jednoho produktu.
- Drobný projev téhož: ilustrativní příklady Rohlík/Alza/Prusa mají „good customer service and **business success**" — rétorika prodejní, i když ji value právě popřel.
- Doporučení: vybrat jedno rámcování. Pokud zůstane zkušenost, business result ponechat jako exploratorní (a v readme ho tak pojmenovat). Pokud prodej, přiznat to v value. Současný text působí, jako by PRD prodej chtěl, ale bál se ho deklarovat.

### 3. „None at PRD level" je nepravdivé: párování hovorů s případem je otevřená koncepční otázka

- §8 tvrdí, že na úrovni PRD nejsou otevřené otázky. Zároveň:
  - Use case 1: „When a known number calls again, the operator adds the call to the matching case **or opens a new one**." Podle čeho? CHANGELOG (bod 6) rozhodl, že rozhodnutí patří **vlastníkovi otevřeného kroku**. V PRD 0.15 toto pravidlo zmizelo a místo něj je anonymní „the operator".
  - Problém: linka je sdílená, 2 lidé na směně, případ má jednoho vlastníka. Zákazník dovolá kolegovi. Ten neví, jestli volá o starou, nebo novou potřebu, a podle PRD **může** založit nový případ, čímž rozdělí historii jednoho dotazu — přesně to, čemu se PRD chce vyhnout (rabbit hole „Mixing up customer needs").
  - Koncepční mezera: pokud smí kdokoli založit nový případ ke známému číslu, hrozí duplicita; pokud nesmí, vzniká fronta čekající na nepřítomného vlastníka. PRD neříká ani jedno.
- Doporučení: vrátit do §8 jako otevřenou otázku („who may open a second open case for a known number, and how the operator decides"), nebo rozhodnout: např. „nový případ ke známému číslu může otevřít kdokoli, systém mu ukáže otevřené případy a duplicitu potvrdí".

### 4. Typ případu je povinný, ale u zmeškaného hovoru bez vzkazu neznámý

- Use case 1: každý případ má typ (pre-sale / existing order). Zároveň systém automaticky zakládá případ i u zmeškaného hovoru **bez vzkazu**. V tu chvíli nikdo neví, o jakou potřebu jde, tedy ani typ.
- Metriky (§7) jsou „filtered by case type" — pro případy bez známého typu je tedy filtr i obě metriky nedefinované.
- Doporučení: přidat třetí stav „unknown" (přesně odpovídá povolání „zjistit, co zákazník chce") a definovat, jak se do metriky počítá; nebo připustit, že typ zadává operátor dodatečně.

### 5. Metrika overdue odměňuje předčasné zavření — a pravidlo zavření je bez zábrany

- §7 Supporting: „Overdue cases at the end of the day." Termíny si ale nastavují sami operátoři a §4 rabbit hole výslovně říká: zavření je úsudek, „no strict rule", outcome note je **volitelná**, případ lze znovu otevřít.
- Kombinace: operátor, který chce mít metrikou čisté číslo, prostě případy zavře — bez povinné poznámky, bez kontroly. Systém podle PRD nemá nic, co by bránilo „smět pod koberec". To je přesně „premature closure", kterou si PRD sám vyjmenovává jako rabbit hole, ale metrika tento incentive aktivně vytváří.
- Doporučení: minimálně zpřísnit jednu stranu: povinná outcome note při zavření, nebo overdue ukazovat i na případně „zavřeno bez odpovědi". Jinak supporting metrika a rabbit hole stojí proti sobě.

## Koncepční mezery

### 6. Nikdo se o zmeškaném hovoru nedozví

- No-gos (§5) zakazují automatizace, notifikace nejsou nikde zmíněny. Jediný mechanismus je pasivní přehled: nový případ „sits at the top of the overview" a operátor ho musí **uvidět**.
- Persona jsou ale 2 lidé na směně, kteří zrovna telefonují (to je důvod, proč hovory ztrácejí). Produkt řeší „ztracený krok" tím, že na něj někdo musí aktivně koukat — tedy vrací problém, který má řešit, jen posouvá z telefonu na obrazovku.
- Pro prototyp na 4 hodiny je to přijatelné, ale mělo by být pojmenované jako **známá mezera**, ne nesdílený předpoklad. Doporučení: jedna věta do §5 („the prototype relies on the operator watching the overview; notifications are a candidate for version 2").

### 7. Metriky „shown live" nemají konzumenta

- Persona je jediná: operátor. Team lead je výslovně out of scope (§1). Komu jsou pak metriky „shown live in the prototype"? Operátorovi průměrný čas první reakce jeho týmu k produktivitě ničemu nepřispívá; sledování „overdue at end of day" ano, to je jeho vlastní přehled, ten ale v §3 už existuje bez metriky.
- Koncepční mezera: metrika bez role. Dopad na demo: buď přiznat, že živé metriky jsou primárně pro hodnotitele zadání (což je legitimní), nebo je zařadit do story 5.

### 8. „Transcript" je operátorská rekonstrukce, ale PRD ho prodává jako důkaz

- Use case 6: „team members can open a specific transcript to **verify** the customer's original question, agreed actions and promised deadlines." V první verzi ale text napíše **prezenter/operátor** — jde o jeho zápisek z rozhovoru, ne o záznam. Ověřit z něj lze maximálně to, co si autor zapamatoval.
- Slovo „transcript" (a §5: „keeps a transcript of each conversation") vyvolává dojem objektivního záznamu. Verze 2 (STT) přiznává, že jde o produktově podstatnou schopnost — tedy současný use case 6 je demo náhrada, ne koncept.
- Doporučení: v use case 6 přejmenovat na „conversation note" a doplnit „in this version, entered by the operator", jinak si i hodnotitel přečte slib, který prototyp nedrží.

### 9. Čas vzniku případu u přijatého hovoru je nedefinovaný

- Use case 1: i okamžitě vyřešený hovor „still opens a case, which the operator closes right away". Operátor je ale zrovna na telefonu. Zakládá případ během hovoru, po hovoru, systém automaticky? V kombinaci s autentizovaným vlastníkem a „sits at the top" (unassigned fronta) z toho plyne, že každý přijatý hovor nejdřív vyrobí nezařazený případ, který někdo musí ručně uklidit — 50krát denně. Pro demo OK, ale koncept „automatic case creation" tu znamena „ruční založení navíc po každém hovoru", což je opak slova automaticky.
- Doporučení: u přijatých hovorů případ zapisuje operátor v jednom kroku rovnou jako vyřešený (s vlastníkem), bez průchodu unassigned frontou.

### 10. Appetite versus scope: 4 hodiny na 7 use case + auth + control center + 2 živé metriky

- §2: priorita je „one complete journey". Rozsah §3–§4 ale zahrnuje autentizaci včetně resetu hesla (rabbit hole, který si sám přiznává), dva grafy s filtry, typy případů, telefonní seskupování, časovou osu událostí a simulátor pro hodnotitele.
- Není to protimluv v textu, ale koncepční mezera mezi deklarovaným apetitem a reálným seznamem: bez zmíněných kompromisů (framework auth, bez paginace) to na 4 hodiny pohromadě s README a demem není. Riziko: cesta z prvního hovoru k odpovědi — jediná věc, kterou appetite prohlašuje za prioritu — bude kvůli okrajovým use casům (7, metriky) kratší než měla být.
- Doporučení: use case 7 (účty) a §7 explicitně označit jako „thin" (minimální, kostry), ne jako plnohodnotné požadavky.

## Menší body

- **Telefonní číslo jako identita.** Seskupování podle čísla je fajn, ale číslo sdílí domácnost i firma; business metrika „objednávka ze stejného čísla do 14 dnů" může dávat falešně pozitivní výsledky. Do readme by patřila jedna věta o této limitaci.
- **Story 5 vs use case 3.** Story říká „unassigned cases and my open cases", use case 3 navíc „can filter by case type" — filtr se do žádné story nedostal. Drobnost, ale ukazuje, že filtr vznikl kvůli metrikám, ne kvůli operátorovi.
- **Znovuotevření případu versus overdue.** Případ znovu otevřený po termínu se počítá do overdue jak? Otevřená otázka, která se ztratila mezi řádky §4 a §7.
- **Historie napořád.** „History is kept indefinitely" je v rozporu s tím, že se má jednat o prototyp na demo datasetu; stačilo by „kept for the prototype's lifetime".

## Co oponentura neřeší

Stylem a formou je PRD v pořádku: jedna persona, pět stories, sedm use case, jasné no-gos. Na chyby ve zdrojích ani na implementaci jsem nekoukal — to má následovat datový model. Navazuji na „Resume here" v CHANGELOGU (bod 19), který nezávislou revizi PRD otevřeně předpokládá: tato oponentura ji splňuje a doporučuje před datovým modelem uzavřít body 1–5.

## Doporučené pořadí oprav

1. Rozhodnout metodu (bod 1): time-to-answer, nebo přiznat time-to-connect.
2. Sjednotit rámcování hodnoty (bod 2): zkušenost, nebo prodej.
3. Vrátit otevřené otázky do §8 (bod 3) a doplnit typ „unknown" (bod 4).
4. Zvážit povinnou outcome note (bod 5).
5. Přejmenovat „transcript" na „note" (bod 8) a označit use case 7 + metriky jako thin (bod 10).
