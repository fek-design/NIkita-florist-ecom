// The cart lives in the browser (spec storefront: "Cart kept across
// visits"). One delivery or pickup per order (defaults confirmed 19 Nov),
// so the cart holds one delivery choice and any number of bouquets.
import type { LineSize } from "@/lib/catalog";

const KEY = "nn-kurv";
const listeners = new Set<() => void>();

export type CartDelivery =
  | {
      fulfilment: "delivery";
      postcode: string;
      town: string;
      feeOere: number;
      date: string;
    }
  | {
      fulfilment: "pickup";
      date: string;
      pickupSlotHour: number;
    };

export type CartLine = {
  slug: string;
  name: string;
  /** A size, or "eget": then unitPriceOere is the buyer's own amount, which
   *  checkout sends and the server checks against the bounds. */
  tier: LineSize;
  quantity: number;
  /** For showing only: checkout recalculates every price on the server. */
  unitPriceOere: number;
  /**
   * Set by the price check when an "Eget beløb" is now below the occasion's
   * Lille price: the line stays, marked and out of the total, until the
   * buyer changes it (custom-amount D6). Never silently repriced.
   */
  belowMinimumOere?: number;
  cardMessage: string;
  /** The card's price per bouquet when added; 0 or absent without a card. */
  cardPriceOere?: number;
  /** Wishes for this bouquet (occasion-page-choices); may be empty. */
  wish?: string;
  /** The occasion's main photo when added, for the cart's thumbnail. */
  photo?: { url: string; alt: string };
};

export type Cart = { delivery: CartDelivery | null; lines: CartLine[] };

const EMPTY: Cart = { delivery: null, lines: [] };
let cached: { raw: string | null; cart: Cart } = { raw: null, cart: EMPTY };

/** The cart, or an empty one. The same object until it changes. */
export function getCart(): Cart {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === cached.raw) return cached.cart;
    const cart = raw ? (JSON.parse(raw) as Cart) : EMPTY;
    cached = { raw, cart: Array.isArray(cart.lines) ? cart : EMPTY };
    return cached.cart;
  } catch {
    return EMPTY;
  }
}

export function getServerCart(): Cart {
  return EMPTY;
}

function save(cart: Cart) {
  try {
    localStorage.setItem(KEY, JSON.stringify(cart));
  } catch {
    // Private browsing or full storage: the cart lasts for this page only.
  }
  listeners.forEach((l) => l());
}

export function cartCount(): number {
  return getCart().lines.reduce((sum, l) => sum + (l.quantity || 0), 0);
}

export function subscribeToCart(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function sameDelivery(a: CartDelivery, b: CartDelivery): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Adds a bouquet. If the cart already holds bouquets for another delivery,
 * nothing changes and "conflict" comes back, so the page can ask first.
 */
export function addToCart(
  line: CartLine,
  delivery: CartDelivery,
): "added" | "conflict" {
  const cart = getCart();
  if (
    cart.lines.length > 0 &&
    cart.delivery &&
    !sameDelivery(cart.delivery, delivery)
  ) {
    return "conflict";
  }
  save({ delivery, lines: [...cart.lines, line] });
  return "added";
}

/** After the customer agreed: the whole cart moves to the new delivery. */
export function addMovingDelivery(line: CartLine, delivery: CartDelivery) {
  save({ delivery, lines: [...getCart().lines, line] });
}

/**
 * "Ret" from the cart (agent walkthroughs 10 Dec, A3): the first bouquet is
 * replaced by its edited version and the whole cart takes the new delivery,
 * instead of a second bouquet being added.
 */
export function replaceFirstLine(line: CartLine, delivery: CartDelivery) {
  const [, ...rest] = getCart().lines;
  save({ delivery, lines: [line, ...rest] });
}

export function notifyCartChanged() {
  listeners.forEach((l) => l());
}

export const MAX_QUANTITY = 10;

/** Quantity of one line, kept within 1–10 (spec: quantity 1–10). */
export function setQuantity(index: number, quantity: number) {
  const cart = getCart();
  if (!cart.lines[index]) return;
  const q = Math.min(MAX_QUANTITY, Math.max(1, Math.round(quantity)));
  save({
    ...cart,
    lines: cart.lines.map((l, i) => (i === index ? { ...l, quantity: q } : l)),
  });
}

/** Removes one line; an empty cart forgets its delivery too. */
export function removeLine(index: number) {
  const cart = getCart();
  const lines = cart.lines.filter((_, i) => i !== index);
  save({ delivery: lines.length > 0 ? cart.delivery : null, lines });
}

/** Replaces the lines, e.g. after prices were refreshed. */
export function replaceLines(lines: CartLine[]) {
  const cart = getCart();
  save({ delivery: lines.length > 0 ? cart.delivery : null, lines });
}

/** After a paid order. */
export function clearCart() {
  save(EMPTY);
}

/** What the customer sees before checkout; the server prices the order. */
export function cartTotals(cart: Cart) {
  const bouquetsOere = cart.lines.reduce(
    (sum, l) =>
      l.belowMinimumOere
        ? sum
        : sum + (l.unitPriceOere + (l.cardPriceOere ?? 0)) * l.quantity,
    0,
  );
  const feeOere =
    cart.delivery?.fulfilment === "delivery" ? cart.delivery.feeOere : 0;
  return { bouquetsOere, feeOere, totalOere: bouquetsOere + feeOere };
}
