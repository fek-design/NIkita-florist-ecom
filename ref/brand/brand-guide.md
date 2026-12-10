# Nikita Nielsen: brand guide

**Version:** 1.3, 10 Dec 2026 · **Status:** approved by Felix; owner review pending · **Earlier:** [1.2, 10 Dec](versions/brand-guide-1.2.md) · [1.1, 9 Dec](versions/brand-guide-1.1.md) · [1.0, 17 Nov](versions/brand-guide-1.0.md)
**What changed in 1.3:** the favicon and app icon show the leaf in Paper on a Sand circle instead of Sand lines on Paper, so it holds its contrast at 16 px (Felix, 10 Dec; a colour swap only, the drawing is unchanged). The 1.0 icon files are kept in `versions/favicon-1.0/`.
**What changed in 1.2:** the focus ring's two tones swapped (Paper inside, Ink outside), because the Ink-inside ring disappeared on Ink buttons (agent walkthroughs 10 Dec, keyboard persona).
**What changed in 1.1:** the guide now says what the shop does where Felix decided differently after 17 Nov: Ink buttons (DD-24), cards without a border, headings in Ancizar Bold, the front page's h1 as a quiet line (DD-38), panels and the edge rule, totals in the lead role, prices in Ink (DD-68); and imagery: one photo per size on the photo ground, the template and the shooting distance (DD-67).
**Source of truth for values:** [tokens.css](tokens.css). This guide explains how to use them. If the two disagree, the tokens win and this guide is fixed.
**See it:** [brand-board.html](brand-board.html) (open through a local server: `cd ref/brand && python3 -m http.server`, then http://localhost:8000/brand-board.html) The board still shows 1.0 (Sand buttons, bordered cards); where it and this guide differ, the guide wins.
**Why it looks this way:** [Design rationale](../Design-Rationale.md), section "Brand decisions"

---

## 1. Logo

The logo was designed by Felix from the shop's existing identity: the name in Ancizar Serif, a ginkgo leaf and a circle, in Sand. AI only cropped frames and swapped colours; no shape was drawn or changed by AI.

### Variants

| Variant     | File                                  | Use                                                     |
| ----------- | ------------------------------------- | ------------------------------------------------------- |
| Full lockup | `logo/logo-full-{sand,ink,paper}.svg` | Hero, footer, emails, print. Anywhere with room         |
| Half moon   | `logo/logo-half-{sand,ink,paper}.svg` | Navigation bar. Top arc, leaf and name, no lower circle |
| Leaf        | `logo/favicon/*.png`                  | Browser favicon and app icon only                       |

On the website, use the PNG exports in `logo/web/` (1x, 2x, 3x) for the navbar and footer: the SVG master is 800 KB because of the leaf's fine hatching, too heavy for every page. Use the SVGs for print and large hero images.

### Colour

| Ground | Logo colour                      |
| ------ | -------------------------------- |
| Paper  | Sand (default) or Ink            |
| Linen  | Ink. Sand on Linen is only 3.8:1 |
| Sand   | Paper                            |
| Ink    | Paper                            |

The logo is always one colour. Never place it on a photo without a solid ground behind it.

### Clear space and minimum size

![Clear space and minimum size](logo/clear-space.png)

- **Clear space:** keep at least **X** empty on every side. X is the height of the capital letters in NIKITA NIELSEN, about 9% of the logo's width.
- **Minimum width on screen:** full lockup **120 px**, half moon **110 px**. Below that the name stops being readable. In a phone navbar this means a bar about 72 px high.
- **Leaf alone:** only as favicon and app icon, in Paper on a Sand circle (1.3; Paper on Sand is an allowed pairing). Its lines are fine, so it stays delicate at 16–32 px; the Sand ground keeps it from vanishing on a light browser tab (see section 7).

### Don't

- Redraw, stretch, rotate, outline or add effects (shadow, gradient) to the logo.
- Use two colours in one logo, or any colour outside the palette.
- Put the half moon in large places where the full lockup fits.
- Add the phone number or other text inside the circle.

---

## 2. Colour

Paper is the ground. The colour placed on it is split about **60 / 30 / 10** between Linen, Sand and Ink. The palette is the owner's: it comes from her liking for paper. It stays quiet on purpose, so the flowers in the photos bring the colour.

| Token       | Hex       | Role                                                 | Share      |
| ----------- | --------- | ---------------------------------------------------- | ---------- |
| `--paper`   | `#F7F4EF` | Page background                                      | the ground |
| `--linen`   | `#DCD4D1` | Cards, panels, bands                                 | about 60%  |
| `--sand`    | `#7A644F` | Logo, buttons, links on Paper, feature bands, footer | about 30%  |
| `--ink`     | `#2D2A26` | Text, selected states, strongest accents             | about 10%  |
| `--error`   | `#9B2C24` | Error messages and invalid fields                    | functional |
| `--success` | `#36602F` | Confirmations                                        | functional |

In components, use the role tokens (`--color-bg`, `--color-surface`, `--color-text`, `--color-text-muted`, `--color-accent`, `--color-on-accent`, `--color-link`, `--color-border`, `--color-error`, `--color-success`), not the palette names.

### Pairings (WCAG 2.1 AA)

The full table is generated from the tokens: [contrast.md](contrast.md). The rules that matter day to day:

| Do                                                                                   | Ratio          |
| ------------------------------------------------------------------------------------ | -------------- |
| Ink text on Paper or Linen                                                           | 13.0:1 / 9.8:1 |
| Sand text, links and buttons on Paper; supporting text (`--color-text-muted`, DD-24) | 5.1:1          |
| Paper text on Sand (buttons, bands, footer)                                          | 5.1:1          |
| Error and success text on Paper or Linen                                             | 5.0:1 or more  |

| Don't                                                               | Ratio     | Instead                                                                                                                                                     |
| ------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sand text on Linen (small text)                                     | 3.8:1     | Ink. Sand on Linen only for large text and borders                                                                                                          |
| Ink on Sand                                                         | 2.6:1     | Paper on Sand                                                                                                                                               |
| Error or success on Sand or Ink                                     | under 2:1 | Keep messages on Paper or Linen                                                                                                                             |
| A Linen element you act on (a choice, a chip) on Paper with no edge | 1.3:1     | Give it a 1 px Sand border. Linen panels that only group text (the order summary, "Det vigtigste") need no edge: the text inside carries the contrast (1.1) |

**Focus:** every interactive element shows the two-tone focus ring (`--focus-ring`: a 2 px Paper gap inside, a 2 px Ink ring outside). One of the two tones always contrasts with both the element and the ground: on Paper and Linen the Ink ring shows, on Ink buttons and the Sand footer the Paper gap shows. (1.1 had Ink inside and Paper outside, which vanished on Ink buttons on a Paper page.)
**Never colour alone:** errors and confirmations always carry text (and may add an icon). Selected states change fill, not only colour.

---

## 3. Typography

Two typefaces, both self-hosted from the shop's own domain (no Google Fonts requests, for speed and GDPR).

| Use                          | Typeface                                      | Token            |
| ---------------------------- | --------------------------------------------- | ---------------- |
| Logo and headings            | **Ancizar Serif**, 400–700 (italic available) | `--font-heading` |
| Body, forms, buttons, prices | **Inter**, 400–700                            | `--font-body`    |

Why Inter and not the system font or Ancizar Sans: body text should read like what people read every day (Jakob's law), and a self-hosted face looks the same on every phone instead of whatever font a device or user has set. Details in the design rationale.

### Scale (16 px base, phone first)

| Token         | Size  | Use                                                                                                                         |
| ------------- | ----- | --------------------------------------------------------------------------------------------------------------------------- |
| `--text-3xl`  | 40 px | Front-page heading. Not in use since DD-38: the front page's h1 is the shop line in the meta role, and the hero photo leads |
| `--text-2xl`  | 32 px | Page headings                                                                                                               |
| `--text-xl`   | 24 px | Section headings (counts as large text)                                                                                     |
| `--text-lg`   | 20 px | Product names, lead text, the total in the cart and checkout                                                                |
| `--text-base` | 16 px | Body text, inputs, buttons. Never smaller for form inputs (stops iPhone zooming in)                                         |
| `--text-sm`   | 14 px | Small print, meta. Never for anything a customer must act on                                                                |

Weights: 400 regular, 600 semibold (buttons, labels, Inter names), 700 bold for Ancizar headings (Felix's frames; 1.0 said semibold). Line height `--leading-tight` (1.15) for headings, `--leading-body` (1.55) for everything else; no other values.

Every text takes its size from its role above, never a one-off size (CLAUDE.md, 1 Dec). The smallest size anywhere is 14 px.

**Prices** are Ink, also on cards, so they lead (DD-24). They use tabular numbers and Danish formatting: `250 kr.`, `1.250,50 kr.` Amounts are always shown including moms.

---

## 4. Components (starting point)

The brand board shows the base versions. The storefront change builds the real ones from these rules.

- **Primary button:** Ink fill, Paper text, semibold, at least 48 px high, full width on phones. One primary button per screen. (1.0 said Sand; changed by DD-24: buttons stay Ink so they lead.)
- **Secondary button:** Ink 1 px border, Ink text, no fill.
- **Inputs:** Paper fill, 1 px Sand border, label above in semibold Ink, 16 px text. Invalid: 2 px error border and the message under the field, starting with what to do.
- **Occasion cards:** photo at 4:5, name, price; no border and no fill (Felix's frames).
- **Tier picker (Lille / Mellem / Stor):** three equal buttons with the price under the name; the chosen one is filled Ink with Paper text.
- **Panels:** Linen with Ink text and Ink links, no border. A panel's heading takes the section role (24 px Ancizar). **Bands and footer:** Sand with Paper text and links.

---

## 5. Imagery

Photos are the product (design rationale P6).

- **Only the owner's own photos at launch.** No stock photos and no AI-generated images. Stand-ins may appear on preview builds only, each one listed and replaced before launch.
- **Per bouquet (DD-67, 9 Dec):** one photo per size, Lille, Mellem and Stor, the bouquet held in a hand with the arm leaving the frame. Mellem is the one that shows everywhere; a missing size shows Mellem's. Optionally a Forside photo for the front-page hero (her shelf or workshop, with the bouquet), 4:5 with the bouquet in the middle: the phone shows it whole, the desktop its square middle (DD-69).
- **One look across the range:** the same light, angle and background, so the grid reads as one collection.
- **The product-photo template:** Figma, "SKABELON · Produktfoto 1600×2000" (hi-fi page, section V0.6). The ground is locked; the cutout goes in whole at 100 %, never moved or scaled; export JPG. The Danish instructions sit beside the frame.
- **Shooting distance:** tripod on a tape mark, zoom locked, always portrait, the hand at the same mark on the backdrop. Never fit a bouquet to the frame: a fixed scale is what keeps small small and large large.
- **The photo ground:** gradient F, #E3D3BD at the top to #CBB597 at the bottom, baked into every product photo and held in CSS as `--photo-ground`, the background of every photo area while it loads. It is a role token for photos, not a palette colour. Ink text passes on all of it; Sand only above the bottom third (see `contrast.md`).
- **No photo yet:** a Phosphor Light tulip in Sand above "Foto kommer" in Ink, centred on the ground, still. The light wave runs only while a photo loads.
- **Cutouts** are made by hand (Select Subject, then Select and Mask), checked at 200 % at the edges; Felix does them as a service after hand-over.
- **Format:** 4:5 portrait for product images. Always state the size in words too ("ca. 40 cm høj").
- **Not decided:** whether a neutral or a styled main image sells better. We start neutral and treat it as a test.
- **What each photo shows** (Felix, 21 Nov, DD-05):
  - _Occasion photos:_ the bouquet only, possibly held in a hand. No people.
  - _Front page hero:_ a person working with the flowers, face not shown. **Changed 8 Dec (DD-67):** her shelf or workshop with the featured bouquet, a still life.
  - _Occasion photos, from 9 Dec:_ one per size, held in a hand, cut out onto the photo ground (above).
  - _"Besøg Nikita":_ Nikita herself, preferably in front of her shop.

---

## 6. Voice (Danish)

Customer-facing text is Danish. Code and internal documents are English.

- **Plain and concrete.** "Levering i Holbæk og omegn koster 80 kr." beats "Vi leverer smukke blomster til hele området". Facts are what both customers and AI search tools can quote (P10).
- **Du-form,** short sentences, warm but not sugary. No exclamation marks in running text.
- **Say what happens next,** especially around delivery date, cut-off time and payment: "Bestil inden kl. 12 for levering i dag."
- **Calm for sad occasions.** On sympathy and funeral pages, no cheerful extras: just what to choose, when it arrives and what to write on the card.
- **Nothing invented.** No claims, reviews, testimonials or promises the owner has not made. Placeholders are marked as such.
- **Error messages** say what to do: "Vi leverer ikke til 8000. Vælg afhentning i butikken i stedet."

---

## 7. Known limitations

- **The logo is weak at small sizes.** It was given, not designed in this project. The leaf's fine hatching turns faint at favicon size, and the SVG is heavy. Felix decided not to add a simplified leaf: one more drawing would be one style too many. Had the brief been to design a new logo, a mark made for 16 px would have been worth considering.
- **Functional colours** (error, success) are accepted "for now" and may be revisited after the usability test in week 5.

---

## 8. Licences

| Element       | Licence                                                                                                           | Holder                                                               | Source                           |
| ------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------- |
| Logo artwork  | Original work by Felix, made for the shop. Rights to be confirmed in writing and handed to the owner at hand-over | Felix, for Nikita Nielsen                                            | `ref/brand/Logo.svg`             |
| Palette       | No licence needed; chosen for the shop                                                                            | Nikita Nielsen                                                       | `ref/COLORS.png`                 |
| Ancizar Serif | SIL Open Font License 1.1                                                                                         | The Ancizar Serif Project Authors (Universidad Nacional de Colombia) | github.com/UNAL-OMD/UNAL-Ancizar |
| Inter         | SIL Open Font License 1.1                                                                                         | The Inter Project Authors (Rasmus Andersson)                         | github.com/rsms/inter            |

Both font licences allow commercial use, self-hosting and subsetting. The licence texts are in `fonts/source/`. Ancizar Sans and Instrument Sans in the same folder were only compared on the specimen and are not used.
