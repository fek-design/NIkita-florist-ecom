// schema.org data for search engines and AI answers (roadmap "SEO and GEO",
// hardening 10 Dec). Built from the same shop details and settings the pages
// show, so name, address and phone are the same everywhere (local SEO).
import type { DeliveryRules, Weekday } from "@/lib/catalog";
import type { HelpQuestion } from "@/lib/help";
import { DELIVERY_AREA, type Shop } from "@/lib/shop";

const DAY_NAMES: Record<Weekday, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

/** The shop as a schema.org Florist (a kind of LocalBusiness). */
export function floristData(
  shop: Shop,
  rules: DeliveryRules | null,
  base: string,
) {
  const hours = rules
    ? (Object.entries(rules.openingHours) as [Weekday, [string, string]][])
        .filter(([, h]) => !!h)
        .map(([day, [opens, closes]]) => ({
          "@type": "OpeningHoursSpecification",
          dayOfWeek: `https://schema.org/${DAY_NAMES[day]}`,
          opens,
          closes,
        }))
    : [];
  return {
    "@context": "https://schema.org",
    "@type": "Florist",
    "@id": `${base}/#butik`,
    name: shop.name,
    url: `${base}/`,
    logo: `${base}/brand/logo-full-sand-160w@3x.png`,
    image: `${base}/stand-ins/nikita.jpg`,
    telephone: shop.phone,
    email: shop.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: shop.street,
      postalCode: shop.postcode,
      addressLocality: shop.town,
      addressCountry: "DK",
    },
    areaServed: DELIVERY_AREA,
    currenciesAccepted: "DKK",
    ...(shop.cvr ? { vatID: `DK${shop.cvr}` } : {}),
    ...(hours.length ? { openingHoursSpecification: hours } : {}),
    ...(shop.facebookUrl ? { sameAs: [shop.facebookUrl] } : {}),
  };
}

/** The help page's questions as a schema.org FAQPage. */
export function faqData(questions: HelpQuestion[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((q) => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: { "@type": "Answer", text: q.answer },
    })),
  };
}

/** For <script type="application/ld+json">: "<" escaped so no text can end
 *  the tag. */
export function jsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
