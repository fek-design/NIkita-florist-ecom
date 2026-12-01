import { Suspense } from "react";
import { Till } from "@/components/admin/till";
import { ownerGet } from "@/lib/admin-session";
import type { TillData } from "@/lib/admin-orders";
import { danishToday } from "@/lib/dates";
import styles from "@/components/admin/admin.module.css";

/** "+ Ny ordre" (B8a, B8b; DD-21): a sale in the shop or a phone order. */
export default function NewOrder() {
  return (
    <Suspense fallback={<div className={styles.page} aria-busy="true" />}>
      <TillLoader />
    </Suspense>
  );
}

async function TillLoader() {
  const data = await ownerGet<TillData>("/vaerksted/till");
  if (!data) {
    return (
      <div className={styles.page}>
        <h1>Ny ordre</h1>
        <p className={styles.error} role="alert">
          Anledningerne kunne ikke hentes. Prøv igen om lidt.
        </p>
      </div>
    );
  }
  return <Till data={data} today={danishToday()} />;
}
