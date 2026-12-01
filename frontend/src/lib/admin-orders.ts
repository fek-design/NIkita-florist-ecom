// What "I dag" (B2) and the order (B3) read from the backend, and the words
// she sees for it.
export type Kind = "delivery" | "funeral" | "pickup";
type Tier = "lille" | "mellem" | "stor";

export type DayOrder = {
  id: number;
  number: number;
  source: "web" | "phone";
  kind: Kind;
  pickupSlotHour: number | null;
  postcode: string | null;
  town: string | null;
  paid: boolean;
  bouquets: { name: string; tier: Tier; quantity: number }[];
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
    tier: Tier;
    quantity: number;
    cardMessage: string;
    wish: string;
  }[];
};

export const TIER: Record<Tier, string> = {
  lille: "Lille",
  mellem: "Mellem",
  stor: "Stor",
};

export const NOT_HOME: Record<NonNullable<OrderDetail["notHome"]>, string> = {
  door: "stil den ved døren",
  neighbour: "aflevér den hos en nabo",
  call_buyer: "ring til køberen",
};

/** 14 → "kl. 14–15" */
export const slot = (hour: number) => `kl. ${hour}–${hour + 1}`;

/** "2 × Fødselsdag · Mellem" */
export const bouquetName = (b: {
  name: string;
  tier: Tier;
  quantity: number;
}) => `${b.quantity > 1 ? `${b.quantity} × ` : ""}${b.name} · ${TIER[b.tier]}`;

/** "tirsdag 1. dec." */
export function dayName(date: string): string {
  return new Intl.DateTimeFormat("da-DK", {
    weekday: "long",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}
