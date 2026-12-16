// "Anledninger" (B4) and "Ret anledning" (B5): spec back-office "Occasions
// kept up from the phone", "Photos taken on the phone" and "Featured bouquet
// chosen by the owner"; DD-23 (hers to change), DD-45 (photos in the shop's
// own database). Shown and sold out change with one tap; an edit saves with
// one button. Photos arrive already shrunk by the phone; the server checks
// the bytes themselves and refuses more than 1 MB or any other type.
import type { FastifyInstance } from "fastify";
import { and, asc, eq, inArray, max, sql } from "drizzle-orm";
import {
  occasionPhotos,
  occasionTiers,
  occasions,
  orderLines,
  photoFiles,
  shopSettings,
  type Tier,
} from "../db/schema.js";
import { imageInfo } from "../lib/image-size.js";
import { requireOwner, type AuthOptions } from "./auth.js";

/** Spec catalog: an uploaded photo is at most 1 MB. */
export const PHOTO_LIMIT = 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const TIERS: Tier[] = ["lille", "mellem", "stor"];

/** Her four photo slots (photo-direction, Felix 9 Dec): a photo per size and
 * the bouquet's own front-page photo. */
export const SLOTS = ["mellem", "lille", "stor", "forside"] as const;
export type Slot = (typeof SLOTS)[number];

/** Which stored photo a slot is: a main photo of that size, or the hero. */
function slotWhere(occasionId: number, slot: Slot) {
  return slot === "forside"
    ? and(
        eq(occasionPhotos.occasionId, occasionId),
        eq(occasionPhotos.role, "hero"),
      )
    : and(
        eq(occasionPhotos.occasionId, occasionId),
        eq(occasionPhotos.role, "main"),
        eq(occasionPhotos.tier, slot),
      );
}

/** Where the storefront reaches an uploaded photo (through the /api rewrite). */
export const photoUrl = (fileId: number) => `/api/photos/${fileId}`;

type OccasionBody = {
  name: string;
  intro: string;
  visible: boolean;
  isFuneral: boolean;
  tiers: { tier: Tier; priceOere: number; sizeText: string }[];
  /** Alt text per photo slot, for the slots that have a photo. */
  photoAlts?: Partial<Record<Slot, string>>;
};

const occasionBody = {
  type: "object",
  required: ["name", "intro", "visible", "isFuneral", "tiers"],
  additionalProperties: false,
  properties: {
    name: { type: "string", minLength: 1, maxLength: 60 },
    intro: { type: "string", maxLength: 300 },
    visible: { type: "boolean" },
    isFuneral: { type: "boolean" },
    tiers: {
      type: "array",
      minItems: 3,
      maxItems: 3,
      items: {
        type: "object",
        required: ["tier", "priceOere", "sizeText"],
        additionalProperties: false,
        properties: {
          tier: { type: "string", enum: TIERS },
          // 1 kr. to 100.000 kr., in whole øre.
          priceOere: { type: "integer", minimum: 100, maximum: 10_000_000 },
          sizeText: { type: "string", maxLength: 60 },
        },
      },
    },
    photoAlts: {
      type: "object",
      additionalProperties: false,
      properties: Object.fromEntries(
        SLOTS.map((slot) => [slot, { type: "string", maxLength: 200 }]),
      ),
    },
  },
} as const;

const slotParams = {
  type: "object",
  required: ["id", "slot"],
  properties: {
    id: { type: "integer", minimum: 1 },
    slot: { type: "string", enum: SLOTS },
  },
} as const;

const idParams = {
  type: "object",
  required: ["id"],
  properties: { id: { type: "integer", minimum: 1 } },
} as const;

/** The three tiers once each, with prices rising from Lille to Stor. */
function tiersProblem(tiers: OccasionBody["tiers"]): string | null {
  const byTier = new Map(tiers.map((t) => [t.tier, t]));
  if (byTier.size !== 3) return "each size once";
  const [l, m, s] = TIERS.map((t) => byTier.get(t)!.priceOere);
  if (!(l! < m! && m! < s!)) return "prices must rise from lille to stor";
  return null;
}

/** "Jul og advent" → "jul-og-advent"; "Fødselsdag" → "foedselsdag". */
export function slugFor(name: string): string {
  const slug = name
    .toLocaleLowerCase("da-DK")
    .replace(/æ/g, "ae")
    .replace(/ø/g, "oe")
    .replace(/å/g, "aa")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "anledning";
}

export function registerOccasionAdminRoutes(
  app: FastifyInstance,
  options: AuthOptions,
) {
  const now = options.now ?? (() => new Date());
  const db = () => options.getDatabase();
  const guard = requireOwner(options);

  // The phone sends the photo's bytes as they are, with their own type.
  app.addContentTypeParser(
    IMAGE_TYPES,
    { parseAs: "buffer", bodyLimit: PHOTO_LIMIT },
    (_request, body, done) => done(null, body),
  );

  type StoredPhoto = { id: number; url: string; alt: string };

  /** Every slot's photo per occasion. */
  async function slotPhotos(ids: number[]) {
    const result = new Map<number, Partial<Record<Slot, StoredPhoto>>>();
    if (ids.length === 0) return result;
    const rows = await db()
      .select({
        id: occasionPhotos.id,
        occasionId: occasionPhotos.occasionId,
        url: occasionPhotos.url,
        alt: occasionPhotos.alt,
        role: occasionPhotos.role,
        tier: occasionPhotos.tier,
      })
      .from(occasionPhotos)
      .where(
        and(
          inArray(occasionPhotos.occasionId, ids),
          inArray(occasionPhotos.role, ["main", "hero"]),
        ),
      );
    for (const r of rows) {
      const slot: Slot = r.role === "hero" ? "forside" : r.tier!;
      const slots = result.get(r.occasionId) ?? {};
      slots[slot] = { id: r.id, url: r.url, alt: r.alt };
      result.set(r.occasionId, slots);
    }
    return result;
  }

  /** The photo that stands for the bouquet in lists, as the storefront
   * picks it: Mellem, then Lille, then Stor. */
  const listPhoto = (slots: Partial<Record<Slot, StoredPhoto>> = {}) =>
    slots.mellem ?? slots.lille ?? slots.stor ?? null;

  // B4: every occasion in her order, hidden ones too, and the featured one.
  app.get(
    "/vaerksted/occasions",
    { onRequest: guard },
    async (_request, reply) => {
      const rows = await db()
        .select({
          id: occasions.id,
          slug: occasions.slug,
          name: occasions.name,
          visible: occasions.isVisible,
          soldOut: occasions.isSoldOut,
          isFuneral: occasions.isFuneral,
          fromPriceOere: sql<number>`min(${occasionTiers.priceOere})::int`,
        })
        .from(occasions)
        .leftJoin(occasionTiers, eq(occasionTiers.occasionId, occasions.id))
        .groupBy(occasions.id)
        .orderBy(asc(occasions.sortOrder), asc(occasions.name));
      const photos = await slotPhotos(rows.map((r) => r.id));
      const [settings] = await db()
        .select({ featured: shopSettings.featuredOccasionId })
        .from(shopSettings);
      return reply.header("Cache-Control", "no-store").send({
        featuredId: settings?.featured ?? null,
        occasions: rows.map((r) => ({
          ...r,
          mainPhoto: listPhoto(photos.get(r.id)),
        })),
      });
    },
  );

  // B4's one-tap toggles: "Vis" and "Udsolgt".
  app.patch<{
    Params: { id: number };
    Body: { visible?: boolean; soldOut?: boolean };
  }>(
    "/vaerksted/occasions/:id",
    {
      onRequest: guard,
      schema: {
        params: idParams,
        body: {
          type: "object",
          additionalProperties: false,
          minProperties: 1,
          properties: {
            visible: { type: "boolean" },
            soldOut: { type: "boolean" },
          },
        },
      },
    },
    async (request, reply) => {
      const { visible, soldOut } = request.body;
      const [row] = await db()
        .update(occasions)
        .set({
          ...(visible === undefined ? {} : { isVisible: visible }),
          ...(soldOut === undefined ? {} : { isSoldOut: soldOut }),
          updatedAt: now(),
        })
        .where(eq(occasions.id, request.params.id))
        .returning({
          id: occasions.id,
          visible: occasions.isVisible,
          soldOut: occasions.isSoldOut,
        });
      if (!row) return reply.code(404).send({ error: "not found" });
      return reply.send(row);
    },
  );

  // B5: one occasion with its three sizes and its four photo slots.
  app.get<{ Params: { id: number } }>(
    "/vaerksted/occasions/:id",
    { onRequest: guard, schema: { params: idParams } },
    async (request, reply) => {
      const id = request.params.id;
      const [occasion] = await db()
        .select()
        .from(occasions)
        .where(eq(occasions.id, id));
      if (!occasion) return reply.code(404).send({ error: "not found" });
      const tiers = await db()
        .select({
          tier: occasionTiers.tier,
          priceOere: occasionTiers.priceOere,
          sizeText: occasionTiers.sizeText,
        })
        .from(occasionTiers)
        .where(eq(occasionTiers.occasionId, id))
        .orderBy(asc(occasionTiers.tier));
      const slots = (await slotPhotos([id])).get(id) ?? {};
      const photos = Object.fromEntries(
        SLOTS.map((slot) => [slot, slots[slot] ?? null]),
      );
      return reply.header("Cache-Control", "no-store").send({
        id,
        slug: occasion.slug,
        name: occasion.name,
        intro: occasion.intro,
        visible: occasion.isVisible,
        soldOut: occasion.isSoldOut,
        isFuneral: occasion.isFuneral,
        tiers,
        photos,
      });
    },
  );

  /** Saves name, intro, flags and the three sizes in one transaction. */
  async function saveOccasion(id: number, body: OccasionBody, at: Date) {
    await db().transaction(async (tx) => {
      await tx
        .update(occasions)
        .set({
          name: body.name.trim(),
          intro: body.intro.trim(),
          isVisible: body.visible,
          isFuneral: body.isFuneral,
          // Edited by her: no longer the placeholder catalogue's example.
          isPlaceholder: false,
          updatedAt: at,
        })
        .where(eq(occasions.id, id));
      for (const t of body.tiers) {
        await tx
          .insert(occasionTiers)
          .values({
            occasionId: id,
            tier: t.tier,
            priceOere: t.priceOere,
            sizeText: t.sizeText.trim(),
            isPlaceholder: false,
          })
          .onConflictDoUpdate({
            target: [occasionTiers.occasionId, occasionTiers.tier],
            set: {
              priceOere: t.priceOere,
              sizeText: t.sizeText.trim(),
              isPlaceholder: false,
            },
          });
      }
      for (const [slot, alt] of Object.entries(body.photoAlts ?? {})) {
        await tx
          .update(occasionPhotos)
          .set({ alt: alt.trim() })
          .where(slotWhere(id, slot as Slot));
      }
    });
  }

  app.put<{ Params: { id: number }; Body: OccasionBody }>(
    "/vaerksted/occasions/:id",
    { onRequest: guard, schema: { params: idParams, body: occasionBody } },
    async (request, reply) => {
      const problem = tiersProblem(request.body.tiers);
      if (problem) return reply.code(400).send({ error: problem });
      const [exists] = await db()
        .select({ id: occasions.id })
        .from(occasions)
        .where(eq(occasions.id, request.params.id));
      if (!exists) return reply.code(404).send({ error: "not found" });
      await saveOccasion(request.params.id, request.body, now());
      return reply.send({ id: request.params.id });
    },
  );

  // "Slet anledning" (fix, 16 Dec: a duplicate made by mistake could not be
  // removed). Only an occasion nobody has ordered: old orders keep pointing
  // at theirs, so one with orders is hidden instead (409). Its sizes and
  // photo rows go with it (cascade), its stored photo bytes here, and the
  // front page falls back to the first occasion if it was the chosen one.
  app.delete<{ Params: { id: number } }>(
    "/vaerksted/occasions/:id",
    { onRequest: guard, schema: { params: idParams } },
    async (request, reply) => {
      const id = request.params.id;
      const result = await db().transaction(async (tx) => {
        const [exists] = await tx
          .select({ id: occasions.id })
          .from(occasions)
          .where(eq(occasions.id, id))
          .for("update");
        if (!exists) return "not found" as const;
        const [ordered] = await tx
          .select({ orderId: orderLines.orderId })
          .from(orderLines)
          .where(eq(orderLines.occasionId, id))
          .limit(1);
        if (ordered) return "has orders" as const;
        const files = await tx
          .delete(occasionPhotos)
          .where(eq(occasionPhotos.occasionId, id))
          .returning({ fileId: occasionPhotos.fileId });
        const fileIds = files.flatMap((f) => (f.fileId ? [f.fileId] : []));
        if (fileIds.length > 0) {
          await tx.delete(photoFiles).where(inArray(photoFiles.id, fileIds));
        }
        await tx.delete(occasions).where(eq(occasions.id, id));
        return "deleted" as const;
      });
      if (result === "not found") {
        return reply.code(404).send({ error: "not found" });
      }
      if (result === "has orders") {
        return reply.code(409).send({ error: "has orders" });
      }
      return reply.code(204).send();
    },
  );

  // "+ Ny anledning": last in her order; the link is made from the name and
  // never changes afterwards, so shared links and carts keep working.
  app.post<{ Body: OccasionBody }>(
    "/vaerksted/occasions",
    { onRequest: guard, schema: { body: occasionBody } },
    async (request, reply) => {
      const problem = tiersProblem(request.body.tiers);
      if (problem) return reply.code(400).send({ error: problem });
      const base = slugFor(request.body.name);
      const taken = new Set(
        (
          await db()
            .select({ slug: occasions.slug })
            .from(occasions)
            .where(sql`${occasions.slug} like ${`${base}%`}`)
        ).map((r) => r.slug),
      );
      let slug = base;
      for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
      const [{ last } = { last: 0 }] = await db()
        .select({ last: max(occasions.sortOrder) })
        .from(occasions);
      const [created] = await db()
        .insert(occasions)
        .values({
          slug,
          name: request.body.name.trim(),
          sortOrder: (last ?? 0) + 1,
          isVisible: false,
        })
        .returning({ id: occasions.id });
      await saveOccasion(created!.id, request.body, now());
      return reply.code(201).send({ id: created!.id, slug });
    },
  );

  // "På forsiden nu · Skift" (DD-23); null goes back to the first occasion.
  app.put<{ Body: { occasionId: number | null } }>(
    "/vaerksted/featured",
    {
      onRequest: guard,
      schema: {
        body: {
          type: "object",
          required: ["occasionId"],
          additionalProperties: false,
          properties: {
            occasionId: { anyOf: [{ type: "null" }, { type: "integer" }] },
          },
        },
      },
    },
    async (request, reply) => {
      const id = request.body.occasionId;
      if (id !== null) {
        const [exists] = await db()
          .select({ id: occasions.id })
          .from(occasions)
          .where(eq(occasions.id, id));
        if (!exists) return reply.code(404).send({ error: "not found" });
      }
      const [row] = await db()
        .update(shopSettings)
        .set({ featuredOccasionId: id, updatedAt: now() })
        .returning({ featuredId: shopSettings.featuredOccasionId });
      if (!row) return reply.code(503).send({ error: "settings missing" });
      return reply.send(row);
    },
  );

  /** Removes a slot's photo and its stored bytes. */
  /** The handle a transaction callback receives. */
  type Tx = Parameters<Parameters<ReturnType<typeof db>["transaction"]>[0]>[0];

  async function emptySlot(tx: Tx, id: number, slot: Slot) {
    const old = await tx
      .delete(occasionPhotos)
      .where(slotWhere(id, slot))
      .returning({ fileId: occasionPhotos.fileId });
    const oldFiles = old.flatMap((o) => (o.fileId ? [o.fileId] : []));
    if (oldFiles.length > 0) {
      await tx.delete(photoFiles).where(inArray(photoFiles.id, oldFiles));
    }
    return old.length;
  }

  // A new photo for one slot: replaces that slot's photo (and its bytes).
  app.post<{
    Params: { id: number };
    Querystring: { slot: Slot; alt?: string };
  }>(
    "/vaerksted/occasions/:id/photo",
    {
      onRequest: guard,
      bodyLimit: PHOTO_LIMIT,
      schema: {
        params: idParams,
        querystring: {
          type: "object",
          required: ["slot"],
          properties: {
            slot: { type: "string", enum: SLOTS },
            alt: { type: "string", maxLength: 200 },
          },
        },
      },
    },
    async (request, reply) => {
      const data = request.body;
      if (!Buffer.isBuffer(data)) {
        return reply.code(415).send({ error: "send a JPEG, PNG or WebP" });
      }
      const info = imageInfo(data);
      if (!info) {
        return reply.code(415).send({ error: "send a JPEG, PNG or WebP" });
      }
      const id = request.params.id;
      const [occasion] = await db()
        .select({ name: occasions.name })
        .from(occasions)
        .where(eq(occasions.id, id));
      if (!occasion) return reply.code(404).send({ error: "not found" });
      const { slot } = request.query;
      const alt = request.query.alt?.trim() || `Buket: ${occasion.name}`;

      const photo = await db().transaction(async (tx) => {
        await emptySlot(tx, id, slot);
        const [file] = await tx
          .insert(photoFiles)
          .values({ data, byteSize: data.length, ...info })
          .returning({ id: photoFiles.id });
        const [row] = await tx
          .insert(occasionPhotos)
          .values({
            occasionId: id,
            url: photoUrl(file!.id),
            alt,
            ...(slot === "forside"
              ? { role: "hero" as const }
              : { role: "main" as const, tier: slot }),
            fileId: file!.id,
          })
          .returning({
            id: occasionPhotos.id,
            url: occasionPhotos.url,
            alt: occasionPhotos.alt,
          });
        return row!;
      });
      return reply.code(201).send(photo);
    },
  );

  // "Fjern": empties one slot; the storefront falls back to Mellem.
  app.delete<{ Params: { id: number; slot: Slot } }>(
    "/vaerksted/occasions/:id/photo/:slot",
    { onRequest: guard, schema: { params: slotParams } },
    async (request, reply) => {
      const { id, slot } = request.params;
      const removed = await db().transaction((tx) => emptySlot(tx, id, slot));
      if (removed === 0) return reply.code(404).send({ error: "no photo" });
      return reply.code(204).send();
    },
  );

  // Public: the storefront's photos. A file never changes once stored (a new
  // photo gets a new id), so browsers and the edge may keep it for a year.
  app.get<{ Params: { id: number } }>(
    "/photos/:id",
    { schema: { params: idParams } },
    async (request, reply) => {
      const [file] = await db()
        .select({ data: photoFiles.data, contentType: photoFiles.contentType })
        .from(photoFiles)
        .where(eq(photoFiles.id, request.params.id));
      if (!file) return reply.code(404).send({ error: "not found" });
      const etag = `"photo-${request.params.id}"`;
      reply
        .header("Cache-Control", "public, max-age=31536000, immutable")
        .header("ETag", etag)
        .header("X-Content-Type-Options", "nosniff");
      if (request.headers["if-none-match"] === etag) {
        return reply.code(304).send();
      }
      return reply.type(file.contentType).send(file.data);
    },
  );
}
