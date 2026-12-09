// The photo for the size a customer chose (photo-direction D4): that size's
// own photo, else Mellem's (the size every bouquet is shown in), else none.
import type { OccasionPhoto, Tier } from "./catalog";

export function photoFor(
  photos: OccasionPhoto[],
  tier: Tier,
): { url: string; alt: string } | null {
  const main = (t: Tier) =>
    photos.find((p) => p.role === "main" && p.tier === t);
  const photo = main(tier) ?? main("mellem");
  return photo ? { url: photo.url, alt: photo.alt } : null;
}
