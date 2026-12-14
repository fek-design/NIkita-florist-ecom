// Read-only queries for the storefront. Each takes the database as an
// argument, so tests can pass the test database.
import { MAX_CUSTOM_AMOUNT_OERE } from "../orders/pricing.js";
import { and, asc, count, eq, gte, inArray, min } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "../db/schema.js";
import { hoursAndMinutes } from "../lib/danish-time.js";

export type Db = PostgresJsDatabase<typeof schema>;

const {
  occasions,
  occasionTiers,
  occasionPhotos,
  deliveryPostcodes,
  closedDates,
  shopSettings,
} = schema;

/** An occasion is only offered when all three tiers exist (spec). */
const TIERS_REQUIRED = 3;

export type OccasionSummary = {
  slug: string;
  name: string;
  intro: string;
  fromPriceOere: number;
  soldOut: boolean;
  placeholder: boolean;
  /** The Mellem photo, else Lille, else Stor (photo-direction). */
  mainPhoto: { url: string; alt: string } | null;
  /** The bouquet's own front-page photo, if it has one. */
  heroPhoto: { url: string; alt: string } | null;
};

/** Visible, complete occasions in the owner's order. */
export async function listOccasions(db: Db): Promise<OccasionSummary[]> {
  const rows = await db
    .select({
      id: occasions.id,
      slug: occasions.slug,
      name: occasions.name,
      intro: occasions.intro,
      soldOut: occasions.isSoldOut,
      placeholder: occasions.isPlaceholder,
      fromPriceOere: min(occasionTiers.priceOere),
      tierCount: count(occasionTiers.tier),
    })
    .from(occasions)
    .innerJoin(occasionTiers, eq(occasionTiers.occasionId, occasions.id))
    .where(eq(occasions.isVisible, true))
    .groupBy(occasions.id)
    .orderBy(asc(occasions.sortOrder), asc(occasions.name));

  const complete = rows.filter((r) => r.tierCount === TIERS_REQUIRED);
  const { main, hero } = await listPhotos(
    db,
    complete.map((r) => r.id),
  );

  return complete.map((r) => ({
    slug: r.slug,
    name: r.name,
    intro: r.intro,
    fromPriceOere: r.fromPriceOere!,
    soldOut: r.soldOut,
    placeholder: r.placeholder,
    mainPhoto: main.get(r.id) ?? null,
    heroPhoto: hero.get(r.id) ?? null,
  }));
}

/**
 * The occasion the owner put on the front page (DD-23), as its slug, or null
 * when she chose none or it is not offered (hidden or incomplete): the
 * storefront then features the first one (spec catalog).
 */
export async function featuredSlug(
  db: Db,
  offered: OccasionSummary[],
): Promise<string | null> {
  const [row] = await db
    .select({ slug: occasions.slug })
    .from(shopSettings)
    .innerJoin(occasions, eq(occasions.id, shopSettings.featuredOccasionId));
  return row && offered.some((o) => o.slug === row.slug) ? row.slug : null;
}

/** Which size's photo stands for the bouquet in lists: Mellem, the size
 * the occasion page opens on (Felix, 9 Dec), then Lille, then Stor. */
const LIST_PHOTO_ORDER: schema.Tier[] = ["mellem", "lille", "stor"];

async function listPhotos(db: Db, occasionIds: number[]) {
  type Photo = { url: string; alt: string };
  const main = new Map<number, Photo>();
  const hero = new Map<number, Photo>();
  if (occasionIds.length === 0) return { main, hero };
  const photos = await db
    .select({
      occasionId: occasionPhotos.occasionId,
      url: occasionPhotos.url,
      alt: occasionPhotos.alt,
      role: occasionPhotos.role,
      tier: occasionPhotos.tier,
    })
    .from(occasionPhotos)
    .where(
      and(
        inArray(occasionPhotos.occasionId, occasionIds),
        inArray(occasionPhotos.role, ["main", "hero"]),
      ),
    );
  const rank = (tier: schema.Tier | null) =>
    tier ? LIST_PHOTO_ORDER.indexOf(tier) : LIST_PHOTO_ORDER.length;
  photos.sort((a, b) => rank(a.tier) - rank(b.tier));
  for (const p of photos) {
    const into = p.role === "hero" ? hero : main;
    if (!into.has(p.occasionId)) {
      into.set(p.occasionId, { url: p.url, alt: p.alt });
    }
  }
  return { main, hero };
}

export type OccasionDetail = {
  slug: string;
  name: string;
  intro: string;
  description: string;
  soldOut: boolean;
  placeholder: boolean;
  tiers: {
    tier: schema.Tier;
    priceOere: number;
    sizeText: string;
    placeholder: boolean;
  }[];
  photos: {
    url: string;
    alt: string;
    role: schema.PhotoRole;
    /** The size a main photo shows; null for other roles. */
    tier: schema.Tier | null;
  }[];
  /** "Eget beløb" (custom-amount): at least Lille's price, at most this. */
  maxCustomAmountOere: number;
};

/** One visible, complete occasion, or null (the route answers 404). */
export async function getOccasion(
  db: Db,
  slug: string,
): Promise<OccasionDetail | null> {
  const [occasion] = await db
    .select()
    .from(occasions)
    .where(and(eq(occasions.slug, slug), eq(occasions.isVisible, true)));
  if (!occasion) return null;

  // Enum order: lille, mellem, stor.
  const tiers = await db
    .select({
      tier: occasionTiers.tier,
      priceOere: occasionTiers.priceOere,
      sizeText: occasionTiers.sizeText,
      placeholder: occasionTiers.isPlaceholder,
    })
    .from(occasionTiers)
    .where(eq(occasionTiers.occasionId, occasion.id))
    .orderBy(asc(occasionTiers.tier));
  if (tiers.length !== TIERS_REQUIRED) return null;

  // Enum order puts main first, then scale, detail and hero; main photos
  // by size (lille, mellem, stor).
  const photos = await db
    .select({
      url: occasionPhotos.url,
      alt: occasionPhotos.alt,
      role: occasionPhotos.role,
      tier: occasionPhotos.tier,
    })
    .from(occasionPhotos)
    .where(eq(occasionPhotos.occasionId, occasion.id))
    .orderBy(
      asc(occasionPhotos.role),
      asc(occasionPhotos.tier),
      asc(occasionPhotos.sortOrder),
      asc(occasionPhotos.id),
    );

  return {
    slug: occasion.slug,
    name: occasion.name,
    intro: occasion.intro,
    description: occasion.description,
    soldOut: occasion.isSoldOut,
    placeholder: occasion.isPlaceholder,
    tiers,
    photos,
    maxCustomAmountOere: MAX_CUSTOM_AMOUNT_OERE,
  };
}

export type DeliveryRules = {
  deliveryFeeOere: number;
  sameDayCutoff: string;
  /** "HH:MM" the day before, or null. */
  nextDayCutoff: string | null;
  deliveryWeekdays: number[];
  closedDates: { date: string; reason: string }[];
  pickupEnabled: boolean;
  /** "Eget beløb" offered in the webshop (change custom-amount). */
  customAmountEnabled: boolean;
  /** Price of a card per bouquet, shown before adding (P3). */
  cardPriceOere: number;
  openingHours: Partial<Record<schema.Weekday, [string, string]>>;
  placeholder: boolean;
};

/** Public delivery rules; closed dates from `today` (Danish date) on. */
export async function getDeliveryRules(
  db: Db,
  today: string,
): Promise<DeliveryRules | null> {
  const [settings] = await db.select().from(shopSettings);
  if (!settings) return null;
  const closed = await db
    .select({ date: closedDates.date, reason: closedDates.reason })
    .from(closedDates)
    .where(gte(closedDates.date, today))
    .orderBy(asc(closedDates.date));
  return {
    deliveryFeeOere: settings.deliveryFeeOere,
    sameDayCutoff: hoursAndMinutes(settings.sameDayCutoff),
    nextDayCutoff: settings.nextDayCutoff
      ? hoursAndMinutes(settings.nextDayCutoff)
      : null,
    deliveryWeekdays: [...settings.deliveryWeekdays].sort((a, b) => a - b),
    closedDates: closed,
    pickupEnabled: settings.pickupEnabled,
    customAmountEnabled: settings.customAmountEnabled,
    cardPriceOere: settings.cardPriceOere,
    openingHours: settings.openingHours,
    placeholder: settings.isPlaceholder,
  };
}

export type PostcodeCheck = {
  postcode: string;
  inZone: boolean;
  town: string | null;
  feeOere: number | null;
  pickupOffered: boolean;
};

/** Whether the shop delivers to a postcode, and whether pickup is offered. */
export async function checkPostcode(
  db: Db,
  postcode: string,
): Promise<PostcodeCheck | null> {
  const [settings] = await db
    .select({
      fee: shopSettings.deliveryFeeOere,
      pickup: shopSettings.pickupEnabled,
    })
    .from(shopSettings);
  if (!settings) return null;
  const [zone] = await db
    .select({ town: deliveryPostcodes.town })
    .from(deliveryPostcodes)
    .where(eq(deliveryPostcodes.postcode, postcode));
  return {
    postcode,
    inZone: Boolean(zone),
    town: zone?.town ?? null,
    feeOere: zone ? settings.fee : null,
    pickupOffered: settings.pickup,
  };
}

export type Place = { postcode: string; town: string };

/**
 * Places on the delivery list whose postcode or town starts with what was
 * typed (occasion-page-choices, spec catalog). Case-insensitive; at most
 * eight; never anything outside the list.
 */
export async function findPlaces(db: Db, query: string): Promise<Place[]> {
  const q = query.trim().toLocaleLowerCase("da-DK");
  if (!q) return [];
  const all = await db
    .select({
      postcode: deliveryPostcodes.postcode,
      town: deliveryPostcodes.town,
    })
    .from(deliveryPostcodes);
  // The list is short (the owner's zone), so it is filtered here rather
  // than in SQL, where Danish letters and case would need extra care.
  return all
    .filter(
      (p) =>
        p.postcode.startsWith(q) ||
        p.town.toLocaleLowerCase("da-DK").startsWith(q) ||
        p.town
          .toLocaleLowerCase("da-DK")
          .split(/[\s-]+/)
          .some((word) => word.startsWith(q)),
    )
    .sort((a, b) => a.postcode.localeCompare(b.postcode))
    .slice(0, 8);
}
