// The front page hero (hero-from-featured, Felix 4 Dec; photo-direction
// D7, 9 Dec): the hero photo she added to "Månedens buket", else its Mellem
// photo (another size's when Mellem is missing), so her one choice with
// "Skift" drives both; the photo of Nikita in front of her shop when the
// bouquet has no photo at all (option b).
import type { OccasionSummary } from "./catalog";
import { NIKITA_PHOTO } from "./stand-ins";

export function heroPhoto(
  featured: Pick<OccasionSummary, "mainPhoto" | "heroPhoto"> | null,
): { url: string; alt: string } {
  return featured?.heroPhoto ?? featured?.mainPhoto ?? NIKITA_PHOTO;
}
