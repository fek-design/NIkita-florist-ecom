// What a photo area shows (photo-direction, design D6): nothing to load
// ("Foto kommer", still), a photo on its way (the wave runs), or the photo.
export type PhotoState = "none" | "loading" | "loaded";

export function photoState(
  url: string | null,
  loadedUrl: string | null,
  /** The page itself is still fetching the bouquet (its skeleton). */
  pending = false,
): PhotoState {
  if (pending) return "loading";
  if (url === null) return "none";
  return url === loadedUrl ? "loaded" : "loading";
}
