// The catalogue: occasions sold in three priced tiers, their photos, and the
// shop's delivery rules. Money is whole øre including moms (decision D-007).
// Rules the database can enforce are enforced here; the one rule that spans
// rows (prices rise from Lille to Stor) is a trigger in migration 0002.
import { sql } from "drizzle-orm";
import {
  boolean,
  customType,
  char,
  check,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  time,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";

/** Raw bytes, for photos stored with the shop's data (DD-45). */
const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

/** Postgres orders enum values as declared, so lille < mellem < stor. */
export const tier = pgEnum("tier", ["lille", "mellem", "stor"]);

/**
 * An order line's size: one of the tiers, or "eget", an amount the buyer
 * chose (change custom-amount). Only order lines use it; an occasion never
 * has an "eget" price row.
 */
export const lineSize = pgEnum("line_size", [
  "lille",
  "mellem",
  "stor",
  "eget",
]);

/** main: the product shot, one per size; scale: shows the size; detail: a
 * close-up (P6); hero: the bouquet's own front-page photo (photo-direction). */
export const photoRole = pgEnum("photo_role", [
  "main",
  "scale",
  "detail",
  "hero",
]);

export const occasions = pgTable(
  "occasions",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    slug: text().notNull().unique(),
    name: text().notNull(),
    intro: text().notNull().default(""),
    description: text().notNull().default(""),
    sortOrder: integer().notNull().default(0),
    isVisible: boolean().notNull().default(true),
    isSoldOut: boolean().notNull().default(false),
    /** Its deliveries count against the funeral limit (DD-43). */
    isFuneral: boolean().notNull().default(false),
    isPlaceholder: boolean().notNull().default(true),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("occasions_slug_format", sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
    check("occasions_name_not_blank", sql`length(trim(${t.name})) > 0`),
  ],
);

export const occasionTiers = pgTable(
  "occasion_tiers",
  {
    occasionId: integer()
      .notNull()
      .references(() => occasions.id, { onDelete: "cascade" }),
    tier: tier().notNull(),
    priceOere: integer().notNull(),
    sizeText: text().notNull(),
    isPlaceholder: boolean().notNull().default(true),
  },
  (t) => [
    // One row per tier per occasion.
    primaryKey({ columns: [t.occasionId, t.tier] }),
    check("occasion_tiers_price_positive", sql`${t.priceOere} > 0`),
  ],
);

export const occasionPhotos = pgTable(
  "occasion_photos",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    occasionId: integer()
      .notNull()
      .references(() => occasions.id, { onDelete: "cascade" }),
    url: text().notNull(),
    alt: text().notNull(),
    role: photoRole().notNull(),
    /** The size a main photo shows (photo-direction): one per size. */
    tier: tier(),
    sortOrder: integer().notNull().default(0),
    /** Set when the photo was uploaded in the back office (DD-45). */
    fileId: integer().references(() => photoFiles.id, {
      onDelete: "set null",
    }),
  },
  (t) => [
    // A main photo belongs to a size; a hero photo to the whole bouquet.
    // Compared as text: the migration that adds 'hero' runs in one
    // transaction, and Postgres refuses a new enum value inside it.
    check(
      "occasion_photos_tier_role",
      sql`(${t.role}::text <> 'main' or ${t.tier} is not null) and (${t.role}::text <> 'hero' or ${t.tier} is null)`,
    ),
    // One photo per role and size: one main per size, one hero per bouquet
    // (and at most one scale and one detail, both unused today).
    unique("occasion_photos_one_per_role_and_tier")
      .on(t.occasionId, t.role, t.tier)
      .nullsNotDistinct(),
  ],
);

/** Uploaded photos, stored with the shop's data so they are backed up and
 * move with it (DD-45). At most 1 MB each; resized on the phone first. */
export const photoFiles = pgTable(
  "photo_files",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    data: bytea().notNull(),
    contentType: text().notNull(),
    width: integer().notNull(),
    height: integer().notNull(),
    byteSize: integer().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("photo_files_size", sql`${t.byteSize} between 1 and 1048576`),
    check(
      "photo_files_type",
      sql`${t.contentType} in ('image/jpeg', 'image/png', 'image/webp')`,
    ),
  ],
);

export const deliveryPostcodes = pgTable(
  "delivery_postcodes",
  {
    postcode: char({ length: 4 }).primaryKey(),
    town: text().notNull(),
    isPlaceholder: boolean().notNull().default(true),
  },
  (t) => [
    check("delivery_postcodes_four_digits", sql`${t.postcode} ~ '^[0-9]{4}$'`),
  ],
);

export const closedDates = pgTable("closed_dates", {
  date: date().primaryKey(),
  reason: text().notNull().default(""),
});

export const shopSettings = pgTable(
  "shop_settings",
  {
    // Exactly one row: the check below only allows id 1.
    id: smallint().primaryKey().default(1),
    deliveryFeeOere: integer().notNull(),
    /** Latest order time for same-day delivery, in Danish time. */
    sameDayCutoff: time().notNull(),
    /** Latest order time, Danish time, for delivery or pickup the next day;
     * null: none (Felix, 2 Dec: 18:00, so night orders are not for the
     * morning before she has opened). */
    nextDayCutoff: time(),
    /** ISO weekdays with delivery: 1 = Monday ... 7 = Sunday. */
    deliveryWeekdays: integer().array().notNull(),
    /** Ordinary deliveries per day (DD-43). Internal: never sent out. */
    dailyCapacity: integer().notNull(),
    /** Funeral deliveries per day, counted apart (DD-43). Internal. */
    funeralCapacity: integer().notNull().default(10),
    /** The occasion the front page recommends; none = the first (DD-23). */
    featuredOccasionId: integer().references(() => occasions.id, {
      onDelete: "set null",
    }),
    /** Pickups the owner can have ready per one-hour slot (DD-18). Internal. */
    pickupsPerSlot: smallint().notNull().default(4),
    /** The last month E2 (the monthly sales email) was sent for, "YYYY-MM". */
    monthlyReportFor: text(),
    /** Last poll from the Star printer: "connected" means within 5 minutes. */
    printerSeenAt: timestamp({ withTimezone: true }),
    pickupEnabled: boolean().notNull().default(true),
    /** "Kunden må skrive eget beløb" in the webshop (change custom-amount);
     * the till always offers it. */
    customAmountEnabled: boolean().notNull().default(true),
    /** Price of a card with a bouquet (the owner, 27 Nov: 20 kr.). */
    cardPriceOere: integer().notNull().default(2000),
    /** Shown only, e.g. {"mon": ["10:00", "17:30"]}; days left out are closed. */
    openingHours: jsonb()
      .$type<Partial<Record<Weekday, [string, string]>>>()
      .notNull()
      .default({}),
    isPlaceholder: boolean().notNull().default(true),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("shop_settings_single_row", sql`${t.id} = 1`),
    check("shop_settings_fee_not_negative", sql`${t.deliveryFeeOere} >= 0`),
    check("shop_settings_capacity_positive", sql`${t.dailyCapacity} > 0`),
    check(
      "shop_settings_pickups_per_slot_positive",
      sql`${t.pickupsPerSlot} > 0`,
    ),
    check(
      "shop_settings_weekdays_valid",
      sql`cardinality(${t.deliveryWeekdays}) > 0 and ${t.deliveryWeekdays} <@ array[1,2,3,4,5,6,7]`,
    ),
  ],
);

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type Tier = (typeof tier.enumValues)[number];
export type LineSize = (typeof lineSize.enumValues)[number];
export type PhotoRole = (typeof photoRole.enumValues)[number];

// ---------------------------------------------------------------------------
// Orders (change checkout-payment). Only the money is tracked: the owner's
// pinboard is the work status (DD-17), so there are no work states. Shop and
// phone orders (DD-21) use the same tables.

/** Where the order came from. */
export const orderSource = pgEnum("order_source", ["web", "phone", "shop"]);

/** The money: pending while paying, then paid, expired or refunded. */
export const paymentState = pgEnum("payment_state", [
  "pending",
  "paid",
  "expired",
  "refunded",
  /** Phone orders, paid when picked up (DD-21). */
  "unpaid",
]);

/** How it is paid: online through Stripe, at pickup, or already in the shop. */
export const paymentChannel = pgEnum("payment_channel", [
  "stripe",
  "at_pickup",
  "in_shop",
]);

export const fulfilment = pgEnum("fulfilment", ["delivery", "pickup"]);

/** What to do if the recipient is not home (DD-19). */
export const notHome = pgEnum("not_home", ["door", "neighbour", "call_buyer"]);

export const orders = pgTable(
  "orders",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    /** The number people see and say: #1042. */
    number: integer()
      .notNull()
      .unique()
      .generatedAlwaysAsIdentity({ startWith: 1001 }),
    /** Unguessable, for the confirmation link; never the number. */
    token: text().notNull().unique(),
    source: orderSource().notNull(),
    paymentState: paymentState().notNull().default("pending"),
    paymentChannel: paymentChannel().notNull(),

    buyerName: text().notNull(),
    /** Required for web orders (checked below); optional for shop orders. */
    buyerEmail: text(),
    buyerPhone: text().notNull(),

    fulfilment: fulfilment().notNull(),
    /** The day it is delivered or picked up, Danish calendar date. */
    fulfilmentDate: date().notNull(),
    /** Pickup only: start hour of the one-hour slot (14 = 14–15). */
    pickupSlotHour: smallint(),
    /** Delivery only, Bisættelse: must arrive by this time (DD-19). */
    latestTime: time(),

    recipientName: text(),
    recipientAddress: text(),
    recipientPostcode: char({ length: 4 }),
    recipientPhone: text(),
    notHome: notHome(),

    /** Free text from shop and phone orders (DD-21). */
    comment: text().notNull().default(""),

    deliveryFeeOere: integer().notNull(),
    totalOere: integer().notNull(),

    stripeSessionId: text().unique(),
    /** Set when paid; refunds from Stripe refer to the payment, not the session. */
    stripePaymentIntentId: text().unique(),
    /** While pending: the order holds capacity until this moment. */
    holdExpiresAt: timestamp({ withTimezone: true }),
    paidAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    // Capacity is counted per day, often for one slot.
    index("orders_fulfilment_date_idx").on(t.fulfilmentDate, t.pickupSlotHour),
    check("orders_fee_not_negative", sql`${t.deliveryFeeOere} >= 0`),
    check("orders_total_positive", sql`${t.totalOere} > 0`),
    check(
      "orders_web_has_email",
      sql`${t.source} <> 'web' or (${t.buyerEmail} is not null and length(trim(${t.buyerEmail})) > 0)`,
    ),
    check(
      "orders_web_pays_online",
      sql`(${t.source} = 'web') = (${t.paymentChannel} = 'stripe')`,
    ),
    check(
      "orders_phone_is_pickup",
      sql`${t.source} <> 'phone' or ${t.fulfilment} = 'pickup'`,
    ),
    check(
      "orders_delivery_has_recipient",
      sql`${t.fulfilment} <> 'delivery' or (${t.recipientName} is not null and ${t.recipientAddress} is not null and ${t.recipientPostcode} ~ '^[0-9]{4}$' and ${t.notHome} is not null)`,
    ),
    check(
      "orders_pickup_has_slot",
      sql`(${t.fulfilment} = 'pickup') = (${t.pickupSlotHour} is not null)`,
    ),
    check(
      "orders_slot_hour_valid",
      sql`${t.pickupSlotHour} is null or ${t.pickupSlotHour} between 0 and 23`,
    ),
    check(
      "orders_latest_time_delivery_only",
      sql`${t.latestTime} is null or ${t.fulfilment} = 'delivery'`,
    ),
    check(
      "orders_pending_has_hold",
      sql`${t.paymentState} <> 'pending' or ${t.holdExpiresAt} is not null`,
    ),
  ],
);

export const orderLines = pgTable(
  "order_lines",
  {
    orderId: integer()
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    lineNo: smallint().notNull(),
    occasionId: integer()
      .notNull()
      .references(() => occasions.id, { onDelete: "restrict" }),
    /** The name at the time of ordering, so old orders read correctly. */
    occasionName: text().notNull(),
    /** Lille, Mellem, Stor, or "eget" with the buyer's own amount as the price. */
    tier: lineSize().notNull(),
    quantity: smallint().notNull(),
    unitPriceOere: integer().notNull(),
    cardMessage: text().notNull().default(""),
    /** The card price per bouquet when ordered; 0 without a card. */
    cardPriceOere: integer().notNull().default(0),
    /** What the buyer wishes for the bouquet ("kun hvide"); may be empty. */
    wish: text().notNull().default(""),
  },
  (t) => [
    primaryKey({ columns: [t.orderId, t.lineNo] }),
    check("order_lines_quantity_positive", sql`${t.quantity} > 0`),
    check("order_lines_price_positive", sql`${t.unitPriceOere} > 0`),
    check(
      "order_lines_card_message_length",
      sql`char_length(${t.cardMessage}) <= 200`,
    ),
    check("order_lines_wish_length", sql`char_length(${t.wish}) <= 200`),
    check("order_lines_card_price_not_negative", sql`${t.cardPriceOere} >= 0`),
  ],
);

/** Stripe events already handled, so a repeated event does nothing. */
export const stripeEvents = pgTable("stripe_events", {
  id: text().primaryKey(),
  type: text().notNull(),
  receivedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export type OrderSource = (typeof orderSource.enumValues)[number];
export type PaymentState = (typeof paymentState.enumValues)[number];

// ---------------------------------------------------------------------------
// Email outbox (D-011): every email is written here first. One confirmation
// and one slip per order, enforced by the database, so a repeated payment
// event can never send twice. Week 4's job retries what failed.

export const emailKind = pgEnum("email_kind", [
  "confirmation",
  "owner_slip",
  /** On the morning of a pickup (DD-18, spec orders). */
  "pickup_reminder",
]);
export const emailStatus = pgEnum("email_status", [
  "pending",
  "sent",
  "failed",
]);

export const emailOutbox = pgTable(
  "email_outbox",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    orderId: integer()
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    kind: emailKind().notNull(),
    toAddress: text().notNull(),
    /** The shop's address for replies; null for mail to the shop itself. */
    replyTo: text(),
    subject: text().notNull(),
    html: text().notNull(),
    text: text().notNull(),
    status: emailStatus().notNull().default("pending"),
    attempts: smallint().notNull().default(0),
    lastError: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    sentAt: timestamp({ withTimezone: true }),
  },
  (t) => [unique("email_outbox_one_per_kind").on(t.orderId, t.kind)],
);

/** The one owner account (one user, interview 16 Nov). */
export const owner = pgTable(
  "owner",
  {
    id: smallint().primaryKey().default(1),
    /** Where the fallback sign-in code goes (DD-41). */
    loginEmail: text().notNull(),
    /** scrypt, as "salt:hash" in hex. */
    passwordHash: text().notNull(),
    /** Wrong passwords since failedSince; five in 15 minutes pause the password sign-in. */
    failedLogins: smallint().notNull().default(0),
    failedSince: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [check("owner_single_row", sql`${t.id} = 1`)],
);

/** Her passkeys, one per device or password manager (DD-20). */
export const passkeys = pgTable("passkeys", {
  /** The credential id, base64url. */
  id: text().primaryKey(),
  publicKey: bytea().notNull(),
  counter: integer().notNull().default(0),
  transports: text()
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  name: text().notNull().default(""),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  lastUsedAt: timestamp({ withTimezone: true }),
});

export const codePurpose = pgEnum("code_purpose", ["sign_in", "email_change"]);

/** Six-digit codes by email: 5 minutes, one use, five tries (DD-41). */
export const loginCodes = pgTable("login_codes", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  purpose: codePurpose().notNull(),
  codeHash: text().notNull(),
  /** For an email change: the address the code was sent to. */
  newEmail: text(),
  attempts: smallint().notNull().default(0),
  expiresAt: timestamp({ withTimezone: true }).notNull(),
  usedAt: timestamp({ withTimezone: true }),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

/**
 * Hits per key per window, for rate limits on public routes (hardening,
 * 10 Dec). In the database, not in memory, because the backend runs as
 * Vercel functions: each instance would otherwise count on its own.
 */
export const rateLimitHits = pgTable(
  "rate_limit_hits",
  {
    key: text().notNull(),
    windowStart: timestamp({ withTimezone: true }).notNull(),
    count: integer().notNull().default(1),
  },
  (t) => [primaryKey({ columns: [t.key, t.windowStart] })],
);

/** WebAuthn challenges between "options" and "verify", short-lived. */
export const authChallenges = pgTable("auth_challenges", {
  challenge: text().primaryKey(),
  purpose: text().notNull(),
  expiresAt: timestamp({ withTimezone: true }).notNull(),
});

/**
 * Devices the owner has signed in on (OWASP "device cookies", DD-48): they
 * are not paused by wrong passwords from elsewhere. Only a hash of the
 * cookie's token is stored; five wrong passwords from the device itself
 * remove it.
 */
export const knownDevices = pgTable("known_devices", {
  tokenHash: text().primaryKey(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  lastUsedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  failedLogins: smallint().notNull().default(0),
  failedSince: timestamp({ withTimezone: true }),
});

/** Signed-in devices: only a hash of the cookie's token is stored. */
export const sessions = pgTable("sessions", {
  tokenHash: text().primaryKey(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  lastSeenAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp({ withTimezone: true }).notNull(),
  /** Last time the owner proved herself with a passkey (for sensitive changes). */
  passkeyAt: timestamp({ withTimezone: true }),
});

/** The shop's public details and where orders go, in one place (DD-44). */
export const shopDetails = pgTable(
  "shop_details",
  {
    id: smallint().primaryKey().default(1),
    name: text().notNull(),
    street: text().notNull(),
    postcode: char({ length: 4 }).notNull(),
    town: text().notNull(),
    phone: text().notNull(),
    email: text().notNull(),
    cvr: text(),
    facebookUrl: text(),
    /** Where order slips are emailed; may be a printer's address. */
    ordersEmail: text().notNull(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [check("shop_details_single_row", sql`${t.id} = 1`)],
);

export const printKind = pgEnum("print_kind", ["slip", "copy", "morning"]);

/** Work for the shop's receipt printer, fetched by Star CloudPRNT (DD-42). */
export const printJobs = pgTable(
  "print_jobs",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    kind: printKind().notNull(),
    orderId: integer().references(() => orders.id, { onDelete: "cascade" }),
    /** The day a morning sheet is for. */
    forDate: date(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    /** Handed to the printer and not yet confirmed. */
    sentAt: timestamp({ withTimezone: true }),
    printedAt: timestamp({ withTimezone: true }),
  },
  (t) => [
    index("print_jobs_waiting_idx").on(t.printedAt, t.createdAt),
    check(
      "print_jobs_has_subject",
      sql`(${t.kind} = 'morning') = (${t.forDate} is not null and ${t.orderId} is null)`,
    ),
  ],
);
