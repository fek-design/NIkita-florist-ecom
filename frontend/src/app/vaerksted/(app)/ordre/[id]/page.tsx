import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/admin/print-button";
import { ownerGet } from "@/lib/admin-session";
import {
  KIND,
  NOT_HOME,
  bouquetName,
  dayName,
  slot,
  type OrderDetail,
} from "@/lib/admin-orders";
import { kroner } from "@/lib/format";
import styles from "@/components/admin/admin.module.css";

/**
 * The order (B3, v2): everything for the bench on one screen, no status
 * button (DD-17); Polaris details pattern. Layout reasons per element:
 * docs/design/back-office/2026-12-01-b2-b3-audit.md. Card first, as it is what she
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
    ? `#${order.number} · ${bouquetName(single)}`
    : `#${order.number}`;
  const r = order.recipient;
  const address = r
    ? `${r.address ?? ""}, ${[r.postcode, r.town].filter(Boolean).join(" ")}`
    : "";
  const unpaid = order.payment.state === "unpaid";

  return (
    <div className={styles.page}>
      <Link href="/vaerksted" className={styles.back}>
        ‹ I dag
      </Link>
      <div className={styles.stack}>
        <h1 className={styles.orderTitle}>{title}</h1>
        <p>{when(order)}</p>
        {/* Shopify's order page: payment status as a badge by the number
            (Polaris Badge), so an unpaid pickup is seen first (Felix, 1 Dec). */}
        <p className={unpaid ? styles.badgeAttention : styles.badge}>
          {paymentText(order)}
        </p>
      </div>

      {order.bouquets.map((b, i) =>
        !single || b.cardMessage || b.wish ? (
          <section key={i} className={styles.stack}>
            {!single && <h2 className={styles.subhead}>{bouquetName(b)}</h2>}
            {b.cardMessage && (
              <div className={styles.card}>
                <p className={styles.label}>Tekst til kortet</p>
                <p className={styles.cardText}>{b.cardMessage}</p>
              </div>
            )}
            {b.wish && (
              <dl className={styles.facts}>
                <dt>Kundens ønske til buketten</dt>
                <dd>{b.wish}</dd>
              </dl>
            )}
          </section>
        ) : null,
      )}

      {r && (
        <section className={styles.stack}>
          <h2 className={styles.subhead}>Modtager</h2>
          {/* Labelled fields, not lines to recognise (Polaris
              DescriptionList; Nielsen: recognition rather than recall). */}
          <dl className={styles.facts}>
            <dt>Navn</dt>
            <dd>{r.name}</dd>
            <dt>Adresse</dt>
            <dd>{address}</dd>
            {r.phone && (
              <>
                <dt>Telefon</dt>
                <dd>{phone(r.phone)}</dd>
              </>
            )}
            {order.notHome && (
              <>
                <dt>Hvis ingen er hjemme</dt>
                <dd>{NOT_HOME[order.notHome]}</dd>
              </>
            )}
          </dl>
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
        <dl className={styles.facts}>
          <dt>Navn</dt>
          <dd>{order.buyer.name}</dd>
          <dt>Telefon</dt>
          <dd>{phone(order.buyer.phone)}</dd>
          {order.buyer.email && (
            <>
              <dt>E-mail</dt>
              <dd>{order.buyer.email}</dd>
            </>
          )}
        </dl>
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

      <dl className={styles.facts}>
        <dt>I alt</dt>
        <dd>{kroner(order.payment.totalOere)} inkl. moms</dd>
      </dl>
      <PrintButton
        href={`/api/vaerksted/orders/${order.id}/slip`}
        queue={`/vaerksted/orders/${order.id}/print`}
        label="Print sedlen igen"
      />
    </div>
  );
}

function when(o: OrderDetail): string {
  if (o.kind === "pickup") {
    const hour = o.pickupSlotHour === null ? "" : ` ${slot(o.pickupSlotHour)}`;
    return `${KIND.pickup} ${dayName(o.date)}${hour}`;
  }
  // DD-19: during the day, unless a latest time was given.
  const latest = o.latestTime
    ? `, senest kl.\u00a0${o.latestTime}`
    : ", i løbet af dagen";
  return `${KIND[o.kind]} ${dayName(o.date)}${latest}`;
}

function paymentText(o: OrderDetail): string {
  if (o.payment.state === "unpaid")
    return "Ikke betalt · betales ved afhentning";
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
