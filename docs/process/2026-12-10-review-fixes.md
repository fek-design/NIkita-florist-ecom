# Review fixes, 10 Dec: wide screens, hero, favicon, photos, a hydration error

Branch `fix/desktop-layouts` (on top of `fix/walkthrough-bugs`). Decision: [DD-71](../design-decisions.md).

## Goal

Felix's review of the live site on 10 Dec: legal and help pages broken on desktop, the hero a little lower, a favicon question, the Figma photos not used, Next.js errors on the back-office screenshots.

## What was found

- **Legal and help pages.** Not missing styles: the container's cap (`--measure` plus margins) included the side padding, and `--page-inline` grows with the window. Measured text width: 576 px at 1024, 488 at 1280, 256 at 1512, 0 at 1920. Felix's laptop showed the squeezed version. On the phone the pages matched the Figma frames all along, which is why it looked fine to me in my own phone-size checks: I never measured them on a wide screen.
- **Other pages at 1280.** Cart, checkout, the empty cart and the order confirmation stretch to the full grid; that is DD-31, Felix's own call on 27 Nov, so it is raised, not changed. The 404 page is fine. The back office is a centred phone column.
- **The Next.js error** on the back-office screenshots was a hydration mismatch in the Face ID offer (`browserSupportsWebAuthn()` read during render). Fixed with `useSyncExternalStore`; the screenshots retaken.
- **The production build was broken** by my RouteFocus from earlier the same day (usePathname without Suspense under cacheComponents). Found only because I ran `next build` while hunting the legal-page bug; CI would have caught it on push. Lesson: run the build, not only typecheck and tests, before calling a frontend change done.
- **Photos.** The Figma photos Felix meant were Nikita's own drafts from photo-direction, already listed in `docs/design/stand-ins.md`. He cleared the cutout and the two Nikita photos. The "old Nikita photo" turned out to be the same file as `nikita.jpg`; the other Nikita picture in Figma is one tile of a social-media collage, about 430 × 320 px, too small for the site.

## Options considered

- Favicon: the leaf as it was; Nikita's face; Nikita's bouquet; the leaf in Paper on Sand. Shown side by side at 16, 32, 64 and 180 px ([image](../design/proposals/2026-12-10-favicon-options.png)). The photos turn into a dot at 16 px; Felix kept the leaf and chose the Sand ground.
- Hero: 16:9 (Felix's frame is 648 × 376), 16:10, 4:3. Felix: closer to 16:10.
- Legal pages on desktop: centred column, or contents beside the text. Not decided; the fix keeps today's design and only removes the bug.

## How it was checked

Width measured at five window sizes before and after; screenshots at 1280 and 1512; production build; lint, typecheck, 59 unit tests; e2e 30 passed, 1 skipped, twice. One earlier e2e run failed and I did not capture which test; the two runs after it passed.

## Open

- Cart, checkout and confirmation at full width on desktop (DD-31): keep, or the 7/5 split that DD-29 proposed and the product page now uses (DD-64)?
- The legal pages' empty right half on desktop.
- A stock photo uploaded through the back office still sits on Bisættelse in the local database; remove it in the back office (my delete was refused by the permission check).
