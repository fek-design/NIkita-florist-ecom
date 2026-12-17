// The shop's photo grade (photo-direction, 9 Dec; used on the hero and the photo of Nikita).
// Yellows to ochre, reds slightly calmer, warm shadows, a lifted lower edge so the photo
// meets the Paper page softly. Run from frontend/ so sharp resolves:
//   node ../ref/brand/scripts/grade-photo.cjs <in> <out.jpg>
const sharp = require(require.resolve("sharp", { paths: [process.cwd()] }));
const [src, out] = process.argv.slice(2);
function rgb2hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}
function hue2rgb(p, q, t) {
  if (t < 0) t += 1; if (t > 1) t -= 1;
  if (t < 1 / 6) return p + (q - p) * 6 * t;
  if (t < 1 / 2) return q;
  if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
  return p;
}
function hsl2rgb(h, s, l) {
  h /= 360;
  if (s === 0) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  return [hue2rgb(p, q, h + 1 / 3) * 255, hue2rgb(p, q, h) * 255, hue2rgb(p, q, h - 1 / 3) * 255];
}
const bell = (x, c, w) => Math.max(0, 1 - Math.abs(x - c) / w);
(async () => {
  const { data, info } = await sharp(src).rotate().removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3;
    let [h, s, l] = rgb2hsl(data[i], data[i + 1], data[i + 2]);
    // 1. Yellow (centre 50 deg): hue toward ochre, much less saturation, slightly darker
    const wy = bell(h, 50, 22);
    h -= 10 * wy; s *= 1 - 0.5 * wy; l *= 1 - 0.05 * wy;
    // 2. Reds (centre 355/0 deg): a little less saturation, a little more light so flowers separate
    const hr = h > 180 ? h - 360 : h; const wr = bell(hr, -3, 20);
    s *= 1 - 0.12 * wr; l = l + (1 - l) * 0.06 * wr;
    // 3. Lift the dark bottom edge (last 18 %) so the photo meets the Paper page softly
    const t = (y / H - 0.82) / 0.18;
    if (t > 0) l = l + (1 - l) * 0.1 * t * t + 0.06 * t * t * (1 - l);
    // 4. Warm shadows a touch (hue ~35), keep highlights clean
    if (l < 0.35) { const k = ((0.35 - l) / 0.35) * 0.15; h = h * (1 - k) + 35 * k; }
    if (h < 0) h += 360;
    const [r, g, b] = hsl2rgb(h, Math.min(1, s), Math.min(1, Math.max(0, l)));
    data[i] = r; data[i + 1] = g; data[i + 2] = b;
  }
  await sharp(data, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 88 }).toFile(out);
})();
