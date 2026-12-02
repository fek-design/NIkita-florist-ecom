import { Suspense } from "react";
import { OccasionListView } from "@/components/admin/occasion-list";
import { ownerGet } from "@/lib/admin-session";
import type { OccasionList } from "@/lib/admin-occasions";
import styles from "@/components/admin/admin.module.css";

/** B4 "Anledninger": shown, sold out, the front page's bouquet (DD-23). */
export default function Occasions() {
  return (
    <Suspense fallback={<div className={styles.page} aria-busy="true" />}>
      <Loader />
    </Suspense>
  );
}

async function Loader() {
  const data = await ownerGet<OccasionList>("/vaerksted/occasions");
  if (!data) {
    return (
      <div className={styles.page}>
        <h1>Anledninger</h1>
        <p className={styles.error} role="alert">
          Anledningerne kunne ikke hentes. Prøv igen om lidt.
        </p>
      </div>
    );
  }
  return <OccasionListView data={data} />;
}
