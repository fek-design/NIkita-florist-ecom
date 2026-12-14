// STAND-IN PHOTOS, for local tests and previews only (CLAUDE.md override 4,
// brand guide section 5). Every one is listed in docs/design/stand-ins.md,
// and every one goes before launch; content is built last (roadmap, 27 Nov).
// They show only where the catalogue has no photo of its own, so the owner's
// photos replace them without code changes.
//
// buket: Nikita's own draft photo, a bouquet held in a hand, cut out onto
//   the photo ground with the Figma template (photo-direction, 8-9 Dec).
//   It replaced the three stock pictures on 10 Dec (Felix: "remove these
//   placeholders now"). It is one bouquet standing in for every occasion,
//   so a production build still never shows it: there a bouquet without
//   its own photo says "Foto kommer".
// The shop's own photos (the hero, Nikita) are not stand-ins: they live in
//   shop-photos.ts.

type StandIn = {
  url: string;
  alt: string;
  /** Where a crop keeps the subject (CSS object-position); default centre. */
  position?: string;
};

const BOUQUET: StandIn = {
  url: "/stand-ins/buket.jpg",
  alt: "Buket med røde roser holdt i hånden",
};

/**
 * The stand-in for an occasion's main photo; null in a production build,
 * where only the owner's photos show. Vercel sets NEXT_PUBLIC_VERCEL_ENV
 * ("production", "preview"); locally and in CI it is unset, which counts as
 * not production.
 */
export function standInFor(
  _slug: string,
  environment: string | undefined = process.env.NEXT_PUBLIC_VERCEL_ENV,
): StandIn | null {
  return environment === "production" ? null : BOUQUET;
}
