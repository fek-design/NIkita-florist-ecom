// The two emails sent when an order is paid (spec orders: "Emails when an
// order is paid"): the confirmation to the buyer (S8 content) and the order
// slip to the owner (P1, DD-16). Written to the outbox first (D-011), then
// sent at once; a failed send stays in the outbox for week 4's retry job.
import { and, asc, eq, inArray } from "drizzle-orm";
import type { Db } from "../catalog/queries.js";
import {
  deliveryPostcodes,
  emailOutbox,
  orderLines,
  orders,
} from "../db/schema.js";
import { KEY_TERMS } from "../legal/key-terms.js";
import { SIZE_NAME, sizeText } from "../lib/sizes.js";
import { formatKroner } from "../lib/money.js";
import { getShopDetails, shopAddress } from "../shop/details.js";

export type Mail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  /** Where a reply goes: the shop's own address, whoever's mailbox sends
   * (until the hand-over, Felix's Gmail; D-011). */
  replyTo?: string;
};
export type Mailer = { send: (mail: Mail) => Promise<void> };

const NOT_HOME = {
  door: "Stil den ved døren",
  neighbour: "Aflever hos en nabo",
  call_buyer: "Ring til køberen",
} as const;

/** Everything a customer typed goes through this before it reaches HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** "tirsdag 24. november" */
export function danishLongDate(date: string): string {
  return new Intl.DateTimeFormat("da-DK", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

export type OrderForEmail = Awaited<ReturnType<typeof loadOrders>>[number];

export async function loadOrders(db: Db, ids: number[]) {
  // Her details from one place (DD-44), read once for the batch.
  const shop = await getShopDetails(db);
  const rows = await db.select().from(orders).where(inArray(orders.id, ids));
  return Promise.all(
    rows.map(async (order) => {
      const lines = await db
        .select()
        .from(orderLines)
        .where(eq(orderLines.orderId, order.id))
        .orderBy(asc(orderLines.lineNo));
      const [zone] = order.recipientPostcode
        ? await db
            .select({ town: deliveryPostcodes.town })
            .from(deliveryPostcodes)
            .where(eq(deliveryPostcodes.postcode, order.recipientPostcode))
        : [];
      return { order, lines, town: zone?.town ?? null, shop };
    }),
  );
}

function when({ order }: OrderForEmail): string {
  const day = danishLongDate(order.fulfilmentDate);
  if (order.fulfilment === "pickup") {
    const h = order.pickupSlotHour!;
    return `Afhentning ${day} kl. ${h}–${h + 1}`;
  }
  const latest = order.latestTime
    ? `, senest kl. ${order.latestTime.slice(0, 5)}`
    : "";
  return `Levering ${day} i løbet af dagen${latest}`;
}

function where({ order, town, shop }: OrderForEmail): string {
  if (order.fulfilment === "pickup")
    return `${shop.name}, ${shopAddress(shop)}`;
  return `${order.recipientName}, ${order.recipientAddress}, ${order.recipientPostcode} ${town ?? ""}`.trim();
}

export function confirmationEmail(
  data: OrderForEmail,
  siteUrl = "http://localhost:3000",
): Mail {
  const { order, lines, shop } = data;
  const termsUrl = `${siteUrl.replace(/\/$/, "")}/handelsbetingelser`;
  const shopLine = [
    shop.name,
    shopAddress(shop),
    ...(shop.cvr ? [`CVR-nr. ${shop.cvr}`] : []),
  ].join(" · ");
  const subject = `Tak for din bestilling, ordre ${order.number}`;
  const lineText = lines.flatMap((l) => [
    `${l.quantity} × ${l.occasionName} · ${SIZE_NAME[l.tier]}: ${formatKroner(l.unitPriceOere * l.quantity)}`,
    ...(l.cardPriceOere > 0
      ? [`Kort: ${formatKroner(l.cardPriceOere * l.quantity)}`]
      : []),
    ...(l.wish ? [`Ønske: ${l.wish}`] : []),
  ]);
  const cards = lines.filter((l) => l.cardMessage).map((l) => l.cardMessage);
  const notHome =
    order.fulfilment === "delivery" && order.notHome
      ? `Er ingen hjemme: ${NOT_HOME[order.notHome].toLowerCase()}.`
      : "";
  const text = [
    `Tak for din bestilling hos ${shop.name}.`,
    "",
    `Ordre ${order.number}`,
    ...lineText,
    order.deliveryFeeOere > 0
      ? `Levering: ${formatKroner(order.deliveryFeeOere)}`
      : "",
    `I alt inkl. moms: ${formatKroner(order.totalOere)}`,
    "",
    when(data),
    where(data),
    notHome,
    ...cards.map((c) => `Kortet lyder: "${c}"`),
    "",
    `Spørgsmål? Ring til ${shop.phone} eller skriv til ${shop.email}.`,
    "",
    "Godt at vide",
    KEY_TERMS.withdrawal,
    KEY_TERMS.complaint,
    `Handelsbetingelser: ${termsUrl}`,
    "",
    shopLine,
  ]
    .filter((line, i, all) => line !== "" || all[i - 1] !== "")
    .join("\n");

  const e = escapeHtml;
  const html = `<!doctype html><html lang="da"><body style="margin:0;background:#f7f4ef;color:#2d2a26;font-family:Inter,Arial,sans-serif;font-size:16px;line-height:1.55">
<div style="max-width:480px;margin:0 auto;padding:32px 24px">
<p style="color:#36602f;font-weight:600;margin:0 0 8px">✓ Betalingen er gennemført</p>
<h1 style="font-family:Georgia,serif;font-size:28px;line-height:1.2;margin:0 0 16px">Tak for din bestilling</h1>
<p style="margin:0 0 16px">Ordre ${order.number}</p>
<div style="background:#dcd4d1;border-radius:4px;padding:16px;margin:0 0 16px">
${lineText.map((l) => `<p style="margin:0">${e(l)}</p>`).join("")}
${order.deliveryFeeOere > 0 ? `<p style="margin:0">Levering: ${formatKroner(order.deliveryFeeOere)}</p>` : ""}
<p style="margin:8px 0 0;font-weight:600">I alt inkl. moms: ${formatKroner(order.totalOere)}</p>
</div>
<p style="margin:0 0 4px;font-weight:600">${e(when(data))}</p>
<p style="margin:0 0 4px">${e(where(data))}</p>
${notHome ? `<p style="margin:0 0 4px">${e(notHome)}</p>` : ""}
${cards.map((c) => `<p style="margin:12px 0 0">Kortet lyder: “${e(c)}”</p>`).join("")}
<p style="margin:24px 0 0">Spørgsmål? Ring til ${e(shop.phone)} eller skriv til ${e(shop.email)}.</p>
<div style="border-top:1px solid #dcd4d1;margin:24px 0 0;padding:16px 0 0">
<p style="margin:0 0 4px;font-weight:600">Godt at vide</p>
<p style="margin:0 0 4px">${e(KEY_TERMS.withdrawal)}</p>
<p style="margin:0 0 4px">${e(KEY_TERMS.complaint)}</p>
<p style="margin:0"><a href="${e(termsUrl)}" style="color:#2d2a26">Læs handelsbetingelserne</a></p>
</div>
<p style="margin:16px 0 0;color:#7a644f;font-size:14px">${e(shopLine)}</p>
</div></body></html>`;
  return {
    to: order.buyerEmail ?? "",
    subject,
    html,
    text,
    ...(shop.email ? { replyTo: shop.email } : {}),
  };
}

/**
 * E1, the morning of a pickup (Felix's frame; DD-18, spec orders "Pickup
 * reminder in the morning"): when, what and where, and who to call.
 */
export function pickupReminderEmail(data: OrderForEmail): Mail {
  const { order, lines, shop } = data;
  const h = order.pickupSlotHour!;
  const subject = `Din buket er klar i dag kl. ${h}–${h + 1}`;
  const first = order.buyerName.trim().split(/\s+/)[0] ?? "";
  const names = lines.map(
    (l) =>
      `${l.quantity > 1 ? `${l.quantity} × ` : ""}${l.occasionName} · ${SIZE_NAME[l.tier]}`,
  );
  const several = names.length > 1 || (lines[0]?.quantity ?? 1) > 1;
  const what = several
    ? `Dine buketter, ${names.join(" og ")}, ligger klar til dig i dag mellem kl. ${h} og ${h + 1}.`
    : `Din buket, ${names[0]}, ligger klar til dig i dag mellem kl. ${h} og ${h + 1}.`;
  const greeting = first ? `Hej ${first}. ${what}` : what;
  const contact = shop.name.trim().split(/\s+/)[0] ?? shop.name;
  const call = `Kan du ikke nå det? Ring til ${contact} på ${shop.phone}, så finder I et andet tidspunkt.`;
  const footer = `Ordre #${order.number} · Betalt ${formatKroner(order.totalOere)} inkl. moms`;
  const text = [
    "Din buket er klar i dag",
    "",
    greeting,
    "",
    "Hent den her:",
    shop.name,
    shopAddress(shop),
    "",
    call,
    "",
    footer,
  ].join("\n");
  const e = escapeHtml;
  const html = `<!doctype html><html lang="da"><body style="margin:0;background:#f7f4ef;color:#2d2a26;font-family:Inter,Arial,sans-serif;font-size:16px;line-height:1.5">
<div style="max-width:402px;margin:0 auto;padding:32px 24px">
<h1 style="font-family:'Ancizar Serif',Georgia,serif;font-size:28px;line-height:1.2;margin:0 0 16px">Din buket er klar i dag</h1>
<p style="margin:0 0 16px">${e(greeting)}</p>
<div style="background:#dcd4d1;border-radius:4px;padding:16px;margin:0 0 16px">
<p style="margin:0 0 4px;font-weight:600">Hent den her</p>
<p style="margin:0">${e(shop.name)}<br>${e(shopAddress(shop))}</p>
</div>
<p style="margin:0 0 16px">${e(call)}</p>
<p style="margin:0;font-size:14px">${e(footer)}</p>
</div></body></html>`;
  return {
    to: order.buyerEmail ?? "",
    subject,
    html,
    text,
    ...(shop.email ? { replyTo: shop.email } : {}),
  };
}

/** The owner's slip: printed for the pinboard (P1). Black and white, 80 mm. */
/**
 * What a slip says, in one place: the email slip, the printable page and the
 * printer's image all read it (DD-16, order-printing "fits the pinboard").
 */
export function slipContent(data: OrderForEmail) {
  const { order, lines } = data;
  const head = order.fulfilment === "pickup" ? "AFHENTNING" : "LEVERING";
  const day = danishLongDate(order.fulfilmentDate).toUpperCase();
  const time =
    order.fulfilment === "pickup"
      ? `KL. ${order.pickupSlotHour}–${order.pickupSlotHour! + 1}`
      : order.latestTime
        ? `SENEST KL. ${order.latestTime.slice(0, 5)}`
        : "I LØBET AF DAGEN";
  const bouquets = lines.map((l) => ({
    name: `${l.quantity > 1 ? `${l.quantity} × ` : ""}${l.occasionName} · ${sizeText(l.tier, l.unitPriceOere)}`.toUpperCase(),
    wish: l.wish,
    card: l.cardMessage,
  }));
  const to =
    order.fulfilment === "delivery"
      ? [
          order.recipientName ?? "",
          order.recipientAddress ?? "",
          `${order.recipientPostcode} ${data.town ?? ""}`.trim(),
        ]
      : [];
  const notHome = order.notHome
    ? `Ikke hjemme: ${NOT_HOME[order.notHome].toLowerCase()}`
    : "";
  const from = `${order.buyerName} · ${order.buyerPhone}`;
  // A phone order is paid at pickup: the slip must not say it is paid.
  const paid =
    order.paymentState === "unpaid"
      ? `BETALES VED AFHENTNING: ${formatKroner(order.totalOere)}`
      : order.paymentChannel === "in_shop"
        ? `Betalt ${formatKroner(order.totalOere)} i butikken`
        : `Betalt ${formatKroner(order.totalOere)} online`;
  return {
    number: order.number,
    head,
    day,
    time,
    bouquets,
    to,
    notHome,
    from,
    paid,
  };
}

export function ownerSlipEmail(data: OrderForEmail, ownerEmail: string): Mail {
  const { order } = data;
  const e = escapeHtml;
  const { head, day, time, bouquets, to, notHome, from, paid } =
    slipContent(data);
  const subject = `${head} ${danishLongDate(order.fulfilmentDate)} · #${order.number}`;

  const text = [
    head,
    `${day} · ${time}`,
    `#${order.number}`,
    "",
    ...bouquets.flatMap((b) => [
      b.name,
      ...(b.wish ? [`ØNSKE: ${b.wish}`] : []),
      ...(b.card ? [`KORT: ${b.card}`] : []),
    ]),
    "",
    ...(to.length ? ["TIL", ...to, notHome, ""] : []),
    "FRA",
    from,
    paid,
  ].join("\n");

  const html = `<!doctype html><html lang="da"><head><style>@page{size:80mm auto;margin:0}body{margin:0}</style></head>
<body style="font-family:Arial,sans-serif;color:#000;background:#fff">
<div style="width:302px;padding:16px 12px 24px">
<div style="background:#000;color:#fff;padding:8px 10px">
<div style="font-weight:700;font-size:14px">${head}</div>
<div style="font-weight:700;font-size:24px;line-height:1.2">${e(day)}<br>${e(time)}</div>
<div style="font-size:12px">#${order.number}</div>
</div>
<hr style="border:0;border-top:1px solid #000;margin:10px 0">
${bouquets
  .map(
    (b) =>
      `<div style="margin:0 0 10px"><div style="font-weight:700;font-size:20px">${e(b.name)}</div>` +
      (b.wish
        ? `<div style="font-size:16px;margin-top:4px"><b>ØNSKE:</b> ${e(b.wish)}</div>`
        : "") +
      // The card text in its own box with a dashed cutting line, to cut out
      // and put in the card (the owner, 27 Nov: as with Interflora's slips).
      (b.card
        ? `<div style="font-size:10px;margin-top:8px">✂ KLIP UD</div><div style="border:2px dashed #000;padding:10px 12px;font-size:18px;line-height:1.4">${e(b.card)}</div>`
        : "") +
      `</div>`,
  )
  .join("")}
${to.length ? `<hr style="border:0;border-top:1px solid #000;margin:10px 0"><div style="font-size:16px">TIL<br>${to.map((t) => e(t ?? "")).join("<br>")}</div>${notHome ? `<div style="font-weight:700;font-size:14px;margin-top:6px">${e(notHome)}</div>` : ""}` : ""}
<hr style="border:0;border-top:1px solid #000;margin:10px 0">
<div style="font-size:14px">FRA<br>${e(from)}</div>
<div style="font-size:12px;margin-top:6px">${e(paid)}</div>
</div></body></html>`;
  return { to: ownerEmail, subject, html, text };
}

/** ownerEmail overrides where slips go (tests); normally her "orders go to". */
export type EmailSettings = {
  ownerEmail?: string;
  /** The shop's address (FRONTEND_URL), for the link to the terms. */
  siteUrl?: string;
};

/**
 * Writes the two emails for each newly paid order to the outbox (once per
 * order and kind) and tries to send them now. Never throws: a failure is
 * recorded on the outbox row for the retry job.
 */
export async function sendPaidOrderEmails(
  db: Db,
  mailer: Mailer | null,
  orderIds: number[],
  settings: EmailSettings,
  now: Date = new Date(),
): Promise<{ queued: number; sent: number; failed: number }> {
  const result = { queued: 0, sent: 0, failed: 0 };
  if (orderIds.length === 0) return result;
  for (const data of await loadOrders(db, orderIds)) {
    const mails = [
      {
        kind: "confirmation" as const,
        mail: confirmationEmail(data, settings.siteUrl),
      },
      {
        kind: "owner_slip" as const,
        mail: ownerSlipEmail(
          data,
          settings.ownerEmail || data.shop.ordersEmail,
        ),
      },
    ].filter((m) => m.mail.to);
    for (const { kind, mail } of mails) {
      const [row] = await db
        .insert(emailOutbox)
        .values({
          orderId: data.order.id,
          kind,
          toAddress: mail.to,
          replyTo: mail.replyTo ?? null,
          subject: mail.subject,
          html: mail.html,
          text: mail.text,
        })
        .onConflictDoNothing()
        .returning({ id: emailOutbox.id });
      if (!row) continue; // already queued for this order: never twice
      result.queued++;
      if (!mailer) continue; // no mail settings: stays pending
      try {
        await mailer.send(mail);
        await db
          .update(emailOutbox)
          .set({ status: "sent", attempts: 1, sentAt: now })
          .where(and(eq(emailOutbox.id, row.id)));
        result.sent++;
      } catch (error) {
        await db
          .update(emailOutbox)
          .set({
            status: "failed",
            attempts: 1,
            lastError: String(error).slice(0, 500),
          })
          .where(eq(emailOutbox.id, row.id));
        result.failed++;
      }
    }
  }
  return result;
}

/** The owner's slip as a printable page, for "Print seddel" without a
 * printer (order-printing: the morning print as the fallback). */
export async function slipPages(db: Db, orderIds: number[]): Promise<string[]> {
  if (orderIds.length === 0) return [];
  const loaded = await loadOrders(db, orderIds);
  const byId = new Map(loaded.map((d) => [d.order.id, d]));
  return orderIds
    .map((id) => byId.get(id))
    .filter((d): d is NonNullable<typeof d> => !!d)
    .map((d) => ownerSlipEmail(d, d.shop.ordersEmail).html);
}
