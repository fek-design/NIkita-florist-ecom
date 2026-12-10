// Sizes and "Eget beløb" for client and server code alike (change
// custom-amount). No server imports here: client components use it.
import type { LineSize } from "@/lib/catalog";

/** Sizes in words, the same in the shop, the cart and the back office. */
export const SIZE_NAME: Record<LineSize, string> = {
  lille: "Lille",
  mellem: "Mellem",
  stor: "Stor",
  eget: "Eget beløb",
};

/** Ceiling for "Eget beløb" when the backend does not say (5.000 kr.). */
export const DEFAULT_MAX_CUSTOM_OERE = 500_000;

/**
 * Reads what the buyer typed as whole kroner ("425", "1.250", "425 kr.")
 * and checks it against the bounds; the server checks the same.
 */
export function customAmount(
  typed: string,
  minOere: number,
  maxOere: number,
): { oere: number; ok: boolean } | null {
  const cleaned = typed.replace(/kr\.?/i, "").replace(/[\s.]/g, "").trim();
  if (!/^[0-9]+$/.test(cleaned)) return cleaned ? { oere: 0, ok: false } : null;
  const oere = Number(cleaned) * 100;
  return { oere, ok: oere >= minOere && oere <= maxOere };
}
