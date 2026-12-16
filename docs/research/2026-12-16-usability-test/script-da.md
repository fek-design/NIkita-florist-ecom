# One-person test, 20 minutes: script

**For:** Felix, as the facilitator, with one participant on 17 or 18 Dec. This is a shortened version of the [full kit](../2026-12-10-usability-test/script-da.md). Each task tests one story in the report; the story is in brackets. Text in quote boxes is read aloud in Danish, word for word. Notes in italics are for you only. Fill in the [note sheet](note-sheet.md) as you go.

**Rules:** do not help and do not explain. If they ask: *"Hvad ville du gøre, hvis jeg ikke var her?"* If they go quiet: *"Hvad tænker du nu?"* If they are stuck for 2 minutes: note F and say *"Tak, det er rigtig nyttigt. Lad os tage den næste."* Never say "rigtigt" or "forkert".

## Before they arrive (10 min)

- [ ] The live preview opens on your phone: https://nikita-florist-frontend.vercel.app/
- [ ] On an occasion page, choose Lille and check that the line in the photo says which size it shows ("Billedet viser …"). If it is missing, the preview is behind DevEnv: test T3 by the question alone and note it.
- [ ] A laptop with the same page open in a private window, if you have one (part 4).
- [ ] The paper card from part 3 printed or written out, and the [note sheet](note-sheet.md) printed. The SUS form is no longer used (part 3).
- [ ] The participant uses **their own phone** in a private tab. Do not clear their saved email addresses: whether the browser fills them in is one of the things being tested.
- [ ] A stopwatch.

## Part 1: Welcome and consent (2 min)

> Tak fordi du vil hjælpe. Jeg har lavet en webshop til en blomsterbinder i Tuse, og jeg vil gerne se, hvordan den virker for et rigtigt menneske.
>
> Det er siden, vi tester, ikke dig. Du kan ikke gøre noget forkert. Hvis noget er svært, er det præcis det, jeg skal vide.
>
> Tænk gerne højt: sig, hvad du kigger efter, og hvad der undrer dig. Jeg svarer ikke på spørgsmål undervejs, men vi kan snakke om det hele bagefter.
>
> Det er en testbutik. Du betaler med et testkort, og der bliver ikke trukket penge.
>
> Jeg tager noter, men dit navn kommer ikke med nogen steder. Må jeg citere det, du siger, uden navn?

*Note yes or no. Then one warm-up question:*

> Hvornår har du sidst købt blomster, og hvordan gjorde du det?

## Part 2: Tasks on their phone (about 12 min)

After each task, ask:

> På en skala fra 1 til 7, hvor 1 er meget svært og 7 er meget let: hvor let eller svært var det?

### T1. Månedens buket (2 min) [report chapter 3: occasions and price tiers]

> Butikken har en buket, den anbefaler i denne måned. Find ud af, hvilken det er, og hvad den koster.

*Success: names the bouquet and a price. Note where they look first.*

### T2. A gift with delivery, paid (7 min) [report 5.1: the email checked three times, DD-25]

> Din moster i Holbæk har fødselsdag på lørdag. Send hende en buket til omkring 300 kroner. Den skal bringes ud, og der skal stå en kort hilsen på kortet. Gør det helt færdigt, også betalingen.

*Hand over the card:*

| Til (modtager) | Fra (dig) |
|---|---|
| Inge Hansen, Smedelundsgade 1, 4300 Holbæk | Dit eget navn og telefonnummer, og e-mailen test@example.com |
| Kort: "Tillykke med dagen. Kærlig hilsen" | Kort: 4242 4242 4242 4242, 12/34, 123 |

*The one thing to watch closely: how "Gentag e-mail" gets filled. Tick one on the note sheet:*
- *typed by hand,*
- *pasted from the first field,*
- *filled by the browser or the phone (an address appears without typing; it may be their own address, not test@example.com),*
- *left empty or wrong, and the error message stopped them.*

*Also note: time from the first checkout field to "Betal" (stopwatch), and whether they say anything about the email fields.*

### T3. What will you receive? (2 min) [report 6.1: the photos show the size, DD-67 and DD-75]

*Open the Fødselsdag page for them.*

> Du vil gerne give en mindre buket. Vælg den mindste størrelse.
>
> *(When Lille is chosen:)* Hvad regner du med at få? Hvor stor er den, og ligner den billedet?

*Note: do they read the line in the photo? Do they think the photo shows Lille? Any gesture for the size (hands apart, "som en vase").*

## Part 3: SUS (not used)

*Skip this part (from 16 Dec, report draft v4). A score from one person looks precise but says nothing about anyone else, so the report does not use SUS. The form stays in the folder.*

## Part 4: The same person on a laptop (3 min, if you have one) [report 5.2: the computer layout, DD-64 and DD-69]

> Til sidst det samme på en computer. Find Månedens buket, vælg en størrelse, og læg den i kurven. Du behøver ikke betale.

*Note: do they scroll back up to the photo before "Læg i kurven"? Does anything look empty or get missed on the first screen?*

## Part 5: Two questions and thanks (1 min)

> Hvad var det sværeste?
>
> Ville du stole på butikken med dine kortoplysninger? Hvorfor, eller hvorfor ikke?

> Tusind tak. Det hjælper rigtig meget.

*Straight afterwards: 10 minutes to clean up the note sheet while it is fresh. Then send it to Claude, or put it in this folder, and the synthesis is written from it.*
