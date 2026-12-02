import { Suspense } from "react";
import { SettingsForm } from "@/components/admin/settings-form";
import { ownerGet } from "@/lib/admin-session";
import type { Settings } from "@/lib/admin-settings";
import styles from "@/components/admin/admin.module.css";

/** B6 "Levering og kapacitet". */
export default function Delivery() {
  return (
    <Suspense fallback={<div className={styles.page} aria-busy="true" />}>
      <Loader />
    </Suspense>
  );
}

async function Loader() {
  const settings = await ownerGet<Settings>("/vaerksted/settings");
  if (!settings) {
    return (
      <div className={styles.page}>
        <h1>Levering</h1>
        <p className={styles.error} role="alert">
          Indstillingerne kunne ikke hentes. Prøv igen om lidt.
        </p>
      </div>
    );
  }
  return <SettingsForm initial={settings} />;
}
