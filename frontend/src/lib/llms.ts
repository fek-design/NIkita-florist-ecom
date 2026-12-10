// /llms.txt (llmstxt.org): the shop in plain Markdown for AI assistants
// (roadmap GEO: "added as a low-cost experiment, its effect is unproven").
// Built from the same live details as the pages, so it is never out of date.
// Placeholder prices are not stated as facts: an AI would quote them.
import type { DeliveryRules, OccasionSummary } from "@/lib/catalog";
import { weekdaysInWords } from "@/lib/dates";
import { kroner } from "@/lib/format";
import { openingHoursInWords } from "@/lib/opening-hours";
import { DELIVERY_AREA, shopAddress, type Shop } from "@/lib/shop";

export function llmsText(
  shop: Shop,
  rules: DeliveryRules | null,
  occasions: OccasionSummary[],
  base: string,
): string {
  const lines = [
    `# ${shop.name}`,
    "",
    `> Blomsterbutik i ${shop.town} ved Holbæk. Håndbundne buketter til enhver anledning, leveret i ${DELIVERY_AREA} eller hentet i butikken. Bestil og betal på ${base}/.`,
    "",
    "## Butikken",
    "",
    `- Adresse: ${shopAddress(shop)}`,
    `- Telefon: ${shop.phone}`,
    `- E-mail: ${shop.email}`,
    ...(shop.cvr ? [`- CVR-nr.: ${shop.cvr}`] : []),
    ...(rules
      ? [`- Åbningstider: ${openingHoursInWords(rules.openingHours)}`]
      : []),
    "",
    "## Levering og afhentning",
    "",
    ...(rules
      ? [
          `- Levering i ${DELIVERY_AREA} ${weekdaysInWords(rules.deliveryWeekdays)} for ${kroner(rules.deliveryFeeOere)}`,
          ...(rules.nextDayCutoff
            ? [
                `- Bestil senest kl. ${Number(rules.nextDayCutoff.slice(0, 2))} dagen før, du ønsker levering`,
              ]
            : []),
          ...(rules.pickupEnabled ? [`- Afhentning i butikken er gratis`] : []),
        ]
      : [`- Se ${base}/hjaelp`]),
    "",
    "## Buketter",
    "",
    "Hver anledning findes i tre størrelser: Lille, Mellem og Stor. Priser er inkl. moms.",
    "",
    ...occasions.map(
      (o) =>
        `- [${o.name}](${base}/anledning/${o.slug}): ${o.intro}${o.placeholder ? " Pris følger." : ` Fra ${kroner(o.fromPriceOere)}`}${o.soldOut ? " Udsolgt lige nu." : ""}`,
    ),
    "",
    "## Mere",
    "",
    `- [Hjælp: spørgsmål og svar](${base}/hjaelp)`,
    `- [Handelsbetingelser](${base}/handelsbetingelser)`,
    `- [Privatlivspolitik](${base}/privatlivspolitik)`,
    "",
  ];
  return lines.join("\n");
}
