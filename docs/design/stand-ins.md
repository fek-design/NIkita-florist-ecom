# Stand-in photos

Photos shown in place of the owner's own until content is produced (built last, roadmap 27 Nov). CLAUDE.md override 4: stand-ins may appear on preview builds only, each is listed here, and **every one is replaced before launch**. They only show where the catalogue has no photo of its own, so the owner's photos replace them without code changes; then delete `frontend/public/stand-ins/` and `frontend/src/lib/stand-ins.ts`.

| File (`frontend/public/stand-ins/`) | Original | Used for | Source | May be shown publicly? |
|---|---|---|---|---|
| `hero.jpg` | `ref/hero.png` | Front page hero | Supplied by Felix, 27 Nov, as a stock picture; looks like a competitor's campaign photo | **No.** **Removed 4 Dec** (hero-from-featured, DD-56): it had reached the public production site; the hero now shows Månedens buket's photo or the Nikita photo |
| `mellem.jpg` | `ref/mellem.png` | Fødselsdag and Kærlighed: card, occasion page, cart | As above; looks like a competitor's product photo | **No.** **Removed 10 Dec** (Felix: "remove these placeholders now") |
| `lille.jpg` | `ref/lille.png` | Bisættelse and Tak | As above | **No.** **Removed 10 Dec** |
| `stor.jpg` | `ref/stor.png` | Bare fordi | As above | **No.** **Removed 10 Dec** |
| `buket.jpg` | Figma template "SKABELON · Produktfoto 1600×2000" (225:1264): her draft bouquet cut out on ground F, centred in the frame (18 Dec, Felix: the cutout layer moved 135 px right, not scaled). Until 18 Dec the file was her uncut photo on kraft paper, although this row already named the cutout | Every occasion without its own photo: card, occasion page, cart (from 10 Dec) | Nikita's own draft photo (photo-direction) | Her photo, so no rights issue; but it is one bouquet standing in for every occasion, so it stays off production builds (`standInFor` returns nothing there) |
| `nikita.jpg` | `ref/nikita.jpg` | "Besøg Nikita" | The owner herself, from Felix's Figma mockup | Only with the owner's consent (DD-05 wants her in front of her shop). **Felix, 2 Dec: not a stand-in in the same sense** (it is the owner and her own shop, not stock), so it may stay at launch; her consent to show it is confirmed with her before launch |

**10 Dec, evening (Felix: "apply a filter to the old nikita picture ... in the about me"; "replace the hero with the new hero image we made"):** `nikita.jpg` left `stand-ins/`. The shop's own photos now live in `frontend/public/photos/` and `src/lib/shop-photos.ts`: `hero.jpg` (the Christmas bouquet on the shelf, `shelf-graded` below) and `nikita.jpg` (the same photo of Nikita, warm white balance plus the hero's grade). Both are hers, not stand-ins. The stock picture uploaded as a test photo for Bisættelse in the local database (the old `lille` stand-in) was deleted. The only stand-in left is `buket.jpg`.

**18 Dec (Felix: "i got a new one and cropped it but the color is off, fix it to match the hero"):** `nikita.jpg` is now Felix's photo DSCF7217 in his own crop from Figma (page 07), with the hero's colour. The grade alone made it greyer, because the hero's warmth comes from its amber light, not from the grade. So `ref/brand/scripts/match-photo.cjs` first moves its colour toward `hero.jpg`, then `grade-photo.cjs` runs as before. The first version (an even shift of 0.6) was oversaturated and turned her black trousers red (Felix). Now the yellow-blue axis moves 0.55 and the red axis only 0.25, because much of the hero's red is its flowers, not its light. Dark tones get less of the shift, and saturation is lowered to 0.82. The slot keeps the left edge (`0% 50%`), where she stands.

**18 Dec, later (Felix: "use the old about me image for the vercel build"):** the shop is back on the original photo from 10 Dec, in the snow, with its old focal point `50% 20%` and alt text. DSCF7217, with the hero's colour, stays in the report (chapter 3) and in Figma. `match-photo.cjs` stays in the repository for when the new photo is used.

The originals in `ref/` are Felix's and not committed; the copies are resized for the web (largest side 1000–2000 px, JPEG).

**From 4 Dec (DD-56):** `lille`, `mellem` and `stor` show only on local runs and previews. A production build never shows them (`standInFor` returns nothing when `NEXT_PUBLIC_VERCEL_ENV` is `production`); a bouquet without her photo shows "Foto kommer" there.

## Draft photos in Figma (photo-direction, 8–9 Dec)

Nikita's own first test photos, used only in Figma to judge the photo direction (DD-67). They are hers, not stock, but they are drafts: none is in the code or on any build, and none is final. The originals are Felix's raw files and are not committed.

| Draft | Where in Figma | Used for | In the code? |
|---|---|---|---|
| Bouquet held in a hand, cut out (`cutout-crop`) | Hi-fi page, section "V0.6 · Udkast: egne baggrunde": the Fødselsdag card, S4, grounds 0–F, the template's example | Judging the cutout on a ground, and the template | **Yes, from 10 Dec:** `buket.jpg`, replacing the stock stand-ins |
| Bouquet in hand on the kraft backdrop (`hand-crop`) | Same section, frames V0.6b | The "no cutout" option (rejected) | No |
| Shelf with the Christmas bouquet, graded preview (`shelf-graded`) | V0.6b front page, hero | The hero; Claude's preview grade (yellow muted to ochre), Felix makes the real edit from raw | **Yes, from 10 Dec:** `photos/hero.jpg`, the front page hero (Felix: "replace the hero with the new hero image we made"). Felix's own edit from raw can replace the file later |
| Nikita in her doorway holding a bouquet (`door-zoom`) | V0.6b, "Besøg Nikita" | "Besøg Nikita" (replaces `nikita.jpg` when final) | No |

