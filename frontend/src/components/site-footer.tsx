import Image from "next/image";
import Link from "next/link";
import {
  EnvelopeIcon,
  FacebookLogoIcon,
  MapTrifoldIcon,
  PhoneIcon,
} from "@/components/icons";
import {
  LockIcon,
  MastercardMark,
  MobilePayMark,
  VisaMark,
} from "@/components/payment-marks";
import { phoneHref, shopAddress } from "@/lib/shop";
import { getShop } from "@/lib/shop-server";
import styles from "./site-footer.module.css";

/**
 * Footer C (DD-08): a Sand band, the full logo in Paper, contact as
 * full-width 48 px rows, then CVR, the legal links (CLAUDE.md override 1)
 * and secure payment with the marks (DD-33). From tablet up it splits: the
 * logo on the left as tall as the Kontakt block on the right, then CVR,
 * links and payment across both under one Linen line (DD-36; V0.4, Felix,
 * 5-6 Dec, who asked to keep the line). The phone keeps one column: a 390 px screen has no room
 * for the logo beside the email address (found with footer variant A).
 */
export async function SiteFooter() {
  const shop = await getShop();
  const address = shopAddress(shop);
  return (
    <footer className={styles.footer} id="kontakt">
      <Image
        src="/brand/logo-full-paper-160w@3x.png"
        alt="Nikita Nielsen"
        width={200}
        height={175}
        sizes="(max-width: 599px) 120px, 200px"
        className={styles.logo}
      />
      <div className={styles.info}>
        <h2 className={styles.heading}>Kontakt</h2>
        <ul className={styles.list}>
          <li>
            <a className={styles.row} href={`mailto:${shop.email}`}>
              <EnvelopeIcon /> {shop.email}
            </a>
          </li>
          <li>
            <a className={styles.row} href={phoneHref(shop.phone)}>
              <PhoneIcon /> {shop.phone}
            </a>
          </li>
          <li>
            <a
              className={styles.row}
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
            >
              <MapTrifoldIcon /> {address}
            </a>
          </li>
          <li>
            {shop.facebookUrl ? (
              <a className={styles.row} href={shop.facebookUrl}>
                <FacebookLogoIcon /> Facebook
              </a>
            ) : (
              <span className={styles.row}>
                <FacebookLogoIcon /> Facebook{" "}
                <span className={styles.placeholder}>(link følger)</span>
              </span>
            )}
          </li>
        </ul>
      </div>
      <div className={styles.legal}>
        <p>
          {shop.cvr ? (
            `CVR-nr. ${shop.cvr}`
          ) : (
            <>
              CVR-nr. <span className={styles.placeholder}>(følger)</span>
            </>
          )}
        </p>
        <p className={styles.links}>
          <Link href="/hjaelp">Hjælp</Link>
          <Link href="/handelsbetingelser">Handelsbetingelser</Link>
          <Link href="/privatlivspolitik">Privatlivspolitik</Link>
        </p>
      </div>
      {/* Secure payment and the methods (Felix, 27 Nov). "Sikker betaling",
          not "100 %": no absolute claims (brand voice, marketing law). */}
      <div className={styles.payment}>
        <p className={styles.secure}>
          <LockIcon /> Sikker betaling
        </p>
        <p className={styles.marks}>
          <MobilePayMark />
          <VisaMark />
          <MastercardMark />
        </p>
        <p className={styles.methods}>
          MobilePay, Visa/Dankort og Mastercard. Kortoplysninger håndteres af
          Stripe og kommer aldrig forbi butikken.
        </p>
      </div>
    </footer>
  );
}
