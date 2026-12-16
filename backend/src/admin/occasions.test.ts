// "Anledninger" over HTTP (spec back-office "Occasions kept up from the
// phone", "Photos taken on the phone", "Featured bouquet chosen by the
// owner"; spec catalog "Occasion photos stored with the shop's data").
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { eq, sql } from "drizzle-orm";
import { buildApp } from "../build-app.js";
import { connectTestDatabase } from "../test/test-database.js";
import { resetCatalog } from "../test/reset.js";
import { ownerCookie } from "../test/owner-session.js";
import { seed } from "../db/seed.js";
import { occasions, photoFiles } from "../db/schema.js";
import { imageInfo } from "../lib/image-size.js";
import { slugFor } from "./occasions.js";

const { client, db } = connectTestDatabase();
afterAll(() => client.end());

const NOW = new Date("2026-12-02T08:00:00Z");
const app = buildApp({
  getDatabase: () => db,
  now: () => NOW,
  pingDatabase: async () => 1,
  mailer: null,
  getStripeIps: async () => null,
  paymentProvider: null,
});

let cookie = "";
const admin = (
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  url: string,
  payload?: object | Buffer,
  contentType?: string,
) =>
  app.inject({
    method,
    url,
    headers: {
      cookie,
      "x-nn-admin": "1",
      ...(contentType ? { "content-type": contentType } : {}),
    },
    ...(payload === undefined ? {} : { payload }),
  });

const idOf = async (slug: string) =>
  (
    await db
      .select({ id: occasions.id })
      .from(occasions)
      .where(eq(occasions.slug, slug))
  )[0]!.id;

const storefront = async () =>
  (await app.inject({ method: "GET", url: "/occasions" })).json() as {
    occasions: {
      slug: string;
      soldOut: boolean;
      mainPhoto: { url: string } | null;
      heroPhoto: { url: string } | null;
    }[];
    featured: string | null;
  };

/** A tiny real PNG: 1×1, from a known byte string. */
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
  "base64",
);

/** The first bytes of a JPEG: start, an APP0 segment, then the frame header. */
function jpegHeader(width: number, height: number) {
  const app0 = Buffer.from([
    0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00,
    0x00, 0x01, 0x00, 0x01, 0x00, 0x00,
  ]);
  const sof = Buffer.alloc(19);
  sof.writeUInt16BE(0xffc0, 0);
  sof.writeUInt16BE(17, 2);
  sof[4] = 8;
  sof.writeUInt16BE(height, 5);
  sof.writeUInt16BE(width, 7);
  return Buffer.concat([Buffer.from([0xff, 0xd8]), app0, sof]);
}

const edit = (over: object = {}) => ({
  name: "Bisættelse",
  intro: "Blomster til bisættelse og begravelse.",
  visible: true,
  isFuneral: true,
  tiers: [
    { tier: "lille", priceOere: 30000, sizeText: "ca. 35 cm høj" },
    { tier: "mellem", priceOere: 40000, sizeText: "ca. 45 cm høj" },
    { tier: "stor", priceOere: 55000, sizeText: "ca. 55 cm høj" },
  ],
  ...over,
});

beforeEach(async () => {
  await resetCatalog(db);
  await db.execute(
    sql`truncate sessions, photo_files restart identity cascade`,
  );
  await seed(db);
  cookie = await ownerCookie(db, NOW);
});

describe("image headers", () => {
  it("reads PNG and JPEG sizes from the bytes, and refuses anything else", () => {
    expect(imageInfo(PNG)).toEqual({
      contentType: "image/png",
      width: 1,
      height: 1,
    });
    expect(imageInfo(jpegHeader(1600, 1200))).toEqual({
      contentType: "image/jpeg",
      width: 1600,
      height: 1200,
    });
    expect(imageInfo(Buffer.from("<svg>not a photo</svg>"))).toBeNull();
  });

  it("makes links from Danish names", () => {
    expect(slugFor("Jul og advent")).toBe("jul-og-advent");
    expect(slugFor("Fødselsdag")).toBe("foedselsdag");
    expect(slugFor("Bryllup & fest!")).toBe("bryllup-fest");
  });
});

describe("B4: the list and its toggles", () => {
  it("needs her session", async () => {
    cookie = "";
    expect((await admin("GET", "/vaerksted/occasions")).statusCode).toBe(401);
  });

  it("lists hidden occasions too, in her order", async () => {
    await db
      .update(occasions)
      .set({ isVisible: false })
      .where(eq(occasions.slug, "tak"));
    const body = (await admin("GET", "/vaerksted/occasions")).json() as {
      occasions: { slug: string; visible: boolean; fromPriceOere: number }[];
      featuredId: number | null;
    };
    expect(body.featuredId).toBeNull();
    const tak = body.occasions.find((o) => o.slug === "tak")!;
    expect(tak.visible).toBe(false);
    expect(tak.fromPriceOere).toBeGreaterThan(0);
    expect(body.occasions[0]!.slug).toBe("jul-og-advent");
  });

  it("sold out and hidden reach the storefront with one tap", async () => {
    const tak = await idOf("tak");
    const sold = await admin("PATCH", `/vaerksted/occasions/${tak}`, {
      soldOut: true,
    });
    expect(sold.json()).toMatchObject({ soldOut: true, visible: true });
    expect(
      (await storefront()).occasions.find((o) => o.slug === "tak")!.soldOut,
    ).toBe(true);

    await admin("PATCH", `/vaerksted/occasions/${tak}`, { visible: false });
    expect((await storefront()).occasions.some((o) => o.slug === "tak")).toBe(
      false,
    );
  });
});

describe("B5: editing and adding", () => {
  it("saves name, sizes and the funeral flag, and the shop shows the prices", async () => {
    const id = await idOf("bare-fordi");
    const res = await admin(
      "PUT",
      `/vaerksted/occasions/${id}`,
      edit({ name: "Bare fordi", isFuneral: true }),
    );
    expect(res.statusCode).toBe(200);
    expect(
      (await admin("GET", `/vaerksted/occasions/${id}`)).json(),
    ).toMatchObject({ isFuneral: true, name: "Bare fordi" });
    const detail = (
      await app.inject({ method: "GET", url: "/occasions/bare-fordi" })
    ).json() as { placeholder: boolean; tiers: { priceOere: number }[] };
    expect(detail.tiers.map((t) => t.priceOere)).toEqual([30000, 40000, 55000]);
    expect(detail.placeholder).toBe(false);
  });

  it("refuses prices that do not rise from Lille to Stor, and changes nothing", async () => {
    const id = await idOf("bare-fordi");
    const before = (
      await app.inject({ method: "GET", url: "/occasions/bare-fordi" })
    ).json();
    const bad = edit({
      tiers: [
        { tier: "lille", priceOere: 40000, sizeText: "" },
        { tier: "mellem", priceOere: 40000, sizeText: "" },
        { tier: "stor", priceOere: 55000, sizeText: "" },
      ],
    });
    expect(
      (await admin("PUT", `/vaerksted/occasions/${id}`, bad)).statusCode,
    ).toBe(400);
    const after = (
      await app.inject({ method: "GET", url: "/occasions/bare-fordi" })
    ).json();
    expect(after).toEqual(before);
  });

  it("adds a new occasion hidden, last, with its own link", async () => {
    const first = await admin(
      "POST",
      "/vaerksted/occasions",
      edit({ name: "Konfirmation", visible: false, isFuneral: false }),
    );
    expect(first.statusCode).toBe(201);
    expect(first.json()).toMatchObject({ slug: "konfirmation" });
    const again = await admin(
      "POST",
      "/vaerksted/occasions",
      edit({ name: "Konfirmation", visible: false, isFuneral: false }),
    );
    expect(again.json()).toMatchObject({ slug: "konfirmation-2" });
    const list = (await admin("GET", "/vaerksted/occasions")).json() as {
      occasions: { slug: string; visible: boolean }[];
    };
    expect(list.occasions.at(-1)).toMatchObject({
      slug: "konfirmation-2",
      visible: false,
    });
    expect(
      (await storefront()).occasions.some((o) => o.slug === "konfirmation"),
    ).toBe(false);
  });
});

describe("Slet anledning (fix 16 Dec)", () => {
  it("deletes a duplicate with its sizes, photos and their bytes", async () => {
    const made = await admin(
      "POST",
      "/vaerksted/occasions",
      edit({ name: "Konfirmation", visible: false, isFuneral: false }),
    );
    const { id } = made.json() as { id: number };
    await admin(
      "POST",
      `/vaerksted/occasions/${id}/photo?slot=mellem`,
      PNG,
      "image/png",
    );
    await admin("PUT", "/vaerksted/featured", { occasionId: id });

    const res = await admin("DELETE", `/vaerksted/occasions/${id}`);
    expect(res.statusCode).toBe(204);
    expect(
      await db.select().from(occasions).where(eq(occasions.id, id)),
    ).toHaveLength(0);
    expect(await db.select().from(photoFiles)).toHaveLength(0);
    const list = (await admin("GET", "/vaerksted/occasions")).json() as {
      featuredId: number | null;
      occasions: { id: number }[];
    };
    expect(list.featuredId).toBeNull();
    expect(list.occasions.some((o) => o.id === id)).toBe(false);
    expect(
      (await admin("DELETE", `/vaerksted/occasions/${id}`)).statusCode,
    ).toBe(404);
  });

  it("refuses one that has been ordered, and keeps it", async () => {
    const id = await idOf("fodselsdag");
    const order = await admin("POST", "/vaerksted/orders", {
      type: "phone",
      occasionId: id,
      tier: "mellem",
      date: "2026-12-03",
      slotHour: 14,
      name: "Lise Dam",
      phone: "40 50 60 70",
    });
    expect(order.statusCode).toBe(201);
    const res = await admin("DELETE", `/vaerksted/occasions/${id}`);
    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual({ error: "has orders" });
    expect(
      await db.select().from(occasions).where(eq(occasions.id, id)),
    ).toHaveLength(1);
  });

  it("needs her session", async () => {
    const id = await idOf("tak");
    const res = await app.inject({
      method: "DELETE",
      url: `/vaerksted/occasions/${id}`,
      headers: { "x-nn-admin": "1" },
    });
    expect(res.statusCode).toBe(401);
  });
});

describe("På forsiden nu (DD-23)", () => {
  it("publishes her choice, and none when it is hidden", async () => {
    expect((await storefront()).featured).toBeNull();
    const id = await idOf("bisaettelse");
    await admin("PUT", "/vaerksted/featured", { occasionId: id });
    expect((await storefront()).featured).toBe("bisaettelse");

    await admin("PATCH", `/vaerksted/occasions/${id}`, { visible: false });
    expect((await storefront()).featured).toBeNull();
  });
});

describe("photos from her phone", () => {
  it("stores a photo, serves it to the shop, and replaces the one before", async () => {
    const id = await idOf("tak");
    const res = await admin(
      "POST",
      `/vaerksted/occasions/${id}/photo?slot=mellem&alt=${encodeURIComponent("Hvide tulipaner")}`,
      PNG,
      "image/png",
    );
    expect(res.statusCode).toBe(201);
    const { url } = res.json() as { url: string };
    expect(url).toMatch(/^\/api\/photos\/\d+$/);
    expect(
      (await storefront()).occasions.find((o) => o.slug === "tak")!.mainPhoto,
    ).toEqual({ url, alt: "Hvide tulipaner" });

    const fileId = url.split("/").at(-1);
    const served = await app.inject({
      method: "GET",
      url: `/photos/${fileId}`,
    });
    expect(served.headers["content-type"]).toBe("image/png");
    expect(served.rawPayload.equals(PNG)).toBe(true);
    const again = await app.inject({
      method: "GET",
      url: `/photos/${fileId}`,
      headers: { "if-none-match": served.headers.etag as string },
    });
    expect(again.statusCode).toBe(304);

    await admin(
      "POST",
      `/vaerksted/occasions/${id}/photo?slot=mellem`,
      jpegHeader(1600, 1200),
      "image/jpeg",
    );
    const files = await db
      .select({ id: photoFiles.id, width: photoFiles.width })
      .from(photoFiles);
    expect(files).toHaveLength(1);
    expect(files[0]!.width).toBe(1600);
  });

  it("refuses a 6 MB upload and stores nothing", async () => {
    const id = await idOf("tak");
    const big = Buffer.concat([jpegHeader(4000, 3000), Buffer.alloc(6e6)]);
    const res = await admin(
      "POST",
      `/vaerksted/occasions/${id}/photo?slot=mellem`,
      big,
      "image/jpeg",
    );
    expect(res.statusCode).toBe(413);
    expect(await db.select({ id: photoFiles.id }).from(photoFiles)).toEqual([]);
  });

  it("refuses a file that only claims to be a photo", async () => {
    const id = await idOf("tak");
    const res = await admin(
      "POST",
      `/vaerksted/occasions/${id}/photo?slot=mellem`,
      Buffer.from("<svg onload=alert(1)>"),
      "image/jpeg",
    );
    expect(res.statusCode).toBe(415);
    const other = await admin(
      "POST",
      `/vaerksted/occasions/${id}/photo?slot=mellem`,
      Buffer.from("GIF89a"),
      "image/gif",
    );
    expect(other.statusCode).toBe(415);
    expect(await db.select({ id: photoFiles.id }).from(photoFiles)).toEqual([]);
  });

  it("keeps each slot apart: a size, the front page, and removing one", async () => {
    const id = await idOf("tak");
    const upload = async (slot: string, alt: string) =>
      (
        await admin(
          "POST",
          `/vaerksted/occasions/${id}/photo?slot=${slot}&alt=${alt}`,
          PNG,
          "image/png",
        )
      ).json() as { url: string };
    const mellem = await upload("mellem", "Mellem");
    const stor = await upload("stor", "Stor");
    const forside = await upload("forside", "Forside");

    const tak = (await storefront()).occasions.find((o) => o.slug === "tak")!;
    expect(tak.mainPhoto).toEqual({ url: mellem.url, alt: "Mellem" });
    expect(tak.heroPhoto).toEqual({ url: forside.url, alt: "Forside" });

    const one = (await admin("GET", `/vaerksted/occasions/${id}`)).json() as {
      photos: Record<string, { url: string } | null>;
    };
    expect(one.photos.mellem?.url).toBe(mellem.url);
    expect(one.photos.stor?.url).toBe(stor.url);
    expect(one.photos.lille).toBeNull();

    await admin("PUT", `/vaerksted/occasions/${id}`, {
      ...edit({ name: "Tak" }),
      photoAlts: { stor: "Stor buket med hvide tulipaner" },
    });
    const occasion = (
      await app.inject({ method: "GET", url: "/occasions/tak" })
    ).json() as { photos: { alt: string; tier: string | null }[] };
    expect(occasion.photos.find((p) => p.tier === "stor")?.alt).toBe(
      "Stor buket med hvide tulipaner",
    );

    const removed = await admin(
      "DELETE",
      `/vaerksted/occasions/${id}/photo/stor`,
    );
    expect(removed.statusCode).toBe(204);
    expect(
      (await admin("DELETE", `/vaerksted/occasions/${id}/photo/stor`))
        .statusCode,
    ).toBe(404);
    expect(
      await db.select({ id: photoFiles.id }).from(photoFiles),
    ).toHaveLength(2);
  });

  it("refuses an unknown slot", async () => {
    const id = await idOf("tak");
    const res = await admin(
      "POST",
      `/vaerksted/occasions/${id}/photo?slot=kaempe`,
      PNG,
      "image/png",
    );
    expect(res.statusCode).toBe(400);
    expect(await db.select({ id: photoFiles.id }).from(photoFiles)).toEqual([]);
  });
});
