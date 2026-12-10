// The photo for the size a customer chose (photo-direction D3, D4): that
// size's own photo, else Mellem's (the size every bouquet is shown in), else
// any other size's in the list's order, so the page shows the same photo as
// the card; else none.
import type { LineSize, OccasionPhoto, Tier } from "./catalog";

export function photoFor(
  photos: OccasionPhoto[],
  size: LineSize,
): { url: string; alt: string } | null {
  // "Eget beløb" shows Mellem's photo, the size it starts at (custom-amount D4).
  const tier: Tier = size === "eget" ? "mellem" : size;
  const main = (t: Tier) =>
    photos.find((p) => p.role === "main" && p.tier === t);
  const photo = main(tier) ?? main("mellem") ?? main("lille") ?? main("stor");
  return photo ? { url: photo.url, alt: photo.alt } : null;
}
