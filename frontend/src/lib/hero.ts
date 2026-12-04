// The front page hero (hero-from-featured, Felix 4 Dec): the main photo of
// "Månedens buket", so her one choice with "Skift" drives both; the photo of
// Nikita in front of her shop when there is no such photo (option b).
import type { OccasionSummary } from "./catalog";
import { NIKITA_PHOTO } from "./stand-ins";

export function heroPhoto(
  featured: Pick<OccasionSummary, "mainPhoto"> | null,
): { url: string; alt: string } {
  return featured?.mainPhoto ?? NIKITA_PHOTO;
}
