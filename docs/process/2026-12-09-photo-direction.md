# Photo direction: one photo per size on a warm ground

**Date:** 8–9 Dec 2026 · **Kind:** feature (OpenSpec change [photo-direction](../../openspec/changes/photo-direction/proposal.md)) · **Branch:** `feature/photo-direction` · **Decision:** [DD-67](../design-decisions.md)

## Goal

Felix brought the first test photos of Nikita's bouquets and shop (8 Dec) with an idea: make our own backgrounds, a soft beige gradient "like Interflora and other big websites", with the bouquet cut out onto it. The goal was to find out what is wrong with the batch, what to fix before the first real batch, and what the shop needs in order to show the photos well.

## Inputs

- Two drafts: a cutout of a bouquet with an arm holding it (transparent PNG, 4160 × 6240), and a landscape photo of her workshop shelf with the featured bouquet. Later: two photos on a kraft-paper backdrop, and a doorway photo of Nikita holding a bouquet.
- The competitor analysis (`ref/competitor/`): the big shops put every product on one uniform ground.
- P6 ("The photos are the product"): 42 % try to judge size from images (Baymard); same light, angle and background across the range.
- The brand palette and its contrast table; DD-05 (what each photo shows), DD-26 (the skeleton wave), DD-56 (the hero follows "Månedens buket").
- The code: `photo.tsx`, `hero.ts`, the occasion page and order form, `occasion_photos` in the database.

## Options

**Cutout or not.**
- Cutout on a brand gradient (Felix's idea).
- Crop inside the kraft backdrop with no cutout. Claude found that one of the backdrop photos had enough paper for a clean 4:5 crop, and suggested this as the cheaper route. *Rejected by Felix:* it has charm, but the uneven shadows look unprofessional, and Nikita cares that every flower shows.
- Who cuts out: Nikita (she will not learn masking, and edges are where a sloppy cutout shows) or Felix as a service. *Felix as a service.*

**The ground.** Drawn in Figma under V0.6, each with the same cutout:
- 0, Paper → Linen (what the first mockup used): pink-grey, cold against the warm palette. Felix: "the cool beige doesn't fit... it's rather warm and earthy".
- A, B, C: Paper mixed with Sand (light, deeper, radial). Claude's reasoning was "no new colours". Felix rejected all three: one end is the page's own Paper, so the photo does not read as a surface of its own, and he could not "confidently choose any of them".
- D (Paper + 20–40 % Sand, greys out to taupe), E (oat, #ECE3D7 → #DCCCB8), F (kraft, #E3D3BD → #CBB597). Felix: D least, F most.

**A token or not.** Felix asked whether there is enough support for a new design token just for the cards. Claude's answer: not as a palette colour (F is baked into the photos and never needs CSS for them), but yes as one role token for the frame while it waits, or every photo flashes the old Linen first. Evidence grade C, *opinion*.

**"Foto kommer".** Felix asked whether it makes sense for a card that *has* a photo to look the same as one that has none while loading. Reading the code showed the problem the other way round: a card with no photo ran the wave forever. Three still versions were drawn: A text only, B a Phosphor tulip plus text, C the logo's ginkgo leaf plus text (breaks the rule that the leaf alone is the favicon). Claude recommended B, Felix chose B.

**The hero.** The workshop shelf with the featured bouquet, or the doorway photo. Felix: the doorway is better for "Besøg Nikita" (DD-05 already asked for her in front of her shop), and the shelf is the hero. Felix also asked for a dedicated hero photo per featured bouquet, plus one photo per size.

## Dead ends and changes of mind

- **"Bouquet at 70–75 % of the height."** Claude's first post-editing advice was to fit each bouquet to a share of the frame. Claude corrected it the same day: fitting each one makes Lille and Stor look the same size, the opposite of the goal. The rule became a fixed scale: the camera on a tape mark, zoom locked, the cutout placed at 100 % in the template.
- **The yellow grade.** The shelf photo had a lemon-yellow cast (blue channel almost empty: shop light plus white balance). Claude first only described the fixes. Felix pointed that out, and Claude applied a preview grade to the hero (Yellow hue about -10 towards orange, saturation -50; reds separated; the dark bottom edge lifted). It is a preview only; Felix makes the real edit from raw. Lesson: say "cosy" with light falloff and a saturation hierarchy (flowers most saturated), not with more yellow.
- **Linen as the photo frame** was the first assumption in the gradient comparison. Felix found it cold. Measuring it showed Linen leans pink-grey, while Paper and Sand lean yellow-brown.
- **Two partial unique indexes** were planned for the database (one main per size, one hero per bouquet). Postgres refused them: a new enum value cannot be used in the transaction that adds it, and Drizzle runs pending migrations in one transaction. A plain unique rule with `NULLS NOT DISTINCT` plus a check constraint does the same job. Recorded in design D1.
- **The contrast check on the top colour only** (design D5) passed the Sand icon at 3.8:1. Checking the bottom too showed 2.8:1, below 3:1, so the icon must stay centred. The table now checks top, middle and bottom.

## Decisions

Each is in [DD-67](../design-decisions.md) with its principle:
- one photo per size, cards show Mellem (P6);
- cutouts on ground F at a fixed scale, through the Figma template (P6; the colour is *opinion*);
- `--photo-ground` as one role token (P7: the frame wears the photo's colour, so nothing flashes; *opinion*, grade C);
- "Foto kommer" B, still; the wave only while a photo loads (P9, DD-07, DD-26's own test);
- a Forside photo per bouquet, then Mellem, then Nikita (amends DD-56);
- four back-office slots, Mellem first (*opinion* on the order, Polaris media slots).

Built during the build, not planned:
- The occasion page's skeleton has no photo but is loading, so `Photo` got a `pending` prop (wave, no text).
- A photo that fails to load stops the wave too.
- `photoFor` falls back to Lille, then Stor, when Mellem is missing, so the page shows the same photo as the card (design D3 had this; the spec now says it).

## Checked

- Backend: 251 tests, including the database rules (one main per size, a main needs a size, one hero and never with a size) and the four slots (upload, replace, delete, 404, 400 for an unknown slot).
- Frontend: unit tests for the photo state, `photoFor` and `heroPhoto` (59 in all).
- Browser, 390 px, with and without reduced motion: no photo = still, with the tulip and text; loading = wave (none with reduced motion); loaded = no wave.
- Browser, with a temporary Stor photo in the local database: Stor shows its own photo, Lille keeps Mellem's, and the frame stays 358 × 447.5 at 390 px and 644 × 805 at 1280 px. The cart line keeps the size's photo. The test row was deleted afterwards.
- e2e: a new test that the photo frame does not move on a size change and the cart line shows the page's photo (it works with any data, so it runs in CI). Full run: 30 passed, 1 skipped (back-office sign-in, no owner login set).
- The hero, with the graded shelf photo as a temporary Forside photo: [1280 px](../design/implemented/2026-12-09-hero-photo-1280.png) and [390 px](../design/implemented/2026-12-09-hero-photo-390.png). Removed afterwards.

## Open questions

- **The desktop hero crop.** On the phone the 4:5 shelf photo shows whole. At 1280 px the band is about 3.5:1, and the centred crop keeps only the middle strip of the bouquet. Options for Felix: a Forside photo shot or cropped wide for desktop, a taller band, or a crop anchored higher. Not changed, as the change asked.
- **Does F read as professional** next to the Paper page, and does a grid of kraft cards shift the 60/30/10 balance too warm? Judge on a full grid in Figma, then in the usability test.
- **The size test (P6):** do people estimate Lille and Stor within one size from the photos?
- **The cutout service** after hand-over: how photos reach Felix, how fast, and whether it is paid (in the hand-over sheet).
- **Nikita twice on the front page** (doorway hero idea, then "Besøg Nikita") is gone now that the shelf is the hero; if a Forside photo ever shows her, raise it again.
