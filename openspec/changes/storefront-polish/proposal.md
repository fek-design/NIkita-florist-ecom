# Proposal: storefront-polish

## Why

Felix reviewed the live storefront on 5 Dec and drew the corrections as hi-fi frames in Figma (page 110:87, section "V0.4 · Polering 5. dec."). He approved every frame on 6 Dec. The site now differs from his design in eight places: hero crop, featured order, card crop, visit facts, tablet footer, size line, date picker, and the layout of the legal and help pages. This change builds the frames exactly, before Monday's photo day (7 Dec) and the hand-over on 9 Dec.

## What Changes

- **Front page (frame S1 v0.4).**
  - The hero becomes 4:5 on the phone.
  - The "Månedens buket" group (label, name, "Se fra" button) comes directly under the hero.
  - The shop sentence ("Håndbundne buketter fra Nikitas værksted i Tuse.") moves below the group as a quiet Sand meta line. It stays the page's h1.
  - Occasion cards become 4:5, still in two columns.
- **"Besøg Nikita" (frame S1 v0.4).**
  - The address, phone and opening hours become rows like the footer's: 48 px high, icon on the left, the whole row a link where it leads somewhere.
  - The opening hours row gets a new clock icon.
  - The phone number leaves the story paragraph, which now only tells where the shop is and what you can do there.
- **Footer from 600 px (frame "Footer C fra 600 px").**
  - The logo is sized to the height of the Kontakt block beside it.
  - The CVR, the legal links and the payment line span the full width under a Linen separating line. Felix asked to keep that line.
- **Occasion page (frame S4 v0.4).** The size line shows only the owner's size text (for example "ca. 45 cm høj, 15–20 stilke"), without the tier name in front.
- **Date picker (frame S4-kalender).**
  - "Anden dato" opens a calendar in the brand's look, replacing the native select. It has:
    - a "Vælg dag" heading with a close button;
    - month arrows (44 px);
    - a weekday row;
    - days that cannot be chosen, shown struck through;
    - today, underlined;
    - the chosen day, in Ink;
    - the note "Vi leverer mandag til lørdag. Overstregede dage kan ikke vælges." The weekdays in the note are read from the settings.
  - The disabled Linen "Læg i kurven" stays as it is.
- **Terms and privacy (frames S9, S10).** Formatted to the frames:
  - heading and "Gælder fra";
  - the Linen "Det vigtigste" box;
  - "Indhold" as a list of underlined 44 px links;
  - spacing as drawn.
- **Help page (frames S11, S11b, S11c).**
  - The layout follows the frames.
  - Under "Mest spurgt" only the first answer is open; the rest are closed. This was marked as a proposal on the frame, and Felix approved the frames as drawn.
  - While filtering, the matches stay open, and the no-match box is Linen.
- **Desktop from 1024 px (v0.5, added 6 Dec; Felix: "the image is just too big").** The occasion page splits into the classic product page: the photo on the left in 7 of 12 columns, staying in view, and the choices on the right in 5. The occasion cards show four on a row on the front page and `/anledninger`. Below 1024 px nothing changes.
- Decision-log entries, a process note and screenshots, as for every screen.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `storefront`:
  - the front page requirement (the order inside the featured block, the 4:5 crops, the visit facts as rows);
  - the delivery choice (the date calendar);
  - the help page (only the first top question open).

  The footer layout and the legal-page formatting change how things look, not what the spec requires, so they are not spec changes.

## Impact

- **Front page.** `frontend/src/app/(shop)/page.tsx` and its CSS module; `frontend/src/components/icons.tsx` (a new `ClockIcon`, Phosphor Light like the rest).
- **Footer.** `frontend/src/components/site-footer.tsx` and `.module.css`, at the ≥600 px breakpoint only.
- **Occasion page.** `frontend/src/components/order-form.tsx` and its CSS (size line, calendar), plus a new client component for the calendar. It is built in the repo, with no new dependency; see design.md.
- **Legal and help pages.** `frontend/src/components/legal-page.module.css`, `help-list.tsx` and `.module.css`.
- **Tests.**
  - Unit tests for the calendar's month grid.
  - The e2e tests that choose "Anden dato" move from the select to the calendar.
  - The weekend date helper in the e2e tests is fixed in the same change, because it touches the same tests.
- **No backend change.** The dates already come from `/api/delivery/dates`.
- **Docs.** DD entries, the process note `docs/process/2026-12-06-storefront-polish.md`, and 390 px and 768 px screenshots in `docs/design/implemented/`.
