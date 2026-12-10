import type { Metadata } from "next";
import { HelpList } from "@/components/help-list";
import { getDeliveryRules } from "@/lib/catalog";
import { weekdaysInWords } from "@/lib/dates";
import { kroner } from "@/lib/format";
import { helpQuestions } from "@/lib/help";
import { JsonLd } from "@/components/json-ld";
import { faqData } from "@/lib/structured-data";
import { openingHoursInWords } from "@/lib/opening-hours";
import { DELIVERY_AREA, phoneHref, shopAddress } from "@/lib/shop";
import { getShop } from "@/lib/shop-server";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Hjælp · Nikita Nielsen",
  description:
    "Svar på det, kunder spørger mest om: levering, priser, betaling, fortrydelse og reklamation hos Nikita Nielsen i Tuse.",
  alternates: { canonical: "/hjaelp" },
};

const PENDING = "(følger)";

/** The help page (change legal-and-help-pages; Felix's idea, 5 Dec). */
export default async function HelpPage() {
  const [shop, rules] = await Promise.all([getShop(), getDeliveryRules()]);
  const questions = helpQuestions({
    fee: rules ? kroner(rules.deliveryFeeOere) : PENDING,
    card: rules ? kroner(rules.cardPriceOere) : PENDING,
    days: rules ? weekdaysInWords(rules.deliveryWeekdays) : PENDING,
    cutoff: rules?.nextDayCutoff
      ? `kl. ${Number(rules.nextDayCutoff.slice(0, 2))}`
      : PENDING,
    hours: rules ? openingHoursInWords(rules.openingHours) : PENDING,
    area: DELIVERY_AREA,
    address: shopAddress(shop),
  });
  return (
    <div className={styles.page}>
      <JsonLd data={faqData(questions)} />
      <h1>Hjælp</h1>
      <HelpList
        questions={questions}
        phone={shop.phone}
        phoneHref={phoneHref(shop.phone)}
      />
      <section className={styles.contact} aria-labelledby="fandt-du">
        <h2 id="fandt-du">Fandt du ikke svaret?</h2>
        <p>
          Ring til Nikita på <a href={phoneHref(shop.phone)}>{shop.phone}</a>{" "}
          eller skriv til <a href={`mailto:${shop.email}`}>{shop.email}</a>.
        </p>
      </section>
    </div>
  );
}
