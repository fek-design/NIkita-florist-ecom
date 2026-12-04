import Link from "next/link";
import { Suspense } from "react";
import { AddPasskey } from "@/components/admin/add-passkey";
import { PrintButton } from "@/components/admin/print-button";
import { CaretRightIcon } from "@/components/icons";
import { currentOwner, ownerGet } from "@/lib/admin-session";
import {
  KIND,
  bouquetName,
  dayName,
  slot,
  type Day,
  type DayOrder,
  type Days,
} from "@/lib/admin-orders";
import styles from "@/components/admin/admin.module.css";

/**
 * "I dag" (B2): a read-only list by delivery date, no statuses (DD-17, the
 * slip on the pinboard is the status); Polaris index pattern. Each row opens
 * the order (B3). Layout reasons per element: docs/design/back-office/
 * 2026-12-01-b2-b3-audit.md.
 */
export default function Today() {
  return (
    <div className={styles.page}>
      <h1>I dag</h1>
      {/* The screen's one primary action, under the title as in B2
          (Polaris Page primaryAction; DD-21). */}
      <Link href="/vaerksted/ny-ordre" className={styles.primary}>
        + Ny ordre (telefon eller butik)
      </Link>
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
  return data.days.map((day, i) => (
    <OrderDay
      key={day.date}
      day={day}
      label={i === 0 ? "I dag · " : i === 1 ? "I morgen · " : ""}
    />
  ));
}

function OrderDay({ day, label }: { day: Day; label: string }) {
  const { counts, limits } = day;
  const id = `dag-${day.date}`;
  const total = counts.delivery + counts.funeral + counts.pickup;
  // DD-43: deliveries and funerals have their own limits ("pladser", as in
  // B2); pickups count only per hour slot, so they get a number and no
  // limit. Labelled in words, not "1 af 5" (Felix, 1 Dec: no guessing).
  const tally = [
    `Levering: ${counts.delivery} af ${limits.delivery} pladser`,
    counts.funeral > 0 &&
      `Bisættelse: ${counts.funeral} af ${limits.funeral} pladser`,
    counts.pickup > 0 && `Afhentning: ${counts.pickup}`,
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
        {total > 0 && (
          // Polaris: an action for a section sits in its header. Per day,
          // so tomorrow's slips can be printed the evening before.
          <div className={styles.dayAction}>
            <PrintButton
              href={`/api/vaerksted/days/${day.date}/slips`}
              queue={`/vaerksted/days/${day.date}/print`}
              label="Print sedler"
              description={`Print sedler for ${dayName(day.date)}`}
              compact
            />
          </div>
        )}
      </div>
      {day.orders.length === 0 ? (
        <p className={styles.hint}>Ingen ordrer endnu.</p>
      ) : (
        <ul className={styles.list}>
          {day.orders.map((o) => (
            <li key={o.id}>
              <Link href={`/vaerksted/ordre/${o.id}`} className={styles.order}>
                {/* One bold line per row, the rest under it and quieter
                    (Polaris ResourceItem, Shopify's order list): the name
                    first, as on the slip on the pinboard (Felix, 1 Dec). */}
                <span className={styles.orderText}>
                  <span className={styles.orderName}>{o.name}</span>
                  <span>{where(o)}</span>
                  <span className={styles.orderMeta}>
                    #{o.number} · {o.bouquets.map(bouquetName).join(", ")}
                  </span>
                  {!o.paid && (
                    <span className={styles.badgeAttention}>Ikke betalt</span>
                  )}
                </span>
                <span className={styles.orderTime}>{time(o)}</span>
                <CaretRightIcon className={styles.chevron} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function where(o: DayOrder): string {
  if (o.kind === "pickup") return KIND.pickup;
  const place = [o.postcode, o.town].filter(Boolean).join(" ");
  return `${KIND[o.kind]} · ${place}`;
}

/** Right column: when it must be ready, the first thing she plans by. */
function time(o: DayOrder): string {
  if (o.kind === "pickup") {
    return o.pickupSlotHour === null ? "" : slot(o.pickupSlotHour);
  }
  // No time: during the day (DD-19), the usual case, so nothing to flag.
  return o.latestTime ? `senest\u00a0${o.latestTime}` : "";
}
