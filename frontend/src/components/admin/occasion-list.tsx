"use client";

// B4 "Anledninger" (Felix's frame; Polaris index table: rows that open the
// item, with one-tap toggles in their own columns). "Vis" and "Udsolgt"
// change the shop at once, without opening the occasion (spec). "På forsiden
// nu · Skift" chooses the front page's bouquet (DD-23).
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminFetch, refreshShop } from "@/lib/admin-api";
import type { OccasionList, OccasionRow } from "@/lib/admin-occasions";
import { kroner } from "@/lib/format";
import { CaretRightIcon, CheckIcon } from "@/components/icons";
import { Switch } from "./switch";
import styles from "./admin.module.css";

export function OccasionListView({ data }: { data: OccasionList }) {
  const router = useRouter();
  const [rows, setRows] = useState(data.occasions);
  const [featuredId, setFeaturedId] = useState(data.featuredId);
  // Cache Components keeps this page alive (hidden) while she is elsewhere,
  // so its state outlives the visit: without this, a new or deleted
  // occasion only showed after a manual reload (fix, 16 Dec). When the
  // server sends a fresh list, it replaces the one in state.
  const [shown, setShown] = useState(data);
  if (data !== shown) {
    setShown(data);
    setRows(data.occasions);
    setFeaturedId(data.featuredId);
  }
  const [choosing, setChoosing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const offered = rows.filter((r) => r.visible && r.fromPriceOere !== null);
  const chosen = offered.find((r) => r.id === featuredId);
  // DD-04: without her choice (or when it is hidden) the first one shows.
  const featured = chosen ?? offered[0] ?? null;

  async function toggle(
    row: OccasionRow,
    key: "visible" | "soldOut",
    next: boolean,
  ) {
    setError(null);
    const set = (value: boolean) =>
      setRows((all) =>
        all.map((r) => (r.id === row.id ? { ...r, [key]: value } : r)),
      );
    set(next);
    const res = await adminFetch(`/vaerksted/occasions/${row.id}`, {
      method: "PATCH",
      body: JSON.stringify({ [key]: next }),
    }).catch(() => null);
    if (!res?.ok) {
      set(!next);
      setError(`${row.name} blev ikke ændret. Prøv igen.`);
      return;
    }
    await refreshShop(["catalogue"]);
  }

  async function feature(id: number) {
    setError(null);
    const before = featuredId;
    setFeaturedId(id);
    setChoosing(false);
    const res = await adminFetch("/vaerksted/featured", {
      method: "PUT",
      body: JSON.stringify({ occasionId: id }),
    }).catch(() => null);
    if (!res?.ok) {
      setFeaturedId(before);
      setError("Forsiden blev ikke ændret. Prøv igen.");
      return;
    }
    await refreshShop(["catalogue"]);
    router.refresh();
  }

  return (
    <div className={styles.page}>
      <h1>Anledninger</h1>

      {featured && (
        <section className={styles.featuredBox} aria-labelledby="forsiden">
          <div className={styles.featuredHead}>
            <div className={styles.orderText}>
              <p id="forsiden" className={styles.orderMeta}>
                På forsiden nu
              </p>
              <p>
                {featured.name} · fra {kroner(featured.fromPriceOere!)}
              </p>
              {!chosen && (
                <p className={styles.orderMeta}>
                  Den første i listen, til du vælger en.
                </p>
              )}
            </div>
            <button
              type="button"
              className={styles.compact}
              aria-expanded={choosing}
              onClick={() => setChoosing((c) => !c)}
            >
              {choosing ? "Luk" : "Skift"}
            </button>
          </div>
          {choosing && (
            <fieldset className={styles.field}>
              <legend className={styles.orderMeta}>
                Hvilken buket skal forsiden anbefale?
              </legend>
              <div className={styles.featuredChoices}>
                {offered.map((r) => (
                  <label key={r.id} className={styles.choice}>
                    <input
                      type="radio"
                      name="forsiden"
                      checked={r.id === featured.id}
                      onChange={() => feature(r.id)}
                    />
                    {r.name}
                    {r.id === featured.id && (
                      <CheckIcon size={16} className={styles.choiceCheck} />
                    )}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
        </section>
      )}

      <Link href="/vaerksted/anledninger/ny" className={styles.secondary}>
        + Ny anledning
      </Link>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <div>
        <div className={styles.columns} aria-hidden="true">
          <span>Anledning</span>
          <span>Vis</span>
          <span>Udsolgt</span>
        </div>
        <ul className={styles.list}>
          {rows.map((r) => (
            <li key={r.id} className={styles.occasionRow}>
              <Link
                href={`/vaerksted/anledninger/${r.id}`}
                className={styles.occasionLink}
              >
                <span className={styles.orderText}>
                  <span className={styles.orderName}>{r.name}</span>
                  <span className={styles.orderMeta}>
                    {r.fromPriceOere === null
                      ? "Mangler priser"
                      : `fra ${kroner(r.fromPriceOere)}`}
                    {r.soldOut && " · Udsolgt i dag"}
                    {!r.visible && " · Skjult"}
                  </span>
                </span>
                <CaretRightIcon className={styles.chevron} />
              </Link>
              <Switch
                checked={r.visible}
                label={`Vis ${r.name} i shoppen`}
                onChange={(next) => toggle(r, "visible", next)}
              />
              <Switch
                checked={r.soldOut}
                label={`${r.name} udsolgt`}
                onChange={(next) => toggle(r, "soldOut", next)}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
