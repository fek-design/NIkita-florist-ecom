# Design: storefront-polish

Process note: [docs/process/2026-12-06-storefront-polish.md](../../../docs/process/2026-12-06-storefront-polish.md).

## Context

See proposal.md for the why. The source of truth is the Figma file "Nikita", page 110:87, section "V0.4 · Polering 5. dec." (node 198:2), approved by Felix on 6 Dec. The frames:

| Frame | Node | Built in |
|---|---|---|
| S1 Forside v0.4 | 198:3 | `app/(shop)/page.tsx` + module CSS, `icons.tsx` |
| Footer C fra 600 px | 199:191 | `site-footer.tsx` + module CSS |
| S4 Anledning v0.4 | 198:100 | `order-form.tsx` (size line) |
| S4-kalender | 199:229 | `order-form.tsx`, new `date-calendar.tsx`, `lib/dates.ts` |
| S9 Handelsbetingelser, S10 Privatlivspolitik | 199:302, 199:380 | `legal-page.module.css` (and markup if needed) |
| S11, S11b, S11c Hjælp | 200:451, 200:554, 200:664 | `help-list.tsx` + module CSS |

The project rule for Felix's frames applies: build them exactly. Only font sizes and the spacing around elements may be adjusted. Anything else that looks off when built is raised with Felix, not changed. Every text keeps the role it has in the brand scale (DD-50); no new sizes.

## Goals / Non-Goals

**Goals**
- Pixel values come from `get_design_context` on each frame, not from screenshots.
- The front page, footer and occasion page match the frames at 390 px. The footer also matches at 768 px.
- The calendar meets the same keyboard and screen-reader bar as the rest of the order form.

**Non-Goals**
- The back office's own "Anden dato" in the till (`admin/till.tsx`) stays as it is. It is the owner's tool, and no frame covers it.
- No new content. The size texts, opening hours and help questions come from the existing data. Nikita's real texts arrive after Monday.
- The desktop layouts (≥1024 px) are not redrawn. They inherit from the phone and tablet rules, as today.

## Decisions

### 1. The calendar is a small in-repo component, not a library
`date-calendar.tsx` renders the month from a pure function in `lib/dates.ts`: `monthGrid(year, month)` returns the weeks, Monday first, with leading and trailing blanks. Whether a day can be chosen is `dates.includes(iso)`, using the same list the quick choices use (`/api/delivery/dates`). A day is either in the list or it isn't, so closed dates, Sundays and the cut-off need no new rules in the frontend.

- *Rejected: `react-day-picker` or a similar dependency.* It would mean a new dependency for one screen, with styles to override back to the brand. The project's rule is that every dependency needs a reason in `docs/decisions.md`, and a 6×7 grid does not earn one.
- *Rejected: `<input type="date">`.* It cannot strike through unavailable days or carry the note, and it looks different on every phone. Felix's frame replaces the native control on purpose.

### 2. Popup placement and behaviour follow the WAI-ARIA date picker dialog pattern
The frame draws a popup directly under the day row, over the content below. It is built as a dialog (`role="dialog"`, labelled by "Vælg dag") positioned under the row. Its parts:
- the close button (44 px, X);
- month buttons (44 px, aria-labels "Forrige måned" and "Næste måned");
- a `role="grid"` table of days.

Keyboard behaviour follows the pattern:
- Opening moves focus to the chosen day, or else to the first available day.
- The arrow keys move by day and by week, and Page Up and Page Down change the month.
- Enter or Space chooses a day; Escape or the X closes.
- Focus returns to "Anden dato" on close.

Unavailable days are `aria-disabled` buttons with the struck-through number and an accessible name ending in "kan ikke vælges"; they are not removed, so the grid keeps its shape. Today has `aria-current="date"`, and the chosen day has `aria-selected="true"`.

- *Why a dialog rather than an inline expanding panel:* the frame shows it floating over the content, with its own border and close button. An inline panel would push the slots and the button down, which is not what Felix drew.
- The previous-month button is disabled in the current month. The next-month button is disabled after the month of the last available date.

### 3. The note reads the delivery weekdays
"Vi leverer mandag til lørdag. Overstregede dage kan ikke vælges." builds its first sentence from the delivery weekdays in the delivery rules, with the same wording helper the terms page uses. If the owner changes the days, the calendar does not lie. *Principle:* P10 (one source for the shop's facts). For pickup, the sentence speaks of the opening days instead ("Butikken har åbent …"), because pickup follows the opening hours.

### 4. Front page: same markup order, new crop and grouping
- **Order.** The featured block becomes label, name, button, then the shop sentence, in that source order, so screen readers hear what the eye sees. The shop sentence stays the `<h1>`, styled in the meta role (Sand, 14 px) as in frame 198:19; the bouquet name stays `<h2>`.
  - *Trade-off:* an h2 before the h1 in source order is valid HTML but unusual. The accessibility task checks it with VoiceOver; if it reads badly, it is raised with Felix rather than changed silently.
  - *Rejected:* keeping the sentence first in the source and moving it down with CSS `order`. The reading order would then differ from the visual order (WCAG 1.3.2).
- **Hero and card crops.** The hero changes from 6:5 to 4:5 and the cards from 5:7 to 4:5, through the existing `Photo` ratio prop. The space is reserved, so nothing shifts (P7).
- **"Besøg Nikita".**
  - The facts reuse the footer's row component and styles, so the two places look the same: 48 px rows, icon left, the link on the whole row. *Principle:* P10, DD-50.
  - The opening hours row has no link.
  - The new `ClockIcon` is Phosphor Light, drawn with the same path as the frame's icon (199:189).

### 5. Footer from 600 px: grid rows instead of columns
At ≥600 px the footer becomes two rows:
- the top row holds the logo, sized by the Kontakt block's height (`height: 100%`, `width: auto`, inside a stretch row), and the Kontakt block;
- the legal row spans both columns under a `1px solid var(--linen)` top border. Felix asked to keep this line on 6 Dec.

The phone footer (<600 px) does not change.

### 6. Help page: first top question open
`Question` gets `open={index === 0}` under "Mest spurgt". While filtering, every match stays open, as now and as in S11b.
- *Recorded:* this was a FORSLAG on frame S11, and Felix approved the frames as drawn on 6 Dec. The DD entry says so and cites NN/g on accordions (a few open answers make a long page; the first open shows how the list works).

### 7. The e2e date helpers
- `pickSomeDay` in `checkout.spec.ts` opens the calendar and taps a random enabled day button, moving to the next month when the current one has none left.
- `chooseDelivery` in `storefront.spec.ts` picks the first quick choice *that is a date*, not "Anden dato". On Saturdays and Sundays the first radio can be "Anden dato", which is why three tests fail at weekends today.

### 8. Desktop: a grid on the existing article, no new markup order
Added on 6 Dec (DD-64). The occasion article gets two wrappers, the photo and the choices (title plus form). From 1024 px it becomes `grid-template-columns: 7fr 5fr`, and the photo wrapper is `position: sticky` under the navbar. The source order (photo, then the choices) is the phone's, so the reading and tab order stay the same. The card grids add a four-column rule at the same breakpoint, and the image `sizes` hints follow, so the browser fetches images at the size they are shown.
- *Rejected:* the split from 600 px (DD-29, rejected 27 Nov); half and half; a non-sticky photo.

## Risks / Trade-offs

- **[Risk] A hand-built calendar misses a keyboard or screen-reader detail.** → Mitigation: unit tests for `monthGrid` (month starts, leap February, December to January), an e2e test with keyboard only (open, arrows, Enter, focus back), and a VoiceOver spot check, as in the accessibility task.
- **[Risk] The popup covers the slots or the button on short screens.** → Mitigation: it is checked at 390×664 (iPhone SE height) in the dev server; the dialog scrolls into view when opened.
- **[Risk] The h1 sitting after the h2 confuses screen-reader users.** → Mitigation: checked with VoiceOver's rotor. If it reads badly, this is raised with Felix (decision 4).
- **[Trade-off] The 4:5 hero is taller, so less of the featured block shows above the fold on a phone.** Felix chose this in the frame; the usability test round (8–9 Dec) will show whether it matters.

## Migration Plan

Frontend only, with no data or API change. It ships with the normal merge into `DevEnv`, and Vercel deploys. To roll back, revert the merge commit.

## Open Questions

- Nikita's own size texts and opening hours arrive after Monday (7 Dec). The layout does not depend on their length beyond wrapping, which the frames already allow.
