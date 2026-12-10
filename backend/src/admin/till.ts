// "+ Ny ordre" (spec back-office "Orders outside the webshop", DD-21, design
// decision 8): the owner registers a sale in the shop or a phone order.
// Same pricing as the web, so the card costs the same; same placement, so
// a phone order counts against the same pickup slots. A phone order gets the
// same slip as a web order (printer or email); a counter sale gets none.
import type { FastifyInstance } from "fastify";
import { asc, eq } from "drizzle-orm";
import {
  occasionTiers,
  occasions,
  shopSettings,
  type LineSize,
  type Tier,
} from "../db/schema.js";
import { danishDate, danishHour } from "../lib/danish-time.js";
import { placeOrder } from "../orders/capacity.js";
import { getPickupSlots } from "../orders/pickup-slots.js";
import {
  loadPricingCatalog,
  MAX_CUSTOM_AMOUNT_OERE,
  priceOrder,
} from "../orders/pricing.js";
import { requireOwner, type AuthOptions } from "./auth.js";

type TillBody = {
  type: "shop" | "phone";
  occasionId: number;
  tier: LineSize;
  /** Only with "eget" (custom-amount): the amount in øre. */
  amountOere?: number;
  quantity?: number;
  cardMessage?: string;
  wish?: string;
  /** Phone only. */
  date?: string;
  slotHour?: number;
  name?: string;
  phone?: string;
  /** Phone only: "Allerede betalt" (MobilePay); otherwise paid at pickup. */
  paid?: boolean;
};

export function registerTillRoutes(
  app: FastifyInstance,
  options: AuthOptions & {
    /** The same as for a paid web order: slip by email and to the printer. */
    afterPlaced: (orderIds: number[]) => Promise<void>;
  },
) {
  const now = options.now ?? (() => new Date());
  const db = () => options.getDatabase();

  // What the till offers: visible occasions in her order, each size's price,
  // and the card price, so the screen shows what the order will cost.
  app.get(
    "/vaerksted/till",
    { onRequest: requireOwner(options) },
    async (_request, reply) => {
      const rows = await db()
        .select({
          id: occasions.id,
          name: occasions.name,
          soldOut: occasions.isSoldOut,
          tier: occasionTiers.tier,
          priceOere: occasionTiers.priceOere,
        })
        .from(occasions)
        .innerJoin(occasionTiers, eq(occasionTiers.occasionId, occasions.id))
        .where(eq(occasions.isVisible, true))
        .orderBy(asc(occasions.sortOrder), asc(occasions.id));
      const order: Tier[] = ["lille", "mellem", "stor"];
      const byId = new Map<
        number,
        {
          id: number;
          name: string;
          soldOut: boolean;
          tiers: { tier: Tier; priceOere: number }[];
        }
      >();
      for (const r of rows) {
        const o = byId.get(r.id) ?? {
          id: r.id,
          name: r.name,
          soldOut: r.soldOut,
          tiers: [],
        };
        o.tiers.push({ tier: r.tier, priceOere: r.priceOere });
        byId.set(r.id, o);
      }
      for (const o of byId.values()) {
        o.tiers.sort((a, b) => order.indexOf(a.tier) - order.indexOf(b.tier));
      }
      const [settings] = await db()
        .select({ card: shopSettings.cardPriceOere })
        .from(shopSettings);
      return reply.header("Cache-Control", "no-store").send({
        occasions: [...byId.values()],
        cardPriceOere: settings?.card ?? 0,
        maxCustomAmountOere: MAX_CUSTOM_AMOUNT_OERE,
      });
    },
  );

  app.post<{ Body: TillBody }>(
    "/vaerksted/orders",
    {
      onRequest: requireOwner(options),
      schema: {
        body: {
          type: "object",
          required: ["type", "occasionId", "tier"],
          additionalProperties: false,
          properties: {
            type: { enum: ["shop", "phone"] },
            occasionId: { type: "integer", minimum: 1 },
            tier: { enum: ["lille", "mellem", "stor", "eget"] },
            amountOere: { type: "integer" },
            quantity: { type: "integer", minimum: 1, maximum: 10 },
            cardMessage: { type: "string", maxLength: 400 },
            wish: { type: "string", maxLength: 400 },
            date: { type: "string", pattern: "^[0-9]{4}-[0-9]{2}-[0-9]{2}$" },
            slotHour: { type: "integer", minimum: 0, maximum: 23 },
            name: { type: "string", maxLength: 100 },
            phone: { type: "string", maxLength: 30 },
            paid: { type: "boolean" },
          },
        },
      },
    },
    async (request, reply) => {
      const body = request.body;
      const at = now();
      const phone = body.type === "phone";
      const item = {
        occasionId: body.occasionId,
        tier: body.tier,
        amountOere: body.amountOere,
        quantity: body.quantity ?? 1,
        // A counter sale has no card or wish to make: it is handed over.
        cardMessage: phone ? (body.cardMessage ?? "").trim() : "",
        wish: phone ? (body.wish ?? "").trim() : "",
      };
      const pricingRequest = { items: [item], fulfilment: "pickup" as const };
      const catalog = await loadPricingCatalog(db(), pricingRequest);
      if (!catalog) return reply.code(503).send({ error: "no settings" });
      // The shop-wide switch is for the webshop; Nikita decides at the till.
      const priced = priceOrder(pricingRequest, {
        ...catalog,
        customAmountEnabled: true,
      });
      if (!priced.ok)
        return reply.code(400).send({ problems: priced.problems });

      if (!phone) {
        const placed = await placeOrder(
          db(),
          {
            token: crypto.randomUUID(),
            source: "shop",
            paymentChannel: "in_shop",
            paymentState: "paid",
            paidAt: at,
            buyerName: "Kunde i butikken",
            buyerPhone: "",
            fulfilment: "pickup",
            fulfilmentDate: danishDate(at),
            pickupSlotHour: danishHour(at),
            deliveryFeeOere: 0,
            totalOere: priced.totalOere,
          },
          priced.lines,
          at,
        );
        if (!placed.ok) return reply.code(503).send({ error: placed.reason });
        return reply.code(201).send({
          id: placed.order.id,
          number: placed.order.number,
        });
      }

      // Phone: pickup only (DD-21), a free slot on an open day.
      const problems: string[] = [];
      const name = (body.name ?? "").trim();
      const digits = (body.phone ?? "").replace(/[\s+-]/g, "");
      if (!name) problems.push("name");
      if (!/^[0-9]{8,15}$/.test(digits)) problems.push("phone");
      if (!body.date || body.slotHour === undefined) problems.push("slot");
      if (problems.length) return reply.code(400).send({ problems });
      const slots = await getPickupSlots(db(), body.date!, at);
      const slot = slots?.slots.find((s) => s.hour === body.slotHour);
      if (!slot) return reply.code(400).send({ problems: ["slot"] });
      if (!slot.available) return reply.code(409).send({ error: "slot_full" });

      const placed = await placeOrder(
        db(),
        {
          token: crypto.randomUUID(),
          source: "phone",
          paymentChannel: body.paid ? "in_shop" : "at_pickup",
          paymentState: body.paid ? "paid" : "unpaid",
          paidAt: body.paid ? at : null,
          buyerName: name,
          buyerPhone: (body.phone ?? "").trim(),
          fulfilment: "pickup",
          fulfilmentDate: body.date!,
          pickupSlotHour: body.slotHour!,
          deliveryFeeOere: 0,
          totalOere: priced.totalOere,
        },
        priced.lines,
        at,
      );
      if (!placed.ok) return reply.code(409).send({ error: placed.reason });
      await options.afterPlaced([placed.order.id]);
      return reply
        .code(201)
        .send({ id: placed.order.id, number: placed.order.number });
    },
  );
}
