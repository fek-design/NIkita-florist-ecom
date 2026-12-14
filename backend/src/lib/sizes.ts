import type { LineSize } from "../db/schema.js";
import { formatKroner } from "./money.js";

/** A line's size in words, the same on slips, emails, Stripe and the till. */
export const SIZE_NAME: Record<LineSize, string> = {
  lille: "Lille",
  mellem: "Mellem",
  stor: "Stor",
  eget: "Eget beløb",
};

/**
 * The size as the florist needs it: "Mellem", or for a custom amount
 * "Eget beløb 425 kr.", because the amount is what she makes it for.
 */
export function sizeText(tier: LineSize, unitPriceOere: number): string {
  return tier === "eget"
    ? `${SIZE_NAME.eget} ${formatKroner(unitPriceOere)}`
    : SIZE_NAME[tier];
}
