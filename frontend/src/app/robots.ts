import type { MetadataRoute } from "next";
import { siteUrl } from "@/env";

/**
 * Search engines and AI crawlers are welcome (spec storefront, roadmap GEO);
 * the cart, checkout, orders and status page hold nothing to index. The back
 * office is deliberately not listed: robots.txt is public, so naming it would
 * advertise its address; its pages carry noindex instead.
 */
export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/kurv", "/betaling", "/ordre/", "/status"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
