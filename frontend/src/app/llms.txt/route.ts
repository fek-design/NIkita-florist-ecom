import { getDeliveryRules, getOccasions } from "@/lib/catalog";
import { llmsText } from "@/lib/llms";
import { getShop } from "@/lib/shop-server";
import { siteUrl } from "@/env";

/** /llms.txt, from the live shop details and catalogue (lib/llms.ts). */
export async function GET() {
  const [shop, rules, occasions] = await Promise.all([
    getShop(),
    getDeliveryRules(),
    getOccasions(),
  ]);
  return new Response(llmsText(shop, rules, occasions, siteUrl()), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600",
    },
  });
}
