# Tasks: photo-direction

## 1. Start

- [x] 1.1 Once Felix has merged storefront-polish and security-headers, merge the latest `DevEnv` into `feature/photo-direction`, and verify `npm run typecheck` and `npm test` pass before any change.

## 2. Data and catalogue API

- [x] 2.1 Add `hero` to `photo_role` and a nullable `tier` to `occasion_photos`, with the checks and partial unique indexes from design D1. Generate the migration with `npm run db:generate -w backend`, including the backfill `tier = 'mellem'` for main photos. Verify with a schema-rules test: a second Mellem photo and a hero with a tier are both refused.
- [x] 2.2 Update the seed so placeholder photos carry a size, and verify `npm run db:seed -w backend` runs twice without duplicates. (The seed inserts no photos, so nothing to change; it still runs twice cleanly, 9 Dec.)
- [x] 2.3 Catalogue queries and routes (design D3):
  - the list entry's `mainPhoto` is Mellem first, then Lille, then Stor;
  - the list entry has a new `heroPhoto`;
  - occasion photos carry `tier`.

  Update the response schemas, and verify with route tests for the scenarios in `specs/catalog`.

## 3. Back office

- [x] 3.1 Make the upload slot-based (`?slot=lille|mellem|stor|forside`), add `DELETE …/photo/:slot`, and accept `photoAlts` on save (design D2). Verify with `admin/occasions.test.ts` cases: a slot replace deletes the old bytes, a delete empties only its slot, and a wrong slot is refused.
- [x] 3.2 Show four rows in the occasion form (Mellem, Lille, Stor, Forside), each with take or choose, a preview, alt text, and "Fjern". Empty rows say "Tom – Mellem-billedet bruges". Verify on a 390 px phone viewport in the running app: saving a Stor photo shows it on the storefront for Stor only.

## 4. Photo ground and "Foto kommer"

- [x] 4.1 Add `--photo-ground` (the gradient) to `ref/brand/tokens.css` and `frontend/src/styles/tokens.css`. Extend `ref/brand/scripts/contrast.mjs` to check Ink and Sand on #E3D3BD, then regenerate `ref/brand/contrast.md`. Verify the table shows Ink ≥ 4.5:1 and Sand ≥ 3:1.
- [x] 4.2 In `photo.tsx` and its CSS (design D6):
  - use `--photo-ground` behind every photo;
  - run the wave only while a photo loads;
  - show the still placeholder (tulip icon plus "Foto kommer") when there is no photo.

  Verify with a component test: no photo means no loading state and the text is present. Verify in the browser: no animation on a photo-less card, and the wave stops after load.
  *Done 9 Dec.* The frontend's tests run without a browser, so the state rule is a pure function (`src/lib/photo-state.ts`) with a unit test instead of a component test. The browser check (390 px, with and without reduced motion) confirmed none = still with text, loading = wave, loaded = no wave. Two cases found while building: the bouquet page's skeleton passes no photo yet is loading, so `Photo` got a `pending` prop (wave, no "Foto kommer"); a photo that fails to load now stops the wave too.

## 5. Storefront: hero, cards, size photo, cart

- [x] 5.1 `heroPhoto` uses hero, then Mellem, then Nikita (design D7). Verify with `hero.test.ts` covering all three cases.
- [x] 5.2 Add `photoFor(photos, tier)` and its unit test covering: the size's own photo, the Mellem fallback, and none.
- [x] 5.3 Add an `OccasionChoices` client wrapper that lifts `tier` out of OrderForm, so the photo follows the selected size (design D4). Verify in the running app: selecting Stor swaps the photo with no layout shift, and an occasion with only a Mellem photo keeps it.
- [x] 5.4 Cart lines store and show the size's photo via `photoFor`. Verify with the e2e flow: add Lille and the cart shows the Lille photo, with the Mellem fallback when there is none.
- [x] 5.5 Run `npm run test:e2e` and verify it passes, with the front page, occasion page and cart specs updated for the new placeholder text and icon.
  *Done 9 Dec.* No spec asserted the placeholder text, so none needed changing. New e2e test "the photo follows the size without moving, and the cart keeps it": it works with any data (own photo, Mellem fallback or stand-in), so it runs in CI without photos. Checked once against a temporary Stor row in the local database (Stor showed its own photo, and so did the cart line; Lille kept Mellem's; the frame stayed 358×447.5 at 390 px and 644×805 at 1280 px); the row was deleted afterwards. Full run: 30 passed, 1 skipped (back-office sign-in, no owner login set).

## 6. Documentation and checks

- [x] 6.1 Docs:
  - DD-67 "One photo per size on a warm ground" in `docs/design-decisions.md`: problem, success measure, decision, principles, grade, rejected options (gradients 0/A/B/C/D/E, "Foto kommer" A and C, no cutouts, Linen frame), and the test;
  - amendment lines on DD-05, DD-26 and DD-56;
  - P6 in `ref/Design-Rationale.md`;
  - the brand guide's imagery section, with the template, shooting distance and photo ground;
  - `.claude/skills/florist-brand` stays untouched; it points to the guide.

  Verify every new claim cites a principle or says *opinion*.
- [x] 6.2 Add a photo-rights row to `docs/handover.md`: Nikita's photos, owner, and Felix's cutout service. Update `docs/design/stand-ins.md` with the draft photos used in Figma. Verify with a grep that no stand-in is unlisted.
- [x] 6.3 Check the hero at 1280 px and 390 px with the graded shelf photo as a hero photo. Save screenshots to `docs/design/implemented/`. If the centred crop cuts the bouquet, raise it with Felix rather than changing it.
- [x] 6.4 Write `docs/process/2026-12-09-photo-direction.md`, covering:
  - the goal and inputs (the test photos, competitor gradients);
  - the options, including the dead ends (the "70–75 % fill" advice, corrected; the yellow grade);
  - the decisions and how they were checked;
  - open questions.

  Link it from design.md, and verify the link resolves.
  *Done 9 Dec.* 6.3 found the issue the task anticipated: at 1280 px the centred crop keeps only the middle strip of the bouquet (band about 3.5:1). Raised with Felix in DD-67 and the process note; not changed.
- [x] 6.5 Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `npm run format:check`, verify all pass, and commit.

## Workflow follow-up

- Felix pushes and merges through a pull request once CI is green.
- Archive the change after merge, and verify that `openspec/specs/` holds the updated requirements.
