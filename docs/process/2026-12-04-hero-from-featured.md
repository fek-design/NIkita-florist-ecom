# Hero from the featured bouquet

Change: [openspec/changes/archive/2026-12-04-hero-from-featured](../../openspec/changes/archive/2026-12-04-hero-from-featured/proposal.md)

## Goal

Take the stock hero photo off the public production site, and make the hero follow what the owner sells: the photo of "Månedens buket".

## Inputs

- Production became public on 4 Dec (first production deployment, `DevEnv` as Vercel's production branch until v1.0), with an emptied catalogue.
- `docs/design/stand-ins.md`: `hero.jpg`, `lille`, `mellem` and `stor` are marked "not publicly"; the Nikita photo may stay at launch (Felix, 2 Dec).
- DD-04 (featured bouquet and its fallback), DD-31 (hero height), DD-52 ("Skift" in Anledninger), the storefront spec ("photo areas without owner photos say that the photo is coming").

## Options considered

How the hero gets its photo:
- **The featured bouquet's main photo (chosen, Felix 4 Dec):** "it should be related to the suggested bouquet and should be easily editable". One choice drives both the hero and Månedens buket.
- A separate front-page photo in the back office: rejected, a second thing to keep in step.

Crop: Felix, "it can have autocropping": the existing centred cover crop. A focal point was rejected for now (a tool she would have to learn).

Fallback when there is no photo (three options put to Felix):
- (a) no hero, the page starts with the shop sentence: my recommendation, because the Nikita photo is already lower on the page;
- **(b) the Nikita photo: chosen by Felix**;
- (c) a brand panel with the logo on Linen.

Found while scoping: the other stock stand-ins would appear in production as soon as a bouquet without a photo is made visible. Added to the change: stand-ins only outside production builds (one guard by Vercel's environment), so previews keep pictures for testing.

## Decisions

See [design.md](../../openspec/changes/archive/2026-12-04-hero-from-featured/design.md). Hero follows her choice: DD-23 (hers to change). Fallback: Felix's call (*opinion*). No stock photos in production: CLAUDE.md override 4 and the stand-in list.

## How it will be checked

Unit tests for the hero choice and the stand-in guard; the dev server at 390 px with a photo, after Skift, and without a photo; the production front page after the merge.

## Open questions

- Whether a centred crop cuts her real photos badly: seen after photo day (7–8 Dec) and in the usability test.

## Build log (4 Dec)

- One helper picks the hero photo (`lib/hero.ts`), one guard keeps stock stand-ins out of production (`standInFor`, by `NEXT_PUBLIC_VERCEL_ENV`). The order form no longer saves a stand-in into the cart line; the cart picks one when showing, so the guard decides in one place. `hero.jpg` deleted.
- *Checked* at 390 px in the dev server: with Bisættelse chosen (it has a photo locally) the hero showed that bouquet, uncut; with nothing chosen the first bouquet (no photo) gave the Nikita photo, her face and the flowers inside the crop. The first check after changing the choice still showed Nikita: the dev server's cache, cleared in the shop by the back office's save (`vaerksted/opdater`); a restart cleared it. Unit tests for the three hero cases and both environments; lint, typecheck, 34 + 243 unit tests, 17 end-to-end tests (payment and sign-in ones skipped as usual) and the build pass.
- *Not checked here:* that Vercel sets `NEXT_PUBLIC_VERCEL_ENV` on the production build (it does by default for Next.js projects, "Automatically expose System Environment Variables"). Checked after the merge: a bouquet without a photo on production must show "Foto kommer".

