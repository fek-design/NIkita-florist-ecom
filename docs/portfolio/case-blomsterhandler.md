> **Til Felix, slettes før udgivelse.** Udkast 6. dec. 2026, skrevet til en interviewer og til din portfolio. Tallene er målt 6. dec. og skal tjekkes igen inden fredag. Butikken er nævnt ved navn, fordi skærmbillederne alligevel viser logoet. **Spørg Nikita mandag**, før noget bliver offentligt: må butikken nævnes, må skærmbilleder med logo og navn vises, må hendes måde at arbejde på beskrives, og må priserne stå der? Kilderne til hver påstand står i [decision-sheet.md](../decision-sheet.md) og [portfolio-case-export.md](../portfolio-case-export.md).

---

# Fra opslagstavle til webshop

**En skræddersyet webshop til en lokal blomsterbinder, designet ud fra hvordan hun faktisk arbejder.**

[BILLEDE: FORSIDEN OG EN ANLEDNINGSSIDE PÅ TO TELEFONER, SIDE OM SIDE]

| | |
|---|---|
| **Kunde** | Nikita Nielsen, uddannet blomsterdekoratør med værksted i Tuse ved Holbæk |
| **Min rolle** | UX/UI-design, research, brand, art direction og ledelse af udviklingen |
| **Periode** | 6 uger, november–december 2026 |
| **Værktøjer** | Figma, Next.js, Fastify, PostgreSQL, Stripe, GitHub, Claude (AI) |
| **Leverance** | Webshop, bagkontor, printede ordresedler, mails og en overdragelsespakke |

---

## Udfordringen

Nikita sælger i dag kun via Facebook, Instagram og telefonen. Kunden ringer, fortæller hvad buketten er til, og hvad den må koste, og så binder hun den. Hun sagde selv, at hun har for travlt til at drive en webshop.

Opgaven var derfor ikke bare "lav en webshop". En webshop skal kunne tage imod bestillinger og betaling uden hende, og den må ikke tage mere af hendes tid end de telefonopkald, den erstatter.

## Indsigten: hun arbejder på papir

I uge tre fortalte hun noget, der vendte hele bagkontoret om. Hendes ordrer hænger som papirsedler på en opslagstavle. Teknik er et middel for hende, ikke noget hun nyder, og mindre tid foran en skærm betyder mere tid med blomsterne.

Min første version af bagkontoret var en app, hvor hun skulle trykke ordrer igennem på telefonen. Den passede ikke til hende, så jeg designede den om:

- **Hver ordre bliver til en seddel** i kvitteringsformat, der printer af sig selv på en bonprinter, ligesom i et køkken.
- **Opslagstavlen er status.** Hænger sedlen der, skal ordren laves. Er den taget ned, er den færdig. Der er ingen statusknapper at trykke på.
- **Et morgenark** printer kl. 06.30 med dagens leveringer og afhentninger, sorteret efter postnummer og tidspunkt.

[BILLEDE: BAGKONTORET V1 OG V2 SIDE OM SIDE, FØR OG EFTER INDSIGTEN OM PAPIR]
[BILLEDE: ORDRESEDDEL OG MORGENARK PÅ 80 MM PAPIR]

*Det jeg tager med: spørg til den nuværende arbejdsgang allerede i uge ét, ikke kun til ønskerne.*

## Sådan arbejdede jeg

### Tolv principper før første skærm

Før jeg tegnede noget, skrev jeg tolv designprincipper ned, fx "mobil først, bygget til Instagrams browser", "leveringsdatoen kommer først", "ingen overraskende omkostninger" og "betal som danskere betaler". Hvert princip har sin dokumentation og en evidensgrad: A for lovgivning og officielle tal, B for anerkendt forskning som Baymard og Nielsen Norman Group, og C for vores egne antagelser, der skal testes.

Siden da peger hver eneste designbeslutning på et princip, en designlov eller et testresultat. Ellers er den markeret som *holdning*. Projektet har 58 designbeslutninger og 18 tekniske beslutninger, hver med det fravalgte og en plan for, hvordan den testes.

### Jeg designer, AI bygger

Jeg tegnede forsiden selv i Figma. Resten af skærmene lavede jeg som ét samlet hi-fi-sæt, hvor hvert element følger et dokumenteret mønster fra Baymard, Nielsen Norman Group, Shopify Polaris eller min konkurrentanalyse. Det, der ikke havde en kilde, blev markeret med et gult "Forslag"-mærke, så jeg kunne tage stilling til det.

Koden blev skrevet af Claude, en AI, efter faste regler, jeg satte op fra dag ét:

- Ingen ny funktion uden først at undersøge problemet med mig og skrive en kort plan (OpenSpec).
- Én git-branch pr. opgave. AI committer, men jeg pusher og merger, og kun når de automatiske tjek er grønne.
- Hver beslutning skrives ned, mens den bliver taget, også blindgyderne.

Det betød, at jeg brugte min tid på det, der kræver et menneske: at forstå kunden, prioritere og vælge mellem løsninger. Og jeg kan forklare, hvorfor hver skærm ser ud, som den gør.

[BILLEDE: FIGMA-SIDEN MED HI-FI-SÆTTET OG DE GULE FORSLAG-MÆRKER]

### Et brand fra butikken, ikke fra en skabelon

Jeg tegnede logoet ud fra butikkens identitet: navnet i Ancizar Serif, et ginkgoblad og en cirkel. Paletten byggede jeg på Nikitas forkærlighed for papir: papirhvid bund og dæmpede jordfarver i forholdet 60/30/10, så blomsterne bærer farven. Hver farvekombination er beregnet mod WCAG AA, og skrifterne ligger på shoppens egen server (76,9 KB i alt), så ingen besøgendes IP-adresse sendes til Google.

[BILLEDE: BRANDBOARD MED LOGO, PALET OG KONTRASTTABEL]

## Udvalgte beslutninger

**Leveringsprisen vises på produktsiden, ikke på forsiden.** Princippet siger, at prisen skal vises, før man vælger. Jeg valgte at lade kunden forelske sig i buketten først og vise leveringsprisen, så snart et postnummer er tastet ind, altså før kurven. Det er en bevidst afvejning, og den står i loggen med en usability-opgave, der skal teste den.

**Afhentning i et timeinterval, kunden selv vælger.** Ingen skal vente en hel eftermiddag, og Nikita skal aldrig sende en "klar til afhentning"-besked. Om morgenen får kunden automatisk en mail med tid og sted.

**Telefonbestillinger registreres som i en kasse.** Det er inspireret af restaurantkasser: type, anledning, størrelse, tidspunkt, navn. På cirka ti sekunder tæller ordren med i dagens kapacitet og får samme seddel som en webordre.

**Log ind med Face ID.** En passkey er ét tryk og tæller som to faktorer (NIST). Reserven er adgangskode plus en kode på mail, fordi SMS både koster penge og er den svageste løsning.

**En hjælpeside, der indsnævres, mens man skriver.** Min idé byggede på, at almindelige mennesker ikke kender Ctrl+F, og at telefoner slet ikke har det. Søger man på "penge tilbage", finder den fortrydelsesret, reklamation og aflysning.

[BILLEDE: HJÆLPESIDEN MED SØGNINGEN "LEVERING" OG TILSTANDEN UDEN TRÆFFERE]

## Det færdige produkt

- **Webshop:** forside, anledninger i tre størrelser, kurv, kassen med Stripe (MobilePay og kort), ordrebekræftelse på mail med de vigtigste vilkår, handelsbetingelser, privatlivspolitik og en hjælpeside.
- **Bagkontor på telefonen:** dagens ordrer, telefonbestillinger, anledninger med fotos taget på værkstedet, leveringsområde, kapacitet, lukkedage og butiksoplysninger.
- **Papir:** ordresedler, morgenark og et månedligt salgsoverblik på mail.
- **Automatik:** mails med genforsøg, morgenjob og krypteret natlig backup.

[BILLEDE: KASSEN PÅ TELEFON]
[BILLEDE: BAGKONTORET "I DAG" OG "NY ORDRE"]

## Kvalitet, målt og ikke påstået

- **310 automatiske test:** 244 i backend, 42 i frontend og 24 end-to-end-test på en telefonskærm. Unit- og integrationstestene var alle grønne 6. dec.
- **Hvert push tjekkes automatisk:** sikkerhedsaudit af pakker, lint, formatering, typer, test og build.
- **Betalingen er testet:** en testordre går fra kurv til betalt, og afviste eller afbrudte betalinger efterlader ingen betalt ordre.
- **Kontrast:** alle tekstfarver består WCAG AA, fx 13,0:1 for brødtekst og 5,1:1 for de dæmpede tekster.
- **Sikkerhed:** passkeys, kodelås mod gætteri, der ikke kan bruges til at låse ejeren ude, og Stripe-webhooks verificeret med signatur.

*Ikke målt endnu: Lighthouse og automatisk tilgængelighedstest kommer i hærdningsugen.*

## Hvad jeg lærte

- **Spørg til hverdagen, ikke kun til ønskerne.** Indsigten om papir kom i uge tre og gjorde en hel version overflødig.
- **Dokumentation er et designværktøj.** Fordi alt står i loggen, kunne jeg rulle to layouts tilbage samme dag uden at miste, hvorfor de blev prøvet.
- **AI er hurtig, men skal styres.** Den bedste brug var at lade den bygge og undersøge, mens jeg bestemte. Da jeg byggede tre sider uden at tegne dem først, kunne det ses på detaljerne. Nu tegnes alt i Figma først.

## Status og næste skridt

Shoppen kører på produktion, men er tom indtil fotodagen hos Nikita, og betalingen er i testtilstand. Næste skridt er hendes egne fotos, en usability-test med 3–5 personer og overdragelsen med en guide, så hun kan gå live, når hun har tid.

[BILLEDE: NIKITA I VÆRKSTEDET, KUN MED HENDES TILLADELSE]
