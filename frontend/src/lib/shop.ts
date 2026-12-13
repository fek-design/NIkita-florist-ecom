// The shop's public details as the website uses them (DD-44). They come from
// the database through `getShop()` in `shop-server.ts`; this file holds only
// the type, the fallback and helpers, so client components can import it.

export type Shop = {
  name: string;
  street: string;
  postcode: string;
  town: string;
  phone: string;
  email: string;
  cvr: string | null;
  facebookUrl: string | null;
};

/** Shown when the backend cannot be reached (as when CI builds without one). */
export const FALLBACK_SHOP: Shop = {
  name: "Nikita Nielsen",
  street: "Tuse Byvej 94",
  postcode: "4300",
  town: "Tuse",
  phone: "+45 28 25 74 13",
  email: "Nikita_nielsen@hotmail.com",
  cvr: null,
  facebookUrl: "https://www.facebook.com/Blomsterdekorator",
};

/** The delivery area in words (owner interview, 16 Nov); not hers to edit. */
export const DELIVERY_AREA = "Holbæk og omegn";

/** "+45 28 25 74 13" → "tel:+4528257413" */
export function phoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** "Tuse Byvej 94, 4300 Tuse" */
export function shopAddress(shop: Shop): string {
  return `${shop.street}, ${shop.postcode} ${shop.town}`;
}
