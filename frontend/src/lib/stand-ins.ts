// STAND-IN PHOTOS, for local tests and previews only (CLAUDE.md override 4,
// brand guide section 5). Every one is listed in docs/design/stand-ins.md,
// and every one goes before launch; content is built last (roadmap, 27 Nov).
// They show only where the catalogue has no photo of its own, so the owner's
// photos replace them without code changes.
//
// lille, mellem, stor: supplied by Felix on 27 Nov as stock pictures; they
//   look like a competitor's product photos, so a production build never
//   shows them (hero-from-featured): there the photo area says "Foto kommer".
// The photo of Nikita is not a stand-in: it is the owner and her own shop,
//   cleared for launch (Felix, 2 Dec), so it is always allowed.

type StandIn = { url: string; alt: string };

const BOUQUETS: StandIn[] = [
  {
    url: "/stand-ins/mellem.jpg",
    alt: "Buket med lyserøde roser holdt i hånden",
  },
  { url: "/stand-ins/lille.jpg", alt: "Lille buket med roser i en glasvase" },
  { url: "/stand-ins/stor.jpg", alt: "Stor buket med roser i en glasvase" },
];

const ORDER = ["fodselsdag", "bisaettelse", "bare-fordi", "kaerlighed", "tak"];

/**
 * A stand-in for an occasion's main photo, varied so the grid is not one
 * picture; null in a production build, where only the owner's photos show.
 * Vercel sets NEXT_PUBLIC_VERCEL_ENV ("production", "preview"); locally and
 * in CI it is unset, which counts as not production.
 */
export function standInFor(
  slug: string,
  environment: string | undefined = process.env.NEXT_PUBLIC_VERCEL_ENV,
): StandIn | null {
  if (environment === "production") return null;
  const i = ORDER.indexOf(slug);
  return BOUQUETS[(i === -1 ? 0 : i) % BOUQUETS.length]!;
}

/** The owner in front of her shop: "Besøg Nikita" and the hero's fallback. */
export const NIKITA_PHOTO: StandIn = {
  url: "/stand-ins/nikita.jpg",
  alt: "Nikita foran butikken med en kurv fuld af blomster",
};
