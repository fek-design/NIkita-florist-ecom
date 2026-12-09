# Storefront polish (V0.4)

Change: [openspec/changes/storefront-polish](../../openspec/changes/storefront-polish/proposal.md)

## Goal

Build Felix's V0.4 corrections to the live storefront exactly as drawn. He reviewed the site on 5 Dec, drew the corrections in Figma, and approved every frame on 6 Dec, before the photo day (7 Dec) and the hand-over (9 Dec).

## Inputs

- Figma file "Nikita", page 110:87, section "V0.4 · Polering 5. dec." (198:2). Frames and the values read from them with `get_design_context`:
  - **S1 (198:3).**
    - Hero 402×503 (4:5).
    - Featured block: padding 16/16/24, gap 8. Label 14 Inter Regular Ink; name 24 Ancizar Bold; button 48 Ink; sentence 14 Sand; Linen line.
    - Occasions: padding 8/16/32. Visit: padding 24/16/32, gap 16.
    - Photo 168×227. Story 14/150 % Ink. Fact rows 48 px, icon 24, gap 12, Linen lines.
  - **Footer from 600 px (199:191).**
    - Padding 48/32/32; top row gap 32; logo 286×250; Kontakt block with gap 20.
    - Legal block across with a Linen top line and padding 16.
  - **S4-kalender (199:241).**
    - Paper, 1 px Sand border, radius 4, padding 8/16/16, gap 8.
    - Header and month rows 44 px; month buttons 44 px with Sand border.
    - Weekdays 14 px in 32 px rows; days 16 px in 44 px cells.
    - Unavailable days at Ink 45 % with strike-through; today semibold and underlined; chosen day Ink with Paper semibold.
    - Note 14/150 %.
  - **S9/S10 (199:302, 199:380).**
    - Padding 24/16/64, gap 40. Heading 32; "Gælder fra" 14 Ink.
    - Linen box with Sand border.
    - Contents title, then 44 px underlined Sand links, numbered in the text; sections with gap 16.
  - **S11/S11b/S11c (200:451, 200:554, 200:664).** Gap 32; rows closed in by Linen lines; first answer open; matches open; Linen no-match box.
- The code as built on 5 Dec, and the storefront spec after the legal-and-help-pages archive.
- The rule for Felix's frames: build exactly; only font sizes and spacing may be adjusted; anything else is raised.

## What was built, and where I departed from the frame

- **Front page.**
  - Built as drawn. The label "Månedens buket" had been uppercase Sand semibold since v2. The frame draws it as 14 px Ink regular, so I followed the frame (DD-59).
  - The shop sentence stays the h1 but now comes after the h2 in the source. I chose this over moving it with CSS, to keep the reading order the same as the visual order.
  - The accessibility tree reads label, name, button, sentence. VoiceOver itself is for Felix to try (below).
- **Footer.**
  - The frame's 286×250 logo pushed the email address onto two lines at 600 px; it was found when built.
  - Below about 680 px the logo is capped at 36 % of the screen. This is a size adjustment, which the rule allows.
  - The logo's height is computed from the Kontakt block's parts, not measured with script, so it never waits for layout. It measured 240 px against the block's 240 px at 768 and 1280.
  - The frame's single payment sentence was not copied: the built secure-payment row (DD-33) stays, without its own line, under the one line Felix asked to keep.
- **Calendar.**
  - Built in the repo: a pure `monthGrid` in `lib/dates.ts` with unit tests, and `date-calendar.tsx`.
  - Options weighed: a date-picker library (rejected: a new dependency and its styles to fight, for one 6×7 grid); the native date input (rejected: cannot strike out days or carry the note); an inline panel (rejected: not what Felix drew).
  - Built as a popup positioned under the day row. It closes on Escape, the X, a tap outside or tabbing out, and focus returns to "Anden dato".
  - Dead end: I first gave "Anden dato" `aria-haspopup` and `aria-expanded`. The linter pointed out that a radio does not support them, so they were removed. The dialog is named "Vælg dag" and takes focus when it opens, which announces it.
  - The weekday note reads the settings. For pickup it reads the opening days, which is my wording and a proposal for Felix.
- **Size line.** Only the size text. Today's seed text is "Mellem buket"; Nikita's real texts come after Monday.
- **Legal and help.**
  - Contents and sections are numbered in the text, so a link and its section show the same number. "Gælder fra" is in Ink.
  - The summary bullets keep a hanging indent, so wrapped lines align with the text. The frame types "•" into the text, which wraps back to the edge. This is a spacing adjustment.
  - Help: only the first answer is open (an approved proposal), groups are closed in by lines, and the no-match box leads in semibold.
- **The weekend e2e failure** (found 5 Dec) is fixed in the same change.
  - `chooseDelivery` clicked the first radio in the day row, which at the weekend is "Anden dato".
  - It now opens the calendar and chooses there when needed, and the keyboard test chooses in the calendar by keyboard.
  - All storefront tests pass on Sunday 6 Dec.

## How it was checked

- `npm run lint`, `typecheck`, `format:check` and `build` are clean. Unit and integration tests: 50 frontend, 244 backend.
- `npm run test:e2e`: 27 passed and 1 skipped (owner sign-in, needs the local owner's details), run on a Sunday.
- New e2e tests:
  - the front page order and single h1;
  - the visit rows;
  - the calendar by keyboard (arrow by a week, Page Down, Enter, focus back, Escape);
  - the size line;
  - the first help answer open, and matches open.
- Screenshots at 390 px from the dev server, compared side by side with each frame. Footer at 600, 768 and 1280 px.
- Contrast:
  - Sand on Paper is 5.09:1 (brand contrast table), so the h1 line passes.
  - Struck-through days are faded to 45 % Ink as drawn, below 4.5:1. Disabled controls are exempt from WCAG 1.4.3, and the strike-through and the accessible name ("kan ikke vælges") carry the meaning.
- The calendar's accessibility tree was checked with Playwright: dialog "Vælg dag", grid "December 2026", day names such as "søndag 6. december, i dag, kan ikke vælges".

## Open questions

- **VoiceOver by hand (Felix).** I cannot run VoiceOver; task 3.4 stays open until Felix has tried:
  - the calendar (a struck-through day, today, choosing a day);
  - the front page's h1 coming after the bouquet name.
- **The pickup note wording** "Butikken har åbent …" is a proposal.
- **Desktop (≥1024 px)** inherits the tablet rules; no frame covers it.

## Added the same day: desktop layout (v0.5)

- **Why.** After seeing the polished pages, Felix found the desktop product photo "just too big compared to the other options we can have". It was about 1130 × 1410 px at 1280, which is taller than a laptop screen.
- **Options put to him.** Scope: product page and card grids (my recommendation), product page only, or the front-page hero as well. Split: 7/5 with the photo staying in view (my recommendation), half and half, or 7/5 with the photo scrolling. He chose the recommended pair.
- **Honest history.** Side by side was rejected on 27 Nov (DD-29), and DD-31 left the big photo as a known issue. This is a change of mind, now from 1024 px instead of 600. It is logged as DD-64, with the earlier entries left as they were.
- **Figma first** (Felix's standing request): two 1280 frames in the V0.4 section. "S4 Anledning desktop 1280 v0.5" was built from the v0.4 phone parts. "S1 + S3 kort desktop 1280 v0.5" has four 264 px cards and "Se alle" fitted to its text, as built from tablet up.
- **Built.**
  - The occasion page is a 7fr/5fr grid from 1024 px, and the photo column is sticky under the 72 px navbar.
  - The card grids are four columns.
  - The `sizes` hints were updated so the browser loads 648 px and 264 px images instead of full-width ones.
- **Checked.**
  - Screenshots at 1280 and 1024 px.
  - A new e2e test at 1280 checks that the heading sits right of the photo and that the four cards share one row.
  - The phone e2e suite is unchanged and passes.
- **Open.**
  - The photo (810 px) is still a little taller than a 1280 × 800 screen under the navbar, so the sticky photo only shows its effect when the choices grow (card, wishes, calendar).
  - Capping the photo's height would crop the 4:5 shape. That is left to Felix and the laptop test.
