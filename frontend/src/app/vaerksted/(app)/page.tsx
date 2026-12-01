import Link from "next/link";
import { Suspense } from "react";
import { AddPasskey } from "@/components/admin/add-passkey";
import { PrintButton } from "@/components/admin/print-button";
import { currentOwner, ownerGet } from "@/lib/admin-session";
import {
  bouquetName,
  dayName,
  slot,
  type Day,
  type DayOrder,
  type Days,
} from "@/lib/admin-orders";
import styles from "@/components/admin/admin.module.css";

/**
 * "I dag" (B2, v2): a read-only list by delivery date, no statuses (DD-17,
 * the slip on the pinboard is the status); Polaris index pattern. Each row
 * leads to the order (B3). "+ Ny ordre" comes with the till (task group 6).
 */
export default function Today() {
  return (
    <div className={styles.page}>
      <h1>I dag</h1>
      <Suspense fallback={null}>
        <PasskeyOffer />
      </Suspense>
      <Suspense fallback={<p className={styles.hint}>Henter ordrer…</p>}>
        <OrderDays />
      </Suspense>
    </div>
  );
}

async function PasskeyOffer() {
  const owner = await currentOwner();
  return owner && owner.passkeys === 0 ? <AddPasskey /> : null;
}

async function OrderDays() {
  const data = await ownerGet<Days>("/vaerksted/days");
  if (!data) {
    return (
      <p className={styles.error} role="alert">
        Ordrerne kunne ikke hentes. Prøv igen om lidt.
      </p>
    );
  }
  return (
    <>
      <div className={styles.panel}>
        <p>Udsolgt? Slå en buket fra under Anledninger.</p>
        <PrintButton
          href={`/api/vaerksted/days/${data.today}/slips`}
          label="Print dagens sedler igen"
        />
      </div>
      {data.days.map((day, i) => (
        <OrderDay
          key={day.date}
          day={day}
          label={i === 0 ? "I dag · " : i === 1 ? "I morgen · " : ""}
        />
      ))}
    </>
  );
}

function OrderDay({ day, label }: { day: Day; label: string }) {
  const { counts, limits } = day;
  const id = `dag-${day.date}`;
  // DD-43: deliveries and funerals have their own limits; pickups count
  // only per hour slot, so they get a number and no limit.
  // Felix, 1 Dec: a total too; no limit on it until her first weeks show one.
  const total = counts.delivery + counts.funeral + counts.pickup;
  const tally = [
    `Levering\u00a0${counts.delivery}\u00a0af\u00a0${limits.delivery}`,
    counts.funeral > 0 &&
      `Bisættelse\u00a0${counts.funeral}\u00a0af\u00a0${limits.funeral}`,
    counts.pickup > 0 &&
      `${counts.pickup}\u00a0${counts.pickup === 1 ? "afhentning" : "afhentninger"}`,
  ].filter(Boolean);
  return (
    <section className={styles.day} aria-labelledby={id}>
      <div className={styles.dayHead}>
        <h2 id={id} className={styles.dayTitle}>
          {label}
          {dayName(day.date)}
        </h2>
        <p className={styles.dayTotal}>
          {total} {total === 1 ? "ordre" : "ordrer"}
        </p>
        <p className={`${styles.hint} ${styles.dayKinds}`}>
          {tally.join(" · ")}
        </p>
      </div>
      {day.orders.length === 0 ? (
        <p className={styles.hint}>Ingen ordrer endnu.</p>
      ) : (
        <ul className={styles.list}>
          {day.orders.map((o) => (
            <li key={o.id}>
              <Link href={`/vaerksted/ordre/${o.id}`} className={styles.order}>
                <span>{where(o)}</span>
                <span>
                  #{o.number} · {o.bouquets.map(bouquetName).join(", ")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function where(o: DayOrder): string {
  if (o.kind === "pickup") {
    const hour = o.pickupSlotHour === null ? "" : ` ${slot(o.pickupSlotHour)}`;
    return `Afhentning${hour}${o.paid ? "" : " · betales ved afhentning"}`;
  }
  const place = [o.postcode, o.town].filter(Boolean).join(" ");
  return `${o.kind === "funeral" ? "Bisættelse" : "Levering"} · ${place}`;
}
