# PRD · Kdo dluží zákazníkovi odpověď?

Pracovní verze 0.1 · 19. prosince 2026

## Problém a cílový uživatel

V malém e-shopu s nábytkem na míru jeden tým radí s výběrem a řeší stávající objednávky. Když se zákazník před nákupem nedovolá, může se do dalších pokusů o spojení zapojit několik lidí. Pracovník přebírající směnu potřebuje poznat, co kupující ještě potřebuje, kdo mu odpoví a do kdy. Jinak může poptávka zapadnout nebo zákazníka zbytečně kontaktují dva kolegové.

**Cílem je dovést předprodejní dotaz od prvního zmeškaného hovoru až k odpovědi zákazníkovi a po celou dobu zachovat jasnou odpovědnost.** Hlavním okamžikem prototypu je předání rozpracovaného případu mezi směnami.

U prodejce Meble Furnio odhalila kontrola přibližně 800 příchozích hovorů 37 nedostatečně vyřízených. Část se v historii jevila jako přijatá. Ztráta slíbené odpovědi při změně směny je naše pracovní hypotéza. [Případová studie Meble Furnio](https://www.cloudtalk.io/customer-stories/meble-furnio/)

## Dohodnutá pravidla

Jeden **případ** představuje jednu potřebu zákazníka. Opakované pokusy vyřešit stejný dotaz patří do jeho historie. Jeden zákazník může mít více různých potřeb.

1. Každý otevřený případ má právě jednoho vlastníka, konkrétní další krok a termín.
2. Když zákazník volá znovu nebo tým při zpětném volání zákazníka nezastihne, případ zůstává otevřený. Odpovědnost zůstává vlastníkovi.
3. I při úspěšném spojení může vzniknout další závazek. Pokud pracovník slíbil něco ověřit, případ pokračuje až do předání odpovědi zákazníkovi.
4. Vlastník může požádat kolegu o převzetí. Odpovědnost přechází až v okamžiku, kdy kolega převzetí potvrdí. Spolu s případem přebírá historii, další krok a původní termín.
5. Dokud kolega převzetí nepotvrdí, vedoucí směny vidí čekající předání i současného vlastníka. Samotný konec směny případ neuzavírá.

## Životní cyklus

| Co sledujeme | Příklad | Význam pro tým |
| --- | --- | --- |
| Stav případu | Otevřený, vyřešený | Dlužíme zákazníkovi ještě odpověď? |
| Událost v historii | Zmeškaný příchozí hovor, nezastižen při zpětném volání, uskutečněný rozhovor | Co se skutečně stalo při kontaktu? |
| Předání odpovědnosti | Požádáno o převzetí, převzetí potvrzeno | Kdo má nyní udělat další krok? |

## Modelový průchod prototypem

Zákaznice vybírá jídelní sestavu. Ve vzkazu se ptá, zda se židle s područkami zasunou pod vybraný stůl.

| Událost | Vlastník po události | Co zbývá udělat |
| --- | --- | --- |
| Tým zmešká hovor. Případ dostává Eva. | Eva | Zavolat zákaznici do 14.00. |
| Eva volá zpět, zákaznice telefon nezvedá. | Eva | Zkusit spojení znovu do 14.30. |
| Zákaznice se dovolá. Eva slíbí ověřit rozměry a odpovědět do 16.00. | Eva | Přeměřit stůl a sdělit výsledek. |
| Evě končí směna. Požádá Petra o převzetí. | Eva | Vedoucí vidí čekající předání. Termín je stále 16.00. |
| Petr převzetí potvrdí. | Petr | Přeměřit stůl a odpovědět do 16.00. |
| Petr zákaznici sdělí výsledek a zaznamená vyřízení dotazu. | Petr jako poslední vlastník | Případ je vyřešený. Výsledek nákupu zatím neznáme. |

## K doplnění při další definici PRD

- Jak určíme prvního vlastníka a termín, když hovor nikdo nezvedl?
- Jak přiřadíme další kontakt ke správnému případu, zejména když volající nezanechal vzkaz?
- Co má vedoucí udělat, když kolega převzetí odmítne nebo vlastníkovi skončí směna před potvrzením?
- Podle čeho lze případ uzavřít, když zákazník zůstává nedostupný nebo už o odpověď nestojí?
- Jak poznáme, že se snížil počet zapomenutých dotazů, a jak ověříme dopad na dokončené objednávky?
