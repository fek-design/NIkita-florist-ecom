# The shop's own photos, 10 Dec 2026

Decision: DD-74 in [design-decisions.md](../design-decisions.md). No OpenSpec change: content and a fallback order, no new behaviour.

## Goal

Felix, 10 Dec: "replace the hero with the new hero image we made, and apply a filter to the old nikita picture we use right now and apply it in the about me, also scrap all placeholder images, and only use the one i took for products."

## Inputs

- `shelf-graded.jpg`: the Christmas bouquet on the shelf, graded during photo-direction (9 Dec) with `grade.cjs` (yellows to ochre, reds slightly calmer, a lifted lower edge, warm shadows).
- `ref/nikita.jpg`: the photo of Nikita in her doorway, used for the hero fallback and "Besøg Nikita".
- `buket.jpg`: Felix's cutout of her bouquet on the photo ground, the product stand-in since earlier today.
- The local database: one uploaded photo, the old stock `lille` picture on Bisættelse.

## What was done, and what was tried

1. **Hero.** `photos/hero.jpg` (1600 px wide). `heroPhoto` now returns the featured bouquet's own hero photo, else the shop's hero photo. The old middle step, the bouquet's product photo, is dropped: a cutout on the photo ground is made for a card. Focal point 50 % 62 % so the desktop 16:10 crop keeps the bouquet.
2. **Nikita.** The hero's grade alone changed almost nothing: it acts on yellows and reds, and her photo is cool grey winter light. Added a warm white balance first (red up 6 %, blue down 12 %, 10 % less saturation, slightly softer contrast), then the same grade. [Before, after, and the hero beside them](../design/proposals/2026-12-10-nikita-grade-before-after-hero.jpg). The old file left `stand-ins/`; both photos are hers, so they live in `public/photos/` and `lib/shop-photos.ts`, allowed on every build.
3. **Placeholders.** The stock picture in the local database was deleted (photo row and file). The only stand-in left in the code is `buket.jpg`.
4. **Dead end:** the new `/photos/` folder was not in `images.localPatterns`, so the front page threw on the dev server. Found by the first screenshot run; added the pattern.

## Checks

Typecheck, lint, 68 unit tests (hero: hero photo first, then the shop's, never the cutout), full e2e (33 passed, 1 skipped). Screenshots at [390](../design/proposals/2026-12-10-own-photos-390.png) and [1280](../design/proposals/2026-12-10-own-photos-1280.png).

## Open questions

- A production build still hides `buket.jpg` ("Foto kommer"), because one bouquet stands for six occasions. Felix decides whether it should show there before launch.
- If a stock photo was ever uploaded on the deployed preview's database, it has to be deleted there in the back office as well (only the local one was checked).
- Felix's own edit of the shelf photo from raw can replace `photos/hero.jpg` without code changes.

## Added the same evening: the caption in the product photo (DD-75)

Felix: "we add a small disclaimer text inside the product image where it will say what price point it reflects." `photoTierFor` finds the size the shown photo belongs to (the chosen one, else the fallback's, Mellem for the stand-in), and `Photo` takes an optional caption, drawn bottom left on Paper. Checked with four unit tests and an e2e test; screenshots at [390](../design/proposals/2026-12-10-photo-caption-390.png) and [1280](../design/proposals/2026-12-10-photo-caption-1280.png).
