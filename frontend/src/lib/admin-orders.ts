// What "I dag" (B2) and the order (B3) read from the backend, and the words
// she sees for it.
import type { LineSize } from "@/lib/catalog";
import { SIZE_NAME } from "@/lib/sizes";
import { kroner } from "@/lib/format";

export type Kind = "delivery" | "funeral" | "pickup";
type Tier = "lille" | "mellem" | "stor";

export type DayOrder = {
  id: number;
  number: number;
  source: "web" | "phone";
  kind: Kind;
  pickupSlotHour: number | null;
  /** The recipient of a delivery, the buyer of a pickup. */
  name: string;
  latestTime: string | null;
  postcode: string | null;
  town: string | null;
  paid: boolean;
  bouquets: {
    name: string;
    tier: LineSize;
    unitPriceOere?: number;
    quantity: number;
  }[];
};

export type Day = {
  date: string;
  counts: Record<Kind, number>;
  limits: { delivery: number; funeral: number };
  orders: DayOrder[];
};

export type Days = { today: string; days: Day[] };

export type OrderDetail = {
  id: number;
  number: number;
  source: "web" | "phone" | "shop";
  kind: Kind;
  date: string;
  pickupSlotHour: number | null;
  latestTime: string | null;
  notHome: "door" | "neighbour" | "call_buyer" | null;
  recipient: {
    name: string | null;
    address: string | null;
    postcode: string | null;
    town: string | null;
    phone: string | null;
  } | null;
  buyer: { name: string; phone: string; email: string | null };
  payment: {
    state: "paid" | "unpaid" | "pending" | "expired" | "refunded";
    channel: "stripe" | "at_pickup" | "in_shop";
    totalOere: number;
  };
  comment: string | null;
  bouquets: {
    name: string;
    tier: LineSize;
    unitPriceOere?: number;
    quantity: number;
    cardMessage: string;
    wish: string;
  }[];
};

export const TIER = SIZE_NAME;

export const NOT_HOME: Record<NonNullable<OrderDetail["notHome"]>, string> = {
  door: "Stil den ved døren",
  neighbour: "Aflevér den hos en nabo",
  call_buyer: "Ring til køberen",
};

/** 14 → "kl. 14–15" */
export const slot = (hour: number) => `kl.\u00a0${hour}–${hour + 1}`;

/** "2 × Fødselsdag, mellem buket": occasion and size told apart in words.
 *  A custom amount: "Fødselsdag, buket til 425 kr." (custom-amount). */
export const bouquetName = (b: {
  name: string;
  tier: LineSize;
  unitPriceOere?: number;
  quantity: number;
}) => {
  const count = b.quantity > 1 ? `${b.quantity} × ` : "";
  const noun = b.quantity > 1 ? "buketter" : "buket";
  return b.tier === "eget"
    ? `${count}${b.name}, ${noun} til ${b.unitPriceOere ? kroner(b.unitPriceOere) : "eget beløb"}`
    : `${count}${b.name}, ${TIER[b.tier].toLowerCase()} ${noun}`;
};

/** What kind of job: "Levering", "Levering til bisættelse", "Afhentning". */
export const KIND: Record<Kind, string> = {
  delivery: "Levering",
  funeral: "Levering til bisættelse",
  pickup: "Afhentning i butikken",
};

/** "tirsdag 1. dec." */
export function dayName(date: string): string {
  return new Intl.DateTimeFormat("da-DK", {
    weekday: "long",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

/** What the till offers (GET /vaerksted/till). */
export type TillData = {
  occasions: {
    id: number;
    name: string;
    soldOut: boolean;
    tiers: { tier: Tier; priceOere: number }[];
  }[];
  cardPriceOere: number;
  /** Ceiling for "Eget beløb" (change custom-amount). */
  maxCustomAmountOere?: number;
};
