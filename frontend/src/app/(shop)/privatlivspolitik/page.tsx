import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal-page";
import { PRIVACY_DATE } from "@/lib/key-terms";
import { phoneHref, shopAddress } from "@/lib/shop";
import { getShop } from "@/lib/shop-server";

export const metadata: Metadata = {
  title: "Privatlivspolitik · Nikita Nielsen",
  description:
    "Hvilke oplysninger vi gemmer, når du bestiller blomster, hvorfor, hvor længe, og hvordan du får indsigt eller sletning. Ingen sporing og ingen cookies at acceptere.",
  alternates: { canonical: "/privatlivspolitik" },
};

/**
 * The privacy policy (change legal-and-help-pages; GDPR art. 12–13). Written
 * from the data map in docs/process/2026-12-05-legal-and-help-pages.md; the
 * owner is the data controller and approves it. Cookies are a section here,
 * not a page of their own: nothing needs consent.
 */
export default async function PrivacyPage() {
  const shop = await getShop();
  const phone = <a href={phoneHref(shop.phone)}>{shop.phone}</a>;
  const email = <a href={`mailto:${shop.email}`}>{shop.email}</a>;

  const sections: LegalSection[] = [
    {
      id: "ansvarlig",
      title: "Hvem er ansvarlig",
      body: (
        <p>
          {shop.name}, {shopAddress(shop)}, CVR-nr. {shop.cvr ?? "(følger)"}, er
          ansvarlig for dine oplysninger. Skriv til {email} eller ring på{" "}
          {phone}.
        </p>
      ),
    },
    {
      id: "oplysninger",
      title: "Hvad vi gemmer og hvorfor",
      body: (
        <>
          <p>Når du bestiller, gemmer vi det, vi skal bruge for at levere:</p>
          <ul>
            <li>
              Dit navn, din e-mail og dit telefonnummer: til ordrebekræftelsen
              og hvis vi skal kontakte dig om bestillingen.
            </li>
            <li>
              Modtagerens navn, adresse og telefonnummer, og hvad vi gør, hvis
              ingen er hjemme: til leveringen. Vi bruger dem ikke til andet.
            </li>
            <li>Teksten til kortet og dine ønsker til buketten.</li>
            <li>
              At betalingen er gennemført. Selve betalingen sker hos Stripe; vi
              ser og gemmer aldrig dit kortnummer.
            </li>
            <li>De e-mails, vi sender dig om bestillingen.</li>
            <li>
              Din IP-adresse, når du går til betaling: så vi kan bremse misbrug.
              Den slettes efter et døgn.
            </li>
          </ul>
          <p>
            Vi sender ikke nyhedsbreve og deler ikke dine oplysninger til
            markedsføring.
          </p>
        </>
      ),
    },
    {
      id: "grundlag",
      title: "Hvorfor vi må",
      body: (
        <p>
          Vi behandler oplysningerne for at opfylde aftalen med dig
          (databeskyttelsesforordningens artikel 6, stk. 1, litra b) og for at
          overholde bogføringsloven (artikel 6, stk. 1, litra c). IP-adressen
          gemmer vi af hensyn til butikkens sikkerhed (artikel 6, stk. 1, litra
          f).
        </p>
      ),
    },
    {
      id: "modtagere",
      title: "Hvem der ellers ser dem",
      body: (
        <>
          <p>
            Vi bruger nogle få leverandører til at drive butikken. De behandler
            kun oplysningerne for os:
          </p>
          <ul>
            <li>Vercel: driver hjemmesiden.</li>
            <li>Neon: opbevarer databasen på servere i Frankfurt, Tyskland.</li>
            <li>Stripe: håndterer betalingen.</li>
            <li>Vores e-mailudbyder: sender ordrebekræftelser.</li>
            <li>
              GitHub: opbevarer krypterede sikkerhedskopier af databasen i 14
              dage. Uden nøglen kan ingen læse dem, heller ikke GitHub.
            </li>
          </ul>
          <p>
            Vercel, Neon, Stripe og GitHub er amerikanske virksomheder.
            Overførsel til USA sker efter EU&apos;s og USA&apos;s aftale om
            databeskyttelse (EU-U.S. Data Privacy Framework) eller EU&apos;s
            standardkontrakter.
          </p>
        </>
      ),
    },
    {
      id: "opbevaring",
      title: "Hvor længe",
      body: (
        <>
          <p>
            Oplysninger om din bestilling gemmes i 5 år efter udgangen af det
            regnskabsår, du købte i, fordi bogføringsloven kræver det. Derefter
            slettes de.
          </p>
          <p>
            En bestilling, der aldrig bliver betalt, slettes efter 30 dage.
            Sikkerhedskopier slettes efter 14 dage.
          </p>
        </>
      ),
    },
    {
      id: "rettigheder",
      title: "Dine rettigheder",
      body: (
        <>
          <p>
            Du kan bede om at se de oplysninger, vi har om dig, få dem rettet
            eller slettet, begrænse brugen af dem, gøre indsigelse og få dem
            udleveret. Oplysninger, vi skal gemme efter bogføringsloven, kan vi
            først slette, når fristen er gået. Skriv til {email} eller ring på{" "}
            {phone}.
          </p>
          <p>
            Du kan klage til Datatilsynet, Carl Jacobsens Vej 35, 2500 Valby,{" "}
            <a href="https://www.datatilsynet.dk">datatilsynet.dk</a>.
          </p>
        </>
      ),
    },
    {
      id: "cookies",
      title: "Cookies og lagring i din browser",
      body: (
        <>
          <p>
            Vi bruger ingen cookies til sporing, statistik eller reklame, så der
            er intet at acceptere. Skrifttyperne ligger hos os selv.
          </p>
          <ul>
            <li>
              Din kurv gemmes i din egen browser (lokal lagring), så den er der,
              når du kommer tilbage. Den sendes først til os, når du bestiller.
              Du sletter den ved at tømme kurven.
            </li>
            <li>
              Når butikken selv logger ind for at se ordrer, bruges en cookie
              til login. Den bruges ikke, når du handler.
            </li>
            <li>
              Linket til kortet over butikken åbner Google Maps. Først når du
              klikker, får Google oplysninger fra din browser.
            </li>
          </ul>
        </>
      ),
    },
  ];

  return (
    <LegalPage
      title="Privatlivspolitik"
      validFrom={PRIVACY_DATE}
      summary={[
        "Vi gemmer kun det, vi skal bruge for at levere din bestilling.",
        "Ingen sporing og ingen cookies at acceptere.",
        <>Vil du se eller slette dine oplysninger, så skriv til {email}.</>,
      ]}
      sections={sections}
    />
  );
}
