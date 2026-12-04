import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OccasionForm } from "@/components/admin/occasion-form";
import { ownerGet } from "@/lib/admin-session";
import type { OccasionEdit } from "@/lib/admin-occasions";
import styles from "@/components/admin/admin.module.css";

/** B5 "Ret anledning". */
export default function EditOccasion({
  params,
  searchParams,
}: PageProps<"/vaerksted/anledninger/[id]">) {
  return (
    <Suspense fallback={<div className={styles.page} aria-busy="true" />}>
      {Promise.all([params, searchParams]).then(([{ id }, query]) => (
        <Loader id={id} created={query.ny === "1"} />
      ))}
    </Suspense>
  );
}

async function Loader({ id, created }: { id: string; created: boolean }) {
  if (!/^\d+$/.test(id)) notFound();
  const occasion = await ownerGet<OccasionEdit>(`/vaerksted/occasions/${id}`);
  if (!occasion) notFound();
  // key: a fresh form when another occasion opens in the same place.
  return (
    <OccasionForm key={occasion.id} initial={occasion} created={created} />
  );
}
