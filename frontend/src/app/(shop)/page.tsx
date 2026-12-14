import type { Metadata } from "next";
import Link from "next/link";
import { ClockIcon, MapTrifoldIcon, PhoneIcon } from "@/components/icons";
import { OccasionCard } from "@/components/occasion-card";
import { Photo } from "@/components/photo";
import { getDeliveryRules, getFeatured, getOccasions } from "@/lib/catalog";
import { kroner } from "@/lib/format";
import { openingHoursInWords } from "@/lib/opening-hours";
import { phoneHref, shopAddress } from "@/lib/shop";
import { getShop } from "@/lib/shop-server";
import { heroPhoto } from "@/lib/hero";
import { NIKITA_PHOTO } from "@/lib/shop-photos";
import { JsonLd } from "@/components/json-ld";
import { floristData } from "@/lib/structured-data";
import { siteUrl } from "@/env";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Nikita Nielsen · Blomster fra Tuse",
  description:
    "Håndbundne buketter fra Nikitas værksted i Tuse. Levering i Holbæk og omegn, eller hent selv i butikken.",
  alternates: { canonical: "/" },
};

/**
 * Front page, built from Felix's design (DD-01) as hi-fi v2 S1: hero, the
 * line into the recommendation (DD-22), the featured bouquet (DD-04), the
 * top four occasions (DD-13), "Se alle", and "Besøg Nikita".
 */
export default async function Home() {
  const [occasions, featured, rules] = await Promise.all([
    getOccasions(),
    getFeatured(),
    getDeliveryRules(),
  ]);
  // The featured bouquet is hers to choose (DD-23); the top four follow her
  // order until there are orders to rank by (DD-13).
  const topFour = occasions.slice(0, 4);
  const shop = await getShop();
  const address = shopAddress(shop);

  return (
    <>
      {/* The shop for search engines and AI answers: name, address, phone,
          hours, the same as on the page (local SEO, GEO). */}
      <JsonLd data={floristData(shop, rules, siteUrl())} />
      {/* From 1024 px the photo and Månedens buket sit side by side, 7 and
          5 columns like the occasion page (DD-69, Felix, 10 Dec). */}
      <div className={styles.top}>
        <div className={styles.hero}>
          {/* Månedens buket's hero photo, or the shop's own (own-photos). */}
          <Photo
            photo={heroPhoto(featured)}
            ratio={4 / 5}
            sizes="(min-width: 1024px) 648px, 100vw"
            priority
          />
        </div>

        <section className={styles.featured} aria-labelledby="anbefaling">
          {/* V0.4 (Felix, 5 Dec): the recommendation directly under its own
            photo, then the shop sentence as a quiet Sand line. The sentence
            stays the page's h1 for search engines (P10); it comes after the
            group in the source too, so the reading order is the visual one
            (WCAG 1.3.2). */}
          {featured && (
            <div className={styles.pick}>
              <p className={styles.label}>Månedens buket</p>
              <h2 id="anbefaling" className={styles.featuredName}>
                {featured.name}
              </h2>
              <Link
                href={`/anledning/${featured.slug}`}
                className={styles.primary}
              >
                Se fra {kroner(featured.fromPriceOere)}
              </Link>
            </div>
          )}
          <h1 className={styles.intro}>
            Håndbundne buketter fra Nikitas værksted i Tuse.
          </h1>
        </section>
      </div>

      <section className={styles.occasions} aria-labelledby="anledninger">
        <h2 id="anledninger">Hvad betyder blomsterne for dig?</h2>
        <ul className={styles.grid}>
          {topFour.map((occasion) => (
            <li key={occasion.slug}>
              <OccasionCard occasion={occasion} />
            </li>
          ))}
        </ul>
        <Link href="/anledninger" className={styles.secondary}>
          Se alle
        </Link>
      </section>

      <section
        className={styles.visit}
        id="besoeg"
        aria-labelledby="besoeg-titel"
      >
        <div className={styles.visitPhoto}>
          <Photo photo={NIKITA_PHOTO} ratio={168 / 227} sizes="45vw" />
        </div>
        <div className={styles.visitText}>
          <h2 id="besoeg-titel">Besøg Nikita</h2>
          <p>
            Uddannet blomsterdekoratør, med værksted. Jeg laver alt i binderi,
            kun fantasien sætter grænser. Kontakt mig gerne for inspiration og
            ideer.
          </p>
        </div>
        {/* More about the shop (Felix, 27 Nov, DD-34), and from V0.4 (5 Dec)
            the facts as rows like the footer's, so the phone number is no
            longer hidden in the running text. */}
        <p className={styles.story}>
          Butikken og værkstedet ligger i Tuse, lidt uden for Holbæk. Her kan du
          hente din bestilling på det tidspunkt, du har valgt, eller ringe og
          høre om en buket til en særlig lejlighed.
        </p>
        <ul className={styles.facts}>
          <li>
            <a
              className={styles.fact}
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
            >
              <MapTrifoldIcon />
              <span>{address}</span>
            </a>
          </li>
          <li>
            <a className={styles.fact} href={phoneHref(shop.phone)}>
              <PhoneIcon />
              <span>{shop.phone}</span>
            </a>
          </li>
          {rules && Object.keys(rules.openingHours).length > 0 && (
            <li className={styles.fact}>
              <ClockIcon />
              <span>
                Åbent {openingHoursInWords(rules.openingHours)}
                {rules.placeholder && <em className="muted"> · Eksempel</em>}
              </span>
            </li>
          )}
        </ul>
      </section>
    </>
  );
}
