import { describe, expect, it } from "vitest";
import type { DeliveryRules, OccasionSummary } from "@/lib/catalog";
import { FALLBACK_SHOP } from "@/lib/shop";
import { llmsText } from "./llms";

const occasion = (over: Partial<OccasionSummary>): OccasionSummary => ({
  slug: "tak",
  name: "Tak",
  intro: "Buketter til at sige tak.",
  fromPriceOere: 25000,
  soldOut: false,
  placeholder: false,
  mainPhoto: null,
  heroPhoto: null,
  ...over,
});

describe("llmsText", () => {
  it("states the shop, and real prices only", () => {
    const text = llmsText(
      FALLBACK_SHOP,
      null,
      [occasion({}), occasion({ slug: "x", name: "X", placeholder: true })],
      "https://shop.dk",
    );
    expect(text.startsWith("# Nikita Nielsen\n")).toBe(true);
    expect(text).toContain("Tuse Byvej 94, 4300 Tuse");
    expect(text).toContain(
      "[Tak](https://shop.dk/anledning/tak): Buketter til at sige tak. Fra 250 kr.",
    );
    expect(text).toContain(
      "[X](https://shop.dk/anledning/x): Buketter til at sige tak. Pris følger.",
    );
  });

  it("gives delivery facts from her settings", () => {
    const rules = {
      openingHours: { mon: ["10:00", "17:00"] },
      deliveryWeekdays: [1, 2, 3, 4, 5, 6],
      deliveryFeeOere: 8000,
      nextDayCutoff: "14:00:00",
      pickupEnabled: true,
    } as unknown as DeliveryRules;
    const text = llmsText(FALLBACK_SHOP, rules, [], "https://shop.dk");
    expect(text).toContain("for 80 kr.");
    expect(text).toContain(
      "Bestil senest kl. 14 dagen før, du ønsker levering",
    );
    expect(text).toContain("Afhentning i butikken er gratis");
  });
});
