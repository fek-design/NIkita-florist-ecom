import type { MetadataRoute } from "next";
import { getOccasions } from "@/lib/catalog";
import { siteUrl } from "@/env";

/**
 * Spec storefront "Findable pages": the front page, the category page,
 * every visible occasion page, the help page and the two legal documents.
 * Not the cart, checkout, orders or status.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const occasions = await getOccasions();
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/anledninger`, changeFrequency: "weekly", priority: 0.8 },
    ...occasions.map((o) => ({
      url: `${base}/anledning/${o.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    { url: `${base}/hjaelp`, changeFrequency: "monthly", priority: 0.5 },
    {
      url: `${base}/handelsbetingelser`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${base}/privatlivspolitik`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
