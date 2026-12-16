// The shop's details in one place (spec shop-details, DD-44): what the
// website, the footer and the emails show, and where order slips go.
import type { Db } from "../catalog/queries.js";
import { shopDetails } from "../db/schema.js";

export type ShopDetails = {
  name: string;
  street: string;
  postcode: string;
  town: string;
  phone: string;
  email: string;
  cvr: string | null;
  facebookUrl: string | null;
  ordersEmail: string;
};

/** Used when the row is missing (a fresh database before migration 0010). */
export const FALLBACK_SHOP: ShopDetails = {
  name: "Nikita Nielsen",
  street: "Tuse Byvej 94",
  postcode: "4300",
  town: "Tuse",
  phone: "+45 28 25 74 13",
  email: "Nikita_nielsen@hotmail.com",
  cvr: null,
  facebookUrl: "https://www.facebook.com/Blomsterdekorator",
  ordersEmail: "Nikita_nielsen@hotmail.com",
};

export async function getShopDetails(db: Db): Promise<ShopDetails> {
  const [row] = await db.select().from(shopDetails);
  if (!row) return FALLBACK_SHOP;
  return {
    name: row.name,
    street: row.street,
    postcode: row.postcode,
    town: row.town,
    phone: row.phone,
    email: row.email,
    cvr: row.cvr,
    facebookUrl: row.facebookUrl,
    ordersEmail: row.ordersEmail,
  };
}

/** "Tuse Byvej 94, 4300 Tuse" */
export function shopAddress(shop: ShopDetails): string {
  return `${shop.street}, ${shop.postcode} ${shop.town}`;
}
