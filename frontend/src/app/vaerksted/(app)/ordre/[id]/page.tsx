import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/admin/print-button";
import { ownerGet } from "@/lib/admin-session";
import {
  NOT_HOME,
  TIER,
  dayName,
  slot,
  type OrderDetail,
} from "@/lib/admin-orders";
import { kroner } from "@/lib/format";
import styles from "@/components/admin/admin.module.css";

/**
 * The order (B3, v2): everything for the bench on one screen, no status
 * button (DD-17); Polaris details pattern. Card first, as it is what she
 * writes by hand; then where it goes, who to call, and the slip again.
 */
export default function Order({ params }: PageProps<"/vaerksted/ordre/[id]">) {
  return (
    <Suspense fallback={<div className={styles.page} aria-busy="true" />}>
      <OrderView params={params} />
    </Suspense>
  );
}

async function OrderView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d{1,9}$/.test(id)) notFound();
  const order = await ownerGet<OrderDetail>(`/vaerksted/orders/${id}`);
  if (!order) notFound();

  const single = order.bouquets.length === 1 ? order.bouquets[0] : null;
  const title = single
    ? `#${order.number} · ${single.quantity > 1 ? `${single.quantity} × ` : ""}${single.name}, ${TIER[single.tier]}`
    : `#${order.number}`;
  const r = order.recipient;
  const address = r
    ? `${r.address ?? ""}, ${[r.postcode, r.town].filter(Boolean).join(" ")}`
    : "";

  return (
    <div className={styles.page}>
      <Link href="/vaerksted" className={styles.back}>
        ‹ I dag
      </Link>
      <div className={styles.stack}>
        <h1 className={styles.orderTitle}>{title}</h1>
        <p>{when(order)}</p>
      </div>

      {order.bouquets.map((b, i) =>
        !single || b.cardMessage || b.wish ? (
          <section key={i} className={styles.stack}>
            {!single && (
              <h2 className={styles.subhead}>
                {b.quantity > 1 ? `${b.quantity} × ` : ""}
                {b.name}, {TIER[b.tier]}
              </h2>
            )}
            {b.cardMessage && (
              <div className={styles.card}>
                <p className={styles.label}>Kort</p>
                <p className={styles.cardText}>{b.cardMessage}</p>
              </div>
            )}
            {b.wish && (
              <p>
                <strong>Ønske:</strong> {b.wish}
              </p>
            )}
          </section>
        ) : null,
      )}

      {r && (
        <section className={styles.stack}>
          <h2 className={styles.subhead}>Modtager</h2>
          <p>
            {r.name}
            <br />
            {address}
            {r.phone && (
              <>
                <br />
                Tlf. {phone(r.phone)}
              </>
            )}
          </p>
          {order.notHome && <p>Ikke hjemme: {NOT_HOME[order.notHome]}.</p>}
          <a
            className={styles.secondary}
            href={`https://maps.apple.com/?q=${encodeURIComponent(address)}`}
          >
            Åbn adressen i Kort
          </a>
        </section>
      )}

      <section className={styles.stack}>
        <h2 className={styles.subhead}>Køber</h2>
        <p>
          {order.buyer.name}
          <br />
          {[phone(order.buyer.phone), order.buyer.email]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <a className={styles.secondary} href={`tel:${order.buyer.phone}`}>
          Ring til køber
        </a>
      </section>

      {order.comment && (
        <section className={styles.stack}>
          <h2 className={styles.subhead}>Kommentar</h2>
          <p>{order.comment}</p>
        </section>
      )}

      <p>
        {paymentText(order)} · {kroner(order.payment.totalOere)} inkl. moms
      </p>
      <PrintButton
        href={`/api/vaerksted/orders/${order.id}/slip`}
        label="Print sedlen igen"
      />
    </div>
  );
}

function when(o: OrderDetail): string {
  if (o.kind === "pickup") {
    const hour = o.pickupSlotHour === null ? "" : ` ${slot(o.pickupSlotHour)}`;
    return `Afhentning ${dayName(o.date)}${hour}`;
  }
  const latest = o.latestTime ? `, senest kl. ${o.latestTime}` : "";
  return `${o.kind === "funeral" ? "Bisættelse" : "Levering"} ${dayName(o.date)}${latest}`;
}

function paymentText(o: OrderDetail): string {
  if (o.payment.state === "unpaid") return "Betales ved afhentning";
  if (o.payment.state === "refunded") return "Refunderet";
  if (o.payment.channel === "in_shop") return "Betalt i butikken";
  return "Betalt online";
}

/** "12345678" → "12 34 56 78", as Danish numbers are read; others as typed. */
function phone(value: string): string {
  const digits = value.replace(/\s/g, "");
  return /^\d{8}$/.test(digits)
    ? digits.replace(/(\d\d)(?=\d)/g, "$1 ")
    : value;
}
