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
  // The bouquet fills 31 % to 88 % of the photo's height (centre 59.5 %).
  // The desktop 4:3 frame shows 60 % of it, so 74 % keeps the whole bouquet
  // with a little room at both ends (Felix, 18 Dec: 62 % cut it). The tablet
  // band shows about half the height and loses only leaf tips; the phone's
  // 4:5 shows the whole photo.
  position: "50% 74%",
};

/** The owner in front of her shop in the snow, for "Besøg Nikita": the
 * original photo from 10 Dec (warm white balance plus the hero's grade).
 * Felix, 18 Dec: the live build keeps this one; his new photo (DSCF7217)
 * is used in the report and in Figma. Her face sits high, so 20 %. */
export const NIKITA_PHOTO: ShopPhoto = {
  url: "/photos/nikita.jpg",
  alt: "Nikita foran butikken med en kurv fuld af blomster",
  position: "50% 20%",
};
