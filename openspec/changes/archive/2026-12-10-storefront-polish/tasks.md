# Tasks

## 1. Front page (frame S1 v0.4)

- [x] 1.1 Read frame 198:3 with `get_design_context` and note its values in the process note. Hero `Photo` changes to 4:5 and the occasion cards to 4:5; verify at 390 px in the dev server that nothing shifts while photos load
- [x] 1.2 Featured block order: "Månedens buket", name, "Se fra", then the shop sentence as the Sand meta-role `<h1>`; the e2e home test asserts the order and that the page still has exactly one h1
- [x] 1.3 `ClockIcon` (Phosphor Light path from 199:189) in `icons.tsx`. In "Besøg Nikita", the address, phone and opening hours become footer-style 48 px rows and the phone leaves the story text; e2e: the phone row is a `tel:` link and the address row opens the map

## 2. Footer from 600 px

- [x] 2.1 Read frame 199:191; at ≥600 px, the logo is sized to the Kontakt block's height, and the CVR, links and payment span full width under the Linen line. Verify at 600, 768 and 1280 px; the phone footer is unchanged at 390 px

## 3. Occasion page (frames S4 v0.4, S4-kalender)

- [x] 3.1 Size line shows only the size text; the unit or e2e check reads "ca. 45 cm høj …" without "Mellem:"
- [x] 3.2 `monthGrid(year, month)` in `lib/dates.ts` with unit tests: a month starting on Monday and one on Sunday, February in a leap year, and December to January
- [x] 3.3 `date-calendar.tsx` built to frame 199:241, with all of:
  - the dialog with "Vælg dag" and the X;
  - 44 px month buttons, with the limits from design decision 2;
  - the weekday row;
  - struck-through unavailable days, today underlined, the chosen day in Ink;
  - the note built from the delivery weekdays (or the opening days for pickup).

  It replaces the select in `order-form.tsx`. Verify in the dev server at 390×664 that choosing a day updates "Anden dato" and the slots
- [x] 3.4 Keyboard and screen reader (10 Dec: the keyboard path is covered by the e2e test "Anden dato opens a calendar that works by keyboard"; the accessible names were read from the accessibility tree: a closed day reads "torsdag 10. december, i dag, kan ikke vælges", an open one "lørdag 12. december". VoiceOver itself only runs on Felix's Mac, so that spot check moved to the roadmap's carried-over table):
  - focus on open; arrows and Page Up/Down; Enter or Space chooses; Escape and X close; focus returns to "Anden dato";
  - an e2e test runs the whole path by keyboard;
  - VoiceOver spot check of a disabled day's name and of today.
- [x] 3.5 e2e helpers:
  - `pickSomeDay` uses the calendar;
  - `chooseDelivery` picks the first quick choice that is a date.

  Run `npm run test:e2e` on a weekend date (today, Sunday 6 Dec) and confirm the three weekend failures are gone

## 4. Legal and help pages (frames S9, S10, S11, S11b, S11c)

- [x] 4.1 Read frames 199:302 and 199:380, then match `legal-page.module.css`: heading, "Gælder fra", the "Det vigtigste" box, "Indhold" as 44 px underlined links, padding 24/16/64 and gap 40. Verify both pages at 390 px against the frames
- [x] 4.2 Read frames 200:451, 200:554 and 200:664, then make these changes on the help page:
  - only the first "Mest spurgt" answer is open;
  - field, groups and the Linen no-match box are styled to the frames.

  The unit or e2e check covers the first answer open and the second closed, and that a filter shows its matches open

## 5. Checks and docs

- [x] 5.1 `npm run lint`, `npm run typecheck`, `npm test`, `npm run format:check`, `npm run build` and `npm run test:e2e` pass. Accessibility spot check: headings in order, focus visible, and contrast of the Sand meta line on Paper from `ref/brand/contrast.md`
- [x] 5.2 Screenshots at 390 px (front page, occasion page with the calendar open, terms, privacy, help, help with no match) and 768 px (footer) in `docs/design/implemented/`, each set beside its frame
- [x] 5.3 Decision-log entries from DD-59 on:
  - the front page polish (crop, order, visit rows);
  - the tablet footer with the line kept;
  - the size line;
  - the brand calendar;
  - the first help answer open (approved proposal).

  Each cites Felix's 6 Dec approval and its principle. Write the process note, and link it from this design.md

## 6. Desktop layout (v0.5, added 6 Dec)

- [x] 6.1 Figma frames "S4 Anledning desktop 1280 v0.5" and "S1 + S3 kort desktop 1280 v0.5" in the V0.4 section, from Felix's choice (product page and card grids; photo 7 / choices 5, sticky)
- [x] 6.2 From 1024 px the occasion page splits 7fr/5fr with a sticky photo, and the card grids on `/` and `/anledninger` show four on a row; e2e at 1280 checks the heading beside the photo and the four cards on one row; screenshots at 1280 and 1024 px
- [x] 6.3 DD-64 (logged as a change of mind from DD-29 and DD-31) and the process note's addendum

## Workflow follow-up

- `docs/archive-legal-and-help-pages` is merged into `DevEnv` first; this branch is stacked on it.
- Felix pushes `feature/storefront-polish` and merges through a PR once CI is green.
- Archive the change after the merge.
