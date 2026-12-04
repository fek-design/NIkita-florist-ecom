// The type and size of an uploaded photo, read from its own bytes (spec
// catalog: only JPEG, PNG or WebP). The browser's claimed type is not trusted:
// a file is accepted only when its first bytes are one of the three formats,
// and its width and height are stored for the storefront's layout. No image
// library: the three headers are short and documented.

export type ImageInfo = {
  contentType: "image/jpeg" | "image/png" | "image/webp";
  width: number;
  height: number;
};

export function imageInfo(data: Buffer): ImageInfo | null {
  return png(data) ?? jpeg(data) ?? webp(data);
}

/** PNG: the 8-byte signature, then the IHDR chunk with width and height. */
function png(b: Buffer): ImageInfo | null {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length < 24 || signature.some((v, i) => b[i] !== v)) return null;
  if (b.toString("ascii", 12, 16) !== "IHDR") return null;
  return sized("image/png", b.readUInt32BE(16), b.readUInt32BE(20));
}

/** JPEG: walk the markers to the first start-of-frame (SOF0–SOF15). */
function jpeg(b: Buffer): ImageInfo | null {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) return null;
    const marker = b[i + 1]!;
    // Fill bytes and markers without a length.
    if (marker === 0xff) {
      i += 1;
      continue;
    }
    if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7)) {
      i += 2;
      continue;
    }
    const length = b.readUInt16BE(i + 2);
    const isFrame =
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc;
    if (isFrame) {
      return sized("image/jpeg", b.readUInt16BE(i + 7), b.readUInt16BE(i + 5));
    }
    i += 2 + length;
  }
  return null;
}

/** WebP: RIFF....WEBP, then a VP8 (lossy), VP8L (lossless) or VP8X chunk. */
function webp(b: Buffer): ImageInfo | null {
  if (b.length < 30) return null;
  if (b.toString("ascii", 0, 4) !== "RIFF") return null;
  if (b.toString("ascii", 8, 12) !== "WEBP") return null;
  const chunk = b.toString("ascii", 12, 16);
  if (chunk === "VP8 ") {
    return sized(
      "image/webp",
      b.readUInt16LE(26) & 0x3fff,
      b.readUInt16LE(28) & 0x3fff,
    );
  }
  if (chunk === "VP8L") {
    const bits = b.readUInt32LE(21);
    return sized(
      "image/webp",
      (bits & 0x3fff) + 1,
      ((bits >> 14) & 0x3fff) + 1,
    );
  }
  if (chunk === "VP8X") {
    return sized(
      "image/webp",
      b.readUIntLE(24, 3) + 1,
      b.readUIntLE(27, 3) + 1,
    );
  }
  return null;
}

function sized(
  contentType: ImageInfo["contentType"],
  width: number,
  height: number,
): ImageInfo | null {
  if (width < 1 || height < 1) return null;
  return { contentType, width, height };
}
