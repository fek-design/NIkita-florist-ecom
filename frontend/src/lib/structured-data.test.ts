import { describe, expect, it } from "vitest";
import type { DeliveryRules } from "@/lib/catalog";
import { FALLBACK_SHOP } from "@/lib/shop";
import { faqData, floristData, jsonLd } from "./structured-data";

const rules = {
  openingHours: { mon: ["10:00", "17:00"], sat: ["10:00", "14:00"] },
} as unknown as DeliveryRules;

describe("floristData", () => {
  it("gives the same name, address and phone as the pages", () => {
    const d = floristData(
      { ...FALLBACK_SHOP, cvr: "34815356" },
      rules,
      "https://shop.dk",
    );
    expect(d["@type"]).toBe("Florist");
    expect(d.address).toMatchObject({
      streetAddress: "Tuse Byvej 94",
      postalCode: "4300",
      addressLocality: "Tuse",
      addressCountry: "DK",
    });
    expect(d.telephone).toBe(FALLBACK_SHOP.phone);
    expect(d.vatID).toBe("DK34815356");
    expect(d.openingHoursSpecification).toEqual([
      expect.objectContaining({
        dayOfWeek: "https://schema.org/Monday",
        opens: "10:00",
        closes: "17:00",
      }),
      expect.objectContaining({
        dayOfWeek: "https://schema.org/Saturday",
        closes: "14:00",
      }),
    ]);
  });

  it("leaves out what is not known yet", () => {
    const d = floristData(FALLBACK_SHOP, null, "https://shop.dk");
    expect(d).not.toHaveProperty("vatID");
    expect(d).not.toHaveProperty("openingHoursSpecification");
  });
});

describe("faqData and jsonLd", () => {
  it("turns questions into a FAQ and cannot close the script tag", () => {
    const out = jsonLd(
      faqData([
        {
          id: "x",
          topic: "data",
          question: "Hvad </script>?",
          answer: "Svar",
          words: [],
        },
      ]),
    );
    expect(out).not.toContain("</script>");
    expect(JSON.parse(out).mainEntity[0].acceptedAnswer.text).toBe("Svar");
  });
});
