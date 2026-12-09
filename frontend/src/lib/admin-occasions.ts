// "Anledninger" (B4, B5): what the back office reads, and the phone-side
// shrinking of a photo before upload (design decision 4, DD-45).

export type AdminTier = "lille" | "mellem" | "stor";

export type OccasionRow = {
  id: number;
  slug: string;
  name: string;
  visible: boolean;
  soldOut: boolean;
  isFuneral: boolean;
  /** Null while the occasion has no sizes yet. */
  fromPriceOere: number | null;
  mainPhoto: { id: number; url: string; alt: string } | null;
};

export type OccasionList = {
  featuredId: number | null;
  occasions: OccasionRow[];
};

export type OccasionEdit = {
  id: number;
  slug: string;
  name: string;
  intro: string;
  visible: boolean;
  soldOut: boolean;
  isFuneral: boolean;
  tiers: { tier: AdminTier; priceOere: number; sizeText: string }[];
  /** Her four photo slots (photo-direction): a photo per size, and the
   * bouquet's own front-page photo. */
  photos: Record<PhotoSlot, StoredPhoto | null>;
};

export type StoredPhoto = { id: number; url: string; alt: string };

/** In the order the form shows them: Mellem first, the one shown
 * everywhere; the others fall back to it. */
export const PHOTO_SLOTS = ["mellem", "lille", "stor", "forside"] as const;
export type PhotoSlot = (typeof PHOTO_SLOTS)[number];

export const SLOT_NAMES: Record<PhotoSlot, string> = {
  mellem: "Mellem",
  lille: "Lille",
  stor: "Stor",
  forside: "Forside",
};

export const TIER_NAMES: Record<AdminTier, string> = {
  lille: "Lille",
  mellem: "Mellem",
  stor: "Stor",
};

/** The server's limit (spec catalog: at most 1 MB after resizing). */
const LIMIT = 1024 * 1024;
/** Longest side: sharp on a phone at full width and on a laptop. */
const LONGEST = 1600;

/**
 * Shrinks a photo from the phone's camera (often 12 MP, 3–6 MB) to at most
 * 1600 px and under 1 MB as a JPEG, turned the right way up. Throws when the
 * browser cannot read the file.
 */
export async function shrinkPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  const scale = Math.min(1, LONGEST / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("no canvas");
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  for (const quality of [0.82, 0.72, 0.6]) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (blob && blob.size <= LIMIT) return blob;
  }
  throw new Error("too large");
}

/** "300" or "299,50" → 30000 øre; null when it is not a price. */
export function parseKroner(text: string): number | null {
  const clean = text.replace(/\s|kr\.?/gi, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const oere = Math.round(Number(clean) * 100);
  return oere > 0 ? oere : null;
}

/** 30000 → "300"; 29950 → "299,50": as she would type it. */
export function kronerInput(oere: number): string {
  return oere % 100 === 0
    ? String(oere / 100)
    : (oere / 100).toFixed(2).replace(".", ",");
}
