// The front page hero (hero-from-featured, Felix 4 Dec; photo-direction
// D7, 9 Dec): the hero photo she added to "Månedens buket"; otherwise the
// shop's own hero photo, the Christmas bouquet on her shelf (Felix, 10 Dec:
// "replace the hero with the new hero image we made"). A bouquet's product
// photo (a cutout on the photo ground) is no longer used as the hero: it is
// made for a card, not for a wide picture.
import type { OccasionSummary } from "./catalog";
import { HERO_PHOTO } from "./shop-photos";

export function heroPhoto(
  featured: Pick<OccasionSummary, "mainPhoto" | "heroPhoto"> | null,
): { url: string; alt: string; position?: string } {
  return featured?.heroPhoto ?? HERO_PHOTO;
}
