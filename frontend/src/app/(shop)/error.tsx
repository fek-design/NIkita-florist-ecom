"use client";

// Shown when a page cannot be built, e.g. when the backend does not answer.
// Brand voice: say what happened and what to do (brand guide section 6).
import Link from "next/link";
import { useEffect, useState } from "react";
import { FALLBACK_SHOP, phoneHref } from "@/lib/shop";
import styles from "../not-found.module.css";

export default function ErrorPage({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  // The backend may be what failed, so the phone number falls back to the
  // last known one; it is replaced if her details can still be fetched.
  const [phone, setPhone] = useState(FALLBACK_SHOP.phone);
  useEffect(() => {
    fetch("/api/shop")
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (shop: { phone?: string } | null) =>
          shop?.phone && setPhone(shop.phone),
      )
      .catch(() => {});
  }, []);
  return (
    <div className={styles.page}>
      <h1>Siden kan ikke vises lige nu</h1>
      <p>
        Prøv igen om lidt. Haster det, så ring til Nikita på{" "}
        <a href={phoneHref(phone)}>{phone}</a>.
      </p>
      <button type="button" className={styles.button} onClick={() => retry()}>
        Prøv igen
      </button>
      <Link href="/">Til forsiden</Link>
    </div>
  );
}
