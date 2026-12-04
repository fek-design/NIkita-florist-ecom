import { cacheLife, cacheTag } from "next/cache";
import { backendFetch, hasBackend } from "@/lib/backend";
import { FALLBACK_SHOP, type Shop } from "@/lib/shop";

/**
 * Her details from the database (DD-44), cached for minutes like the
 * catalogue. A failure is not cached: the cached part throws and only the
 * caller falls back.
 */
export async function getShop(): Promise<Shop> {
  // CI's build has no backend; see `hasBackend`.
  if (!hasBackend()) return FALLBACK_SHOP;
  try {
    return await fetchShop();
  } catch {
    return FALLBACK_SHOP;
  }
}

async function fetchShop(): Promise<Shop> {
  "use cache";
  cacheLife("minutes");
  // Cleared at once when she saves her details (vaerksted/opdater).
  cacheTag("shop");
  const res = await backendFetch("/shop");
  if (!res.ok) throw new Error(`shop: ${res.status}`);
  return (await res.json()) as Shop;
}
