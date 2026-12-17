// The shop's own photos (not stand-ins): Nikita's, so they may show on every
// build. Felix, 10 Dec: "replace the hero with the new hero image we made,
// and apply a filter to the old nikita picture ... in the about me".
// Both carry the same grade (yellows to ochre, warm shadows, a lifted lower
// edge); the photo of Nikita also gets a warm white balance first, since it
// was taken in grey winter light. Process note 2026-12-10-own-photos.

type ShopPhoto = {
  url: string;
  alt: string;
  /** Where a crop keeps the subject (CSS object-position); default centre. */
  position?: string;
};

/** The front page hero when "Månedens buket" has no hero photo of its own:
 * the Christmas bouquet on the shelf in her shop. */
export const HERO_PHOTO: ShopPhoto = {
  url: "/photos/hero.jpg",
  alt: "Julebuket med røde roser og amaryllis på hylden i butikken",
  // The bouquet sits low in the frame: the desktop 16:10 crop keeps it.
  position: "50% 62%",
};

/** The owner in her shop with a large bouquet, for "Besøg Nikita". Felix's
 * own photo (18 Dec) in his crop (about 3:5), given the hero's grade
 * (ref/brand/scripts/grade-photo.cjs). The slot is 168:227, so 30 % from
 * the top keeps her face and nearly all of the bouquet. */
export const NIKITA_PHOTO: ShopPhoto = {
  url: "/photos/nikita.jpg",
  alt: "Nikita i butikken med en stor buket",
  position: "50% 30%",
};
