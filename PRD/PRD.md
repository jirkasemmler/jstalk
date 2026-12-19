# PRD · Od příchozího hovoru k vyřešenému dotazu

Pracovní verze 0.3 · 19. prosince 2026

## 1. Vznik a životní cyklus případu

V malém e-shopu s nábytkem na míru jeden tým radí s výběrem a řeší stávající objednávky. Zákazník se před nákupem nedovolá, zkouší to znovu a po rozhovoru může ještě čekat, až prodejce získá potřebné podklady. Pracovník potřebuje na jednom místě vidět, co se zatím stalo, co zákazník potřebuje a kdo má udělat další krok do kdy.

**Každý příchozí hovor vstupuje do evidence případů, ať ho tým přijme, nebo zmešká.** První kontakt k nové potřebě založí případ. Další hovor ke stejné otevřené potřebě rozšíří jeho historii. Případ zůstává v systému i po ukončení hovoru. Celý případ může vyřešit jeden pracovník během jedné směny.

U prodejce Meble Furnio odhalila kontrola přibližně 800 příchozích hovorů 37 nedostatečně vyřízených. Část se v historii jevila jako přijatá. Naší hypotézou je, že tým může ztratit přehled o nevyřízeném dotazu i po navázání kontaktu. [Případová studie Meble Furnio](https://www.cloudtalk.io/customer-stories/meble-furnio/)

## 2. Rozsah první verze

Zákazník může stejnou potřebu vyjádřit po telefonu, v chatu i na sociálních sítích. Pro první verzi jsme vybrali **telefonní hovory**. Na nich ukážeme celý průchod od prvního kontaktu po vyřešení dotazu, včetně situací, kdy se obě strany opakovaně míjejí.

### V rozsahu (in scope)

1. **Zachytit příchozí hovor.** Přijatý i zmeškaný hovor založí nový případ nebo doplní existující. I při zmeškání bez vzkazu vznikne záznam s dosud neznámým důvodem kontaktu.
2. **Udržet historii jedné potřeby.** Pracovník uvidí opakované příchozí hovory, pokusy o zpětné volání a výsledky rozhovorů včetně neúspěšných spojení.
3. **Řídit další postup.** Pracovník může změnit stav, zaznamenat slíbený krok, jeho termín a výsledek dohledání podkladů.
4. **Udržet odpovědnost.** Otevřený případ má vlastníka. Pokud ho předává, zůstává odpovědný až do potvrzení kolegou. Vedoucí vidí čekající předání.
5. **Zaznamenat vyřešení.** Pracovník může potvrdit, že zákazník dostal odpověď, už během prvního přijatého hovoru i po několika dalších kontaktech. Historie zůstává dostupná.

### Mimo rozsah (out of scope)

- **Další komunikační kanály.** Příjem zpráv z chatu, sociálních sítí, e-mailu nebo SMS a jejich párování s hovory odkládáme. Stejná potřeba by se v budoucnu mohla řešit napříč kanály.

### Navržená zjednodušení k potvrzení

Na celé zadání máme přibližně čtyři hodiny. Pro prototyp proto navrhujeme tato dvě zjednodušení.

- **Živá telefonie.** Pro ověření životního cyklu postačí simulované příchozí a odchozí hovory.
- **Integrace s e-shopem a dodavateli.** Pro ukázku čekání na podklady postačí, když pracovník zaznamená získanou informaci přímo do případu.

### Kontrolní scénáře

| Vstup | Očekávaný výsledek |
| --- | --- |
| Pracovník přijme první hovor a rovnou odpoví. | Vznikne jeden případ, který lze vyřešit během prvního hovoru. |
| Pracovník přijme první hovor a slíbí ověřit rozměr. | Případ zůstane otevřený s vlastníkem, dalším krokem a termínem. |
| Zákazník se dvakrát nedovolá kvůli stejnému dotazu a nezvedne zpětné volání. | Po přiřazení ke stejné potřebě má jeden otevřený případ v historii tři pokusy o spojení. |
| Tentýž zákazník se ozve s jinou potřebou. | Vznikne samostatný případ. Původní závazek dál platí. |

## 3. Průběh případu

### Co se u případu mění

- **Historie** zachycuje jednotlivé události v pořadí, v jakém nastaly. Další pokus o kontakt zachová výsledek toho předchozího.
- **Stav** popisuje, kde je vyřízení zákazníkovy potřeby. Nová událost může doplnit historii a ponechat stav stejný.
- **Další krok** říká, co má vlastník udělat a do kdy. Mění se například ze zpětného zavolání na ověření rozměrů u výrobce.
- **Odpovědnost** patří konkrétnímu pracovníkovi. I když dodává podklady někdo jiný, vlastník dál odpovídá za to, že se zákazník dočká odpovědi.

### Modelový průchod jedním případem

Zákaznice před objednáním jídelní sestavy potřebuje ověřit, zda se židle s područkami zasunou pod vybraný stůl. Eva vyřídí celý případ sama. Názvy stavů, časy a způsob zadání podkladů jsou pracovní návrh.

| Událost | Stav po události | Další krok Evy |
| --- | --- | --- |
| 13.00 · Příchozí hovor zůstane bez odpovědi. Vzniká případ, důvod volání je zatím neznámý. | Čeká na kontakt | Zavolat zpět do 13.15. |
| 13.05 · Zákaznice volá znovu ke stejnému dotazu. Tým hovor opět zmešká. | Čeká na kontakt | Původní termín 13.15 stále platí. Oba pokusy jsou v historii jednoho případu. |
| 13.10 · Eva volá zpět, zákaznice telefon nezvedá. | Čeká na kontakt | Zkusit spojení znovu do 13.30. |
| 13.20 · Zákaznice se dovolá a vysvětlí dotaz. Eva slíbí odpověď do 16.00. | Čeká na podklady | Zjistit u výrobce světlou výšku pod stolem do 15.30. |
| 14.40 · Výrobce potvrdí rozměr. Eva údaj zaznamená. | Připraven k odpovědi | Sdělit zákaznici výsledek do slíbených 16.00. |
| 14.45 · Eva se zákaznici nedovolá. | Připraven k odpovědi | Zkusit to znovu do 16.00. Rozměr už Eva zná. |
| 15.10 · Zákaznice volá znovu. Eva jí potvrdí, že židle se pod stůl vejdou, a zaznamená výsledek. | Vyřešený | Dotaz je uzavřený. Výsledek nákupu zatím neznáme. |

Pokud Eva dokáže odpovědět už při prvním rozhovoru, může případ rovnou vyřešit. Čekání na podklady i předání mezi kolegy jsou volitelné odbočky.

## 4. Pravidla pro práci s případem

1. Jeden případ představuje jednu potřebu zákazníka. Opakované pokusy vyřešit stejný dotaz patří do jeho historie. Jeden zákazník může mít více různých potřeb.
2. Každý otevřený případ má právě jednoho vlastníka, konkrétní další krok a termín.
3. Neúspěšné volání zachová dosavadního vlastníka i získané podklady. Uskutečněný rozhovor může dotaz vyřešit nebo vytvořit další závazek.
4. Vlastník může požádat kolegu o převzetí. Odpovědnost přechází až po potvrzení kolegou. Přechází s ní historie, další krok a původní termín.
5. Dokud kolega převzetí nepotvrdí, vedoucí směny vidí čekající předání i současného vlastníka. Samotný konec směny případ neuzavírá.

## 5. K doplnění při další definici PRD

- Jak určíme prvního vlastníka a termín, když hovor nikdo nezvedl?
- Jak přiřadíme další kontakt ke správnému případu, zejména když volající nezanechal vzkaz?
- Jak odlišíme interní termín dalšího kroku od času slíbeného zákazníkovi?
- Co má vedoucí udělat, když kolega převzetí odmítne nebo vlastníkovi skončí směna před potvrzením?
- Podle čeho lze případ uzavřít, když zákazník zůstává nedostupný nebo už o odpověď nestojí?
- Jak poznáme, že se snížil počet zapomenutých dotazů, a jak ověříme dopad na dokončené objednávky?
