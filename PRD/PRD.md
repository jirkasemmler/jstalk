# PRD · Od příchozího hovoru k vyřešenému dotazu

Pracovní verze 0.2 · 19. prosince 2026

## 1. Vznik a životní cyklus případu

V malém e-shopu s nábytkem na míru jeden tým radí s výběrem a řeší stávající objednávky. Zákazník se před nákupem nedovolá, zkouší to znovu a po rozhovoru může ještě čekat, až prodejce získá potřebné podklady. Pracovník potřebuje na jednom místě vidět, co se zatím stalo, co zákazník potřebuje a kdo má udělat další krok do kdy.

**Příchozím hovorem k nové potřebě zákazníka vzniká případ.** Případ zůstává v systému i po ukončení hovoru. Každý další kontakt nebo získaný podklad může změnit jeho stav a další postup. Celý případ může vyřešit jeden pracovník během jedné směny.

U prodejce Meble Furnio odhalila kontrola přibližně 800 příchozích hovorů 37 nedostatečně vyřízených. Část se v historii jevila jako přijatá. Naší hypotézou je, že tým může ztratit přehled o nevyřízeném dotazu i po navázání kontaktu. [Případová studie Meble Furnio](https://www.cloudtalk.io/customer-stories/meble-furnio/)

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

## Pravidla pro práci s případem

1. Jeden případ představuje jednu potřebu zákazníka. Opakované pokusy vyřešit stejný dotaz patří do jeho historie. Jeden zákazník může mít více různých potřeb.
2. Každý otevřený případ má právě jednoho vlastníka, konkrétní další krok a termín.
3. Neúspěšné volání zachová dosavadního vlastníka i získané podklady. Uskutečněný rozhovor může dotaz vyřešit nebo vytvořit další závazek.
4. Vlastník může požádat kolegu o převzetí. Odpovědnost přechází až po potvrzení kolegou. Přechází s ní historie, další krok a původní termín.
5. Dokud kolega převzetí nepotvrdí, vedoucí směny vidí čekající předání i současného vlastníka. Samotný konec směny případ neuzavírá.

## K doplnění při další definici PRD

- Vzniká případ při každém novém příchozím hovoru, nebo až při prvním zmeškaném hovoru k dané potřebě?
- Jak určíme prvního vlastníka a termín, když hovor nikdo nezvedl?
- Jak přiřadíme další kontakt ke správnému případu, zejména když volající nezanechal vzkaz?
- Jak odlišíme interní termín dalšího kroku od času slíbeného zákazníkovi?
- Co má vedoucí udělat, když kolega převzetí odmítne nebo vlastníkovi skončí směna před potvrzením?
- Podle čeho lze případ uzavřít, když zákazník zůstává nedostupný nebo už o odpověď nestojí?
- Jak poznáme, že se snížil počet zapomenutých dotazů, a jak ověříme dopad na dokončené objednávky?
