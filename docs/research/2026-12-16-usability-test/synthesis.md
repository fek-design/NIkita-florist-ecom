# Synthesis: two sessions, 17 Dec 2026

**Status:** analysed once, from the recordings, so the sessions do not have to be watched again. Every finding cites a time in the recording (`57.mp4`, `20.mp4`, kept outside git) and the transcript ([P1](transcript-p1-57.md), [P2](transcript-p2-20.md)). Quotes come from automatic transcription; check one against the recording before it goes into the report.

**Method used.** Cheat sheet v2 ([da](cheatsheet-v2-da.md)), adapted on the day: both got a five-second first impression and then a purchase, but the occasion was given (P1: a Christmas bouquet; P2: flowers for her mother) rather than their own, and the follow-up questions differed (P1: the size and contact; P2: the occasions, the company and the custom amount). The session was on Felix's local build, on one Android phone, in one browser tab, P1 at 15:37 and P2 at 16:00.

## Who

| | P1 | P2 |
|---|---|---|
| Age | 57 | 20 |
| Relation | family, knows the project and Nikita | family, knows the project and Nikita |
| Device | the same Android phone, Chrome, English keyboard | the same phone and tab, after P1 |
| Reached | Stripe's page, paid with the test card | the "Betal" button; the local build did not load the next page |

## What the setup changed (read before using any finding)

1. **Family who know the project.** Both answered "where is the shop" from what they already knew ("Hos Nikita?", P1 0:57; "det er ikke en der Nikita … fordi du vidste det", P2 0:54). The five-second test says nothing about strangers.
2. **The facilitator helped.** Felix explained that the two emails must match (P1 5:42), read the test card digits (P1 7:20 to 8:29), said where to live (P2 2:33 "du bor der i Holbæk"), and explained the custom amount's minimum (P2 13:43). Each of these is marked below; a finding that needed help is not a finding about the page alone.
3. **One tab for both.** P2 started with P1's basket (a Stor Christmas bouquet with P1's wish, frames 3:20) and P1's details in the checkout form (frame 3:35): the form keeps itself in the tab's session storage (`checkout-form.tsx`, `nn-betaling`), and P1's paid order never cleared the basket because the return page failed (point 5). Felix cleared the form by hand (P2 3:38 "jeg sletter om lige"). It also means **no browser autofill was observed**: neither person had their own saved addresses on this phone.
4. **Identical stand-in photos.** Every occasion showed the same bouquet photo. P1 noticed and knew why (1:12 "de var ens … fordi de ikke er færdige endnu"); P2 drew a conclusion from it (8:33, below).
5. **The local build.** No "cm" sizes. P2's "Betal" never reached Stripe (frames 6:30 to 7:45, the dev server's "Rendering…" badge). P1 paid on Stripe, and the return to the shop went to `localhost:3000`, which a phone cannot reach (frames 9:10 to 10:10, "This site can't be reached"); the order page was never seen. Felix checked afterwards that the flow works on the Vercel preview.
6. **English keyboard.** P1 could not type "ø" (3:37 "jeg ved ikke, hvor der er en ø") and wrote "rod" for "rød".

## P1, age 57: timeline

| Time | On screen | Said or done |
|---|---|---|
| 0:00 to 0:24 | front page for five seconds | |
| 0:30 to 1:30 | first impression, phone down | "Hvad kan du købe? Buketter … til forskellige priser"; saw "den ene, der kostede 200"; "almindelige buketter"; did not see where the shop is; noticed the photos were identical; the top photo "meget lækkert … rimelig inspirerende" (1:26) |
| 1:35 to 2:20 | Jul og advent, Stor 500 kr. | scenario given: "hvis vi siger, at du skal købe en julebuket"; prices "meget fornuftigt" (2:01); "Eget beløb … så man kan selv vælge også. Det er fint nok" (2:15) |
| 2:25 to 3:15 | Afhent i butikken, Anden dato, 23 Dec, 15 to 16 | chose pickup herself, picked a day in the calendar and a slot without hesitation; "så kan jeg tage den med på vejen" (2:49) |
| 3:00 to 4:35 | "+ Tilføj et kort", "+ Ønsker til buketten" | card: "rigtig godt" (3:02); wrote the wish "gerne rød buket, gran og røde kugler" |
| 4:40 to 5:00 | "Lagt i kurven", basket, "Gå til betaling" | |
| 5:00 to 7:05 | checkout form | typed name, email and "Gentag e-mail" by hand, with several typos: "Det er meget små bogstaver" (5:54), "jeg blev ved med at skrive forkert. Er det lige meget?" (5:38); **helped**: "det skal bare være ens" |
| 7:10 to 9:05 | Stripe | **helped** with the test card; ticked "Gem mine oplysninger" (Link) by mistake and untoggled it with help (8:49); Google Wallet asked to save the card |
| 9:10 to 10:15 | "This site can't be reached", then Stripe's "Du er færdig" | the local return URL; Felix explains |
| 10:20 to 14:40 | Jul og advent, Stor selected | size question: "Nej, det siger den faktisk ikke" (10:46); "Jeg troede bare det var noget med penge" (10:06); on "ca. 50 cm" (described by Felix): "Altså i højden eller hvad?" (11:22); wants "bukettens højde" written out "for at idiotsikre det" (14:35); stems do not work as a measure because stems cost different amounts (13:24); asked whether there are round and asymmetric bouquets (12:28) |
| 14:45 to 15:40 | footer, Kontakt | with a problem she would call: "jeg var jo så gammel til, at jeg ville nok bare ringe" (15:10); found the email and tapped it (15:35, "Open with" mail apps) |
| 15:46 to 16:52 | menu, Fødselsdag | hardest part: "jeg har altid sværest ved at finde rundt i sider … fordi jeg ikke læser, hvad der står" (15:48), but this one "ret idiotsikkert … nem at manøvrere" (16:00), compared with H&M's site; "du kan næsten ikke fucke det op for dig selv" about the day, card and wishes (16:48) |

## P2, age 20: timeline

| Time | On screen | Said or done |
|---|---|---|
| 0:00 to 0:20 | front page, scrolled and tapped a bouquet within the five seconds | |
| 0:22 to 1:36 | first impression | "det lå knap nok for bladret"; "Blomsterbutikken eller sådan noget"; remembered "afhentning" and that "man kunne taste noget ind" |
| 1:38 to 2:25 | Bare fordi, Lille 200 kr. | scenario given: "blomster til mor"; chose Lille from the Mellem default; price "200 kr. det er fint", but thought flowers cost more: "Koster de ikke sådan noget 700 kr.?" (2:11) |
| 2:27 to 3:00 | Levering, postcode, I morgen | "Afhentning i butikken? Næh, det gider jeg ikke" (2:27); **helped**: told she lives in Holbæk; typed "holb" and took the suggestion "4300 Holbæk"; "Kan den allerede være der i morgen?" (2:55) |
| 3:00 to 3:30 | basket with P1's leftover bouquet | "Hvorfor bliver det så mere?" (3:07), removed it (setup, point 3) |
| 3:31 to 6:30 | checkout, P1's details already in the form | "der står mors oplysninger"; Felix cleared them; typed her own details by hand, both emails letter by letter; ticked "til en anden end mig", typed the recipient's name and street, chose "Stil den ved døren" |
| 6:30 to 7:45 | "Betal 280 kr." stalls | local build (setup, point 5) |
| 7:04 to 7:44 | | "Er det normalt, at man gentager e-mailadressen to gange? … det var lidt irriterende at skrive to gange" (7:15 to 7:35) |
| 7:46 to 9:26 | occasions, one after another | "Hvad er forskellen på f.eks. jul og advent og så fødselsdag? … Altså det er jo den samme blomst" (8:03 to 8:33); expected several bouquets to choose from inside an occasion: "i stedet for at det kun er et billede … så måske hvor man kan vælge flere buketter" (9:08 to 9:17) |
| 10:42 to 11:44 | front page, "Besøg Nikita" | asked for an "om virksomheden" page with "en eller anden historie"; when asked whether she normally reads one: "Nej, det vil man ikke normalt gøre" (11:37) |
| 12:13 to 14:10 | Kærlighed, Eget beløb | understood the custom amount; typed 100 kr.; then typed "rose" in "Postnummer eller by" ("Vi leverer ikke til rose", frame 13:10) and "25…" before 4300; **the button stayed grey with the hint "Vælg først ."** (frames 13:25 to 13:45); did not see the red "Skriv et helt beløb fra 250 kr. til 5.000 kr." until told: "Du kan ikke købe for 100 kroner" (13:43); changed to 250 |
| 14:19 to 15:21 | basket | what she remembers first: "Indtastning" (14:21): email, phone, name; then "buketterne … en masse farver" (15:12) |

## Findings by report story

**6.1, the size (strongest finding).** Neither could tell how big a bouquet is. P1 read Lille, Mellem and Stor as price levels ("noget med penge", 10:06) and said the page does not say the size (10:46). The line "Billedet viser Mellem · 350 kr." was on the photo for both and neither mentioned it. A number alone is not enough either: "ca. 50 cm" raised "i højden eller hvad?", and P1's own wording is "bukettens højde, ca. 50 cm". Stems as a measure were rejected by P1. *Hypothesis "the photo line tells the buyer the size": did not hold for these two.* The local build had no cm sizes, so the cm label itself is untested on screen.

**5.1, "Gentag e-mail".** Both typed both fields by hand; no autofill was possible in this setup (point 3). P1 made several typos in both fields and needed to be told they must match; P2 found it "lidt irriterende" and asked whether it is normal. *Hypothesis: unresolved.* The session did not show the field catching a wrong address on its own, and did not show copying or autofill; it did show the cost, an extra field that slows a slow typist and annoys a fast one.

**Chapter 3, occasions and price tiers.** P1 used the structure without friction: occasion, size, pickup, day, slot, card, wish. P2 questioned it: with the same photo on every occasion she saw no difference, and expected several bouquets to choose from inside an occasion. That is partly the stand-in photos (point 4), but the expectation of choosing between bouquets is hers, not the photo's. Price: both found the prices reasonable; P2 expected flowers to cost more (700 kr.). *Hypothesis: held for P1, challenged by P2; open until the real photos are in.*

**5.3, trust.** Neither raised doubt about paying. P1 would phone with a problem and found the phone and email in the footer. Both know the shop, so this says little about strangers. *Unresolved.*

**5.2, the laptop.** Not tested.

**What both liked, unprompted.** The day and time slots (P1 5:08 "meget fedt det der med tiden"), the card and the wishes (P1 3:02, 16:44), next-day delivery (P2 2:55).

## Problems found, with what to do

| # | Problem | Seen | Kind | Proposed action |
|---|---|---|---|---|
| 1 | With "Eget beløb" below 250 kr. and everything else chosen, the hint under the grey button reads "Vælg først ." with nothing in it; the real reason is a red line higher up | P2 13:25 to 13:45 | bug, on DevEnv too (`order-form.tsx`: `missing` is empty when only the price is invalid) | fix: name the amount rule in the hint |
| 2 | The size is not understood from Lille, Mellem, Stor or the photo line | P1 10:06, 10:46 | content | label the size as "Højde ca. 50 cm" (P1's wording) when the cm sizes go in; decision for Felix |
| 3 | One bouquet per occasion reads as "the same flower" and leaves no choice | P2 8:03 to 9:17 | design question, confounded by stand-ins | judge again with Nikita's real photos; if it remains, a design decision for Felix |
| 4 | "Gentag e-mail" costs time and patience | P1 5:38 to 6:44, P2 7:15 | design question | DD-25 with this evidence; the autofill check from cheat sheet v2 still to do |
| 5 | Below-minimum amount: the error is not seen | P2 13:43 | design | the same fix as 1 |
| 6 | A street typed into "Postnummer eller by" | P2 frame 13:10 | observation, once | watch for it; not enough to act on |
| 7 | Stripe's "Gem mine oplysninger" (Link) ticked by mistake | P1 8:49 | Stripe's page | none in the shop |

## Procedure for the next round

- A new private tab, an empty basket and no saved form for each person; ideally their own phone, so autofill can be seen.
- Let them pick their own occasion; give no scenario.
- Do not help with the form; note where they would have stopped.
- Run it on the Vercel preview, not the local build, so payment and the order page work.
- A Danish keyboard.

## What the report can claim

- Two family members, one round, after the build. Findings are what these two did.
- The size finding is the clearest: both missed it, and one read the sizes as prices.
- The custom amount bug was found by the test and is real.
- Trust, autofill and the laptop were not tested in a way that supports a claim.
