import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal-page";
import { getDeliveryRules } from "@/lib/catalog";
import { weekdaysInWords } from "@/lib/dates";
import { kroner } from "@/lib/format";
import { KEY_TERMS, LEGAL_DATE } from "@/lib/key-terms";
import { openingHoursInWords } from "@/lib/opening-hours";
import { DELIVERY_AREA, phoneHref, shopAddress } from "@/lib/shop";
import { getShop } from "@/lib/shop-server";

export const metadata: Metadata = {
  title: "Handelsbetingelser · Nikita Nielsen",
  description:
    "Priser, betaling, levering, fortrydelsesret og reklamation, når du køber blomster hos Nikita Nielsen i Tuse.",
  alternates: { canonical: "/handelsbetingelser" },
};

/** What a value reads when the shop has not supplied it yet (spec shop-details). */
const PENDING = "(følger)";

/**
 * The terms of sale (change legal-and-help-pages; P12). A draft written from
 * Forbrugerombudsmanden's guidance and forbrugeraftaleloven, to be approved
 * by the owner; every fact that changes is read from her settings.
 */
export default async function TermsPage() {
  const [shop, rules] = await Promise.all([getShop(), getDeliveryRules()]);
  const phone = <a href={phoneHref(shop.phone)}>{shop.phone}</a>;
  const email = <a href={`mailto:${shop.email}`}>{shop.email}</a>;
  const fee = rules ? kroner(rules.deliveryFeeOere) : PENDING;
  const card = rules ? kroner(rules.cardPriceOere) : PENDING;
  const days = rules ? weekdaysInWords(rules.deliveryWeekdays) : PENDING;
  const cutoff = rules?.nextDayCutoff
    ? `kl. ${Number(rules.nextDayCutoff.slice(0, 2))}`
    : PENDING;
  const hours = rules ? openingHoursInWords(rules.openingHours) : PENDING;

  const sections: LegalSection[] = [
    {
      id: "saelger",
      title: "Sælger",
      body: (
        <>
          <p>
            {shop.name}
            <br />
            {shopAddress(shop)}
            <br />
            CVR-nr. {shop.cvr ?? PENDING}
          </p>
          <p>
            Telefon {phone} · E-mail {email}
          </p>
        </>
      ),
    },
    {
      id: "priser",
      title: "Priser og betaling",
      body: (
        <>
          <p>
            Alle priser er i danske kroner og inkl. 25 % moms. Prisen på
            buketten står, før du vælger størrelse. Levering koster {fee}, og et
            kort til buketten koster {card}. Afhentning i butikken er gratis. Du
            ser den samlede pris, før du betaler.
          </p>
          <p>
            Du kan betale med MobilePay eller kort (Visa/Dankort, Visa,
            Mastercard). Betalingen sker hos vores betalingsudbyder, Stripe; vi
            ser aldrig dit kortnummer.
          </p>
          <p>
            Du betaler hele beløbet, når du bestiller. Det er forudbetaling,
            fordi vi køber blomsterne ind og binder buketten til netop din
            bestilling og dato.
          </p>
        </>
      ),
    },
    {
      id: "bestilling",
      title: "Bestilling og ordrebekræftelse",
      body: (
        <p>
          Aftalen er indgået, når betalingen er gennemført. Du får en
          ordrebekræftelse på siden og på e-mail med det, du har bestilt, dato,
          levering eller afhentning, prisen og disse betingelser i kort form.
          Gem e-mailen. Aftalen indgås på dansk.
        </p>
      ),
    },
    {
      id: "levering",
      title: "Levering og afhentning",
      body: (
        <>
          <p>
            Vi leverer i {DELIVERY_AREA} {days}, i løbet af dagen. Du ser ved
            bestillingen, om vi leverer til dit postnummer. Bestil senest{" "}
            {cutoff} dagen før, du ønsker levering. Til en bisættelse leverer vi
            senest det tidspunkt, du skriver ved bestillingen.
          </p>
          <p>
            Ved bestillingen vælger du, hvad vi gør, hvis ingen er hjemme:
            stiller buketten ved døren, afleverer den hos en nabo eller ringer
            til dig. Når buketten er afleveret, som du har valgt, er den
            leveret.
          </p>
          <p>
            Du kan også hente buketten gratis i butikken på {shopAddress(shop)}{" "}
            i det tidsrum, du vælger. Butikken har åbent {hours}.
          </p>
        </>
      ),
    },
    {
      id: "fortrydelsesret",
      title: "Fortrydelsesret",
      body: (
        <>
          <p>
            {KEY_TERMS.withdrawal} Det følger af forbrugeraftaleloven § 18, stk.
            2, nr. 4. En buket, der er bundet efter dine ønsker eller med dit
            kort, er desuden lavet efter dine anvisninger (nr. 3).
          </p>
          <p>
            Sælger vi varer, der ikke bliver dårlige, fx en vase, har du 14
            dages fortrydelsesret på dem fra den dag, du får dem. Skriv eller
            ring til os inden fristen, så får du pengene tilbage, når vi har
            fået varen retur. Du betaler selv for at sende den tilbage.
          </p>
        </>
      ),
    },
    {
      id: "reklamation",
      title: "Reklamation",
      body: (
        <>
          <p>
            {KEY_TERMS.complaint} Ring på {phone} eller skriv til {email}, og
            send gerne et billede. Friske blomster kan vi kun nå at erstatte,
            hvis vi hører fra dig hurtigt.
          </p>
          <p>
            Var buketten forkert, skadet eller ikke leveret, som vi aftalte,
            laver vi en ny eller giver dig pengene tilbage. Du har altid din
            reklamationsret efter købeloven; at blomster visner efter deres
            normale holdbarhed, er dog ikke en fejl.
          </p>
        </>
      ),
    },
    {
      id: "aflysning",
      title: "Hvis vi ikke kan levere",
      body: (
        <p>
          Kan vi ikke levere din bestilling, fx ved sygdom eller hvis vi har
          lukket, kontakter vi dig så hurtigt som muligt. Du får hele beløbet
          tilbage på det kort eller den MobilePay, du betalte med.
        </p>
      ),
    },
    {
      id: "klage",
      title: "Klage",
      body: (
        <>
          <p>
            Kontakt os først, så finder vi som regel en løsning. Kan vi ikke
            blive enige, kan du klage til Nævnenes Hus, Forbrugerklagenævnet,
            Toldboden 2, 8800 Viborg, på{" "}
            <a href="https://www.naevneneshus.dk">naevneneshus.dk</a>.
          </p>
        </>
      ),
    },
    {
      id: "persondata",
      title: "Dine oplysninger",
      body: (
        <p>
          Vi bruger dine oplysninger til at levere din bestilling. Læs mere i
          vores <Link href="/privatlivspolitik">privatlivspolitik</Link>.
        </p>
      ),
    },
  ];

  return (
    <LegalPage
      title="Handelsbetingelser"
      validFrom={LEGAL_DATE}
      summary={[
        KEY_TERMS.prices,
        KEY_TERMS.withdrawal,
        <>
          {KEY_TERMS.complaint} Ring på {phone}.
        </>,
      ]}
      sections={sections}
    />
  );
}
