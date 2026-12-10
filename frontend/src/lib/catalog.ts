import { cacheLife, cacheTag } from "next/cache";
import { backendFetch, hasBackend } from "@/lib/backend";

export type OccasionSummary = {
  slug: string;
  name: string;
  intro: string;
  fromPriceOere: number;
  soldOut: boolean;
  placeholder: boolean;
  /** Mellem's photo, else another size's (photo-direction). */
  mainPhoto: { url: string; alt: string } | null;
  /** The photo for the front page's large slot, if she added one. */
  heroPhoto: { url: string; alt: string } | null;
};

export type OccasionLink = { slug: string; name: string };

/**
 * Visible occasions in the owner's order, cached for minutes. If the backend
 * cannot be reached at request time, an empty list, so the pages still
 * render. The failure itself is never cached: the cached part throws, and
 * only a real answer is kept, so the products come back as soon as the
 * backend does. Without a backend address at all (CI's build) the cached
 * part is not entered (see `hasBackend`).
 */
export async function getOccasions(): Promise<OccasionSummary[]> {
  if (!hasBackend()) return [];
  try {
    return (await fetchOccasions()).occasions;
  } catch {
    return [];
  }
}

/**
 * The bouquet on the front page: the one she chose in "Anledninger"
 * (DD-23), or the first in her order when she chose none or it is hidden
 * (DD-04, spec catalog).
 */
export async function getFeatured(): Promise<OccasionSummary | null> {
  if (!hasBackend()) return null;
  try {
    const { occasions, featured } = await fetchOccasions();
    return occasions.find((o) => o.slug === featured) ?? occasions[0] ?? null;
  } catch {
    return null;
  }
}

async function fetchOccasions(): Promise<{
  occasions: OccasionSummary[];
  featured: string | null;
}> {
  "use cache";
  cacheLife("minutes");
  // Cleared at once when she changes the catalogue (vaerksted/opdater).
  cacheTag("catalogue");
  const res = await backendFetch("/occasions");
  if (!res.ok) throw new Error(`occasions: ${res.status}`);
  return (await res.json()) as {
    occasions: OccasionSummary[];
    featured: string | null;
  };
}

/** The occasions for the menu. */
export async function getOccasionLinks(): Promise<OccasionLink[]> {
  return (await getOccasions()).map(({ slug, name }) => ({ slug, name }));
}

export type Tier = "lille" | "mellem" | "stor";

/** A cart or order line's size: a tier, or "eget", the buyer's own amount
 *  (change custom-amount). */
export type LineSize = Tier | "eget";

export type OccasionDetail = {
  slug: string;
  name: string;
  intro: string;
  description: string;
  soldOut: boolean;
  placeholder: boolean;
  tiers: {
    tier: Tier;
    priceOere: number;
    sizeText: string;
    placeholder: boolean;
  }[];
  photos: OccasionPhoto[];
  /** "Eget beløb": at least Lille's price, at most this (custom-amount). */
  maxCustomAmountOere?: number;
};

export type OccasionPhoto = {
  url: string;
  alt: string;
  role: "main" | "scale" | "detail" | "hero";
  /** The size a main photo shows; null for the other roles. */
  tier: Tier | null;
};

/**
 * One occasion, or null when it does not exist or is hidden (404). When the
 * backend cannot be reached this throws instead, so a real bouquet never
 * shows "not found" (and the error is not cached).
 */
export async function getOccasion(
  slug: string,
): Promise<OccasionDetail | null> {
  "use cache";
  cacheLife("minutes");
  // Cleared at once when she changes the catalogue (vaerksted/opdater).
  cacheTag("catalogue");
  const res = await backendFetch(`/occasions/${encodeURIComponent(slug)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`occasion ${slug}: ${res.status}`);
  return (await res.json()) as OccasionDetail;
}

export type DeliveryRules = {
  deliveryFeeOere: number;
  sameDayCutoff: string;
  /** "HH:MM" the day before; null: no limit (Felix, 2 Dec: 18:00). */
  nextDayCutoff: string | null;
  deliveryWeekdays: number[];
  pickupEnabled: boolean;
  /** "Eget beløb" offered in the webshop (Nikita's switch, custom-amount). */
  customAmountEnabled: boolean;
  /** Price of a card per bouquet (the owner: 20 kr.). */
  cardPriceOere: number;
  /** Per weekday ("mon"…"sun"): [opens, closes] as "HH:MM"; closed days absent. */
  openingHours: Partial<Record<Weekday, [string, string]>>;
  placeholder: boolean;
};

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

/** The delivery facts, or null without a backend; a failure is not cached. */
export async function getDeliveryRules(): Promise<DeliveryRules | null> {
  if (!hasBackend()) return null;
  try {
    return await fetchDeliveryRules();
  } catch {
    return null;
  }
}

async function fetchDeliveryRules(): Promise<DeliveryRules> {
  "use cache";
  cacheLife("minutes");
  // Cleared at once when she changes the catalogue (vaerksted/opdater).
  cacheTag("catalogue");
  const res = await backendFetch("/delivery");
  if (!res.ok) throw new Error(`delivery: ${res.status}`);
  return (await res.json()) as DeliveryRules;
}
