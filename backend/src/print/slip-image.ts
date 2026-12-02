// The slip as a PNG for the Star printer (design.md decision 5, chosen by
// Felix 1 Dec): 576 dots wide, the printable width of 80 mm paper at 203 dpi.
// Drawn with satori (layout to SVG) and resvg (SVG to PNG), the pair Next.js
// uses for og-images; Inter from the brand, so æ, ø and å are certain. Black
// on white only: a thermal printer has no grey.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import type { slipContent } from "../email/order-emails.js";

export const SLIP_WIDTH = 576;

const font = (weight: 400 | 700) =>
  readFileSync(
    fileURLToPath(
      new URL(`../../assets/fonts/inter-${weight}.ttf`, import.meta.url),
    ),
  );
let fonts: { name: string; data: Buffer; weight: 400 | 700 }[] | null = null;

type Node = {
  type: string;
  props: { style?: Record<string, unknown>; children?: unknown };
};
const box = (style: Record<string, unknown>, ...children: unknown[]): Node => ({
  type: "div",
  props: {
    style: { display: "flex", flexDirection: "column", ...style },
    children,
  },
});
const text = (value: string, style: Record<string, unknown> = {}): Node => ({
  type: "div",
  props: { style: { display: "flex", ...style }, children: value },
});
const rule = () => box({ borderTop: "2px solid #000", margin: "16px 0" });

/** One slip; `copy` marks a reprint ("KOPI"), as the spec asks. */
export async function slipImage(
  slip: ReturnType<typeof slipContent>,
  copy = false,
): Promise<Buffer> {
  fonts ??= [
    { name: "Inter", data: font(400), weight: 400 },
    { name: "Inter", data: font(700), weight: 700 },
  ];
  const tree = box(
    {
      // Satori adds padding outside the width: 16 + 544 + 16 = 576.
      width: SLIP_WIDTH - 32,
      margin: "8px 16px 32px",
      background: "#fff",
      color: "#000",
      fontFamily: "Inter",
      fontSize: 26,
    },
    box(
      { background: "#000", color: "#fff", padding: "12px 16px" },
      box(
        { flexDirection: "row", justifyContent: "space-between" },
        text(slip.head, { fontWeight: 700, fontSize: 26 }),
        text(copy ? "KOPI" : "", { fontWeight: 700, fontSize: 26 }),
      ),
      text(slip.day, { fontWeight: 700, fontSize: 44, lineHeight: 1.15 }),
      text(slip.time, { fontWeight: 700, fontSize: 44, lineHeight: 1.15 }),
      text(`#${slip.number}`, { fontSize: 24, marginTop: 4 }),
    ),
    rule(),
    ...slip.bouquets.map((b) =>
      box(
        { marginBottom: 16 },
        text(b.name, { fontWeight: 700, fontSize: 36, lineHeight: 1.2 }),
        ...(b.wish
          ? [text(`ØNSKE: ${b.wish}`, { fontSize: 28, marginTop: 6 })]
          : []),
        // The card text in its own dashed box, to cut out (owner, 27 Nov).
        ...(b.card
          ? [
              // Inter has no ✂, so the words alone.
              text("KLIP UD", { fontSize: 20, marginTop: 14, fontWeight: 700 }),
              box(
                {
                  border: "3px dashed #000",
                  padding: "16px 18px",
                  marginTop: 4,
                },
                text(b.card, { fontSize: 32, lineHeight: 1.4 }),
              ),
            ]
          : []),
      ),
    ),
    ...(slip.to.length
      ? [
          rule(),
          text("TIL", { fontSize: 22, fontWeight: 700 }),
          ...slip.to.map((line) => text(line, { fontSize: 30 })),
          ...(slip.notHome
            ? [text(slip.notHome, { fontWeight: 700, marginTop: 8 })]
            : []),
        ]
      : []),
    rule(),
    text("FRA", { fontSize: 22, fontWeight: 700 }),
    text(slip.from, { fontSize: 28 }),
    text(slip.paid, { fontSize: 24, marginTop: 8, fontWeight: 700 }),
  );
  const svg = await satori(tree as never, { width: SLIP_WIDTH, fonts });
  // White behind everything: a transparent pixel is not white to every printer.
  return new Resvg(svg, {
    background: "#fff",
    fitTo: { mode: "width", value: SLIP_WIDTH },
  })
    .render()
    .asPng();
}

export type SheetRow = {
  /** "kl. 14–15" for a pickup; "Levering" or "Bisættelse" for a delivery. */
  when: string;
  name: string;
  /** "Fødselsdag, mellem" per bouquet, joined. */
  bouquets: string;
  /** Postcode and town, or "Butikken". */
  where: string;
  number: number;
};

/**
 * The morning sheet (order-printing: "a morning sheet listing the day's
 * orders"): the day and its totals at the top, then one block per order,
 * deliveries first, pickups by hour. Same type and width as the slips.
 */
export async function morningImage(
  day: string,
  counts: string,
  rows: SheetRow[],
): Promise<Buffer> {
  fonts ??= [
    { name: "Inter", data: font(400), weight: 400 },
    { name: "Inter", data: font(700), weight: 700 },
  ];
  const tree = box(
    {
      width: SLIP_WIDTH - 32,
      margin: "8px 16px 32px",
      background: "#fff",
      color: "#000",
      fontFamily: "Inter",
      fontSize: 26,
    },
    box(
      { background: "#000", color: "#fff", padding: "12px 16px" },
      text("DAGENS ORDRER", { fontWeight: 700, fontSize: 26 }),
      text(day, { fontWeight: 700, fontSize: 40, lineHeight: 1.15 }),
      text(counts, { fontSize: 24, marginTop: 4 }),
    ),
    ...(rows.length === 0
      ? [rule(), text("Ingen ordrer i dag.", { fontSize: 30 })]
      : rows.flatMap((r) => [
          rule(),
          box(
            { flexDirection: "row", justifyContent: "space-between" },
            text(r.when, { fontWeight: 700, fontSize: 28 }),
            text(`#${r.number}`, { fontSize: 24 }),
          ),
          text(r.name, { fontWeight: 700, fontSize: 32, lineHeight: 1.2 }),
          text(r.bouquets, { fontSize: 26, lineHeight: 1.3 }),
          text(r.where, { fontSize: 24 }),
        ])),
  );
  const svg = await satori(tree as never, { width: SLIP_WIDTH, fonts });
  return new Resvg(svg, {
    background: "#fff",
    fitTo: { mode: "width", value: SLIP_WIDTH },
  })
    .render()
    .asPng();
}
