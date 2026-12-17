// Moves a photo's white balance toward a reference photo (photo-direction; used for the
// photo of Nikita, 18 Dec, with the hero as the reference). A Reinhard colour transfer in
// Lab: the a and b means move by <strength> of the way, their spread by <spread>, and
// lightness moves only a little, so the photo keeps its own contrast. Run grade-photo.cjs
// after it. Run from frontend/ so sharp resolves:
//   node ../ref/brand/scripts/match-photo.cjs <in> <reference> <out.jpg> [strength=0.6] [spread=0.3]
const sharp = require(require.resolve("sharp", { paths: [process.cwd()] }));
const [src, ref, out, km = "0.6", ks = "0.3"] = process.argv.slice(2);
const kM = +km, kS = +ks;
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const gam = (c) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
const fi = (t) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787);
function toLab(r, g, b) {
  r = lin(r); g = lin(g); b = lin(b);
  const X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, Y = 0.2126 * r + 0.7152 * g + 0.0722 * b, Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const fx = f(X), fy = f(Y), fz = f(Z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
function toRgb(L, a, b) {
  const fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200;
  const X = fi(fx) * 0.95047, Y = fi(fy), Z = fi(fz) * 1.08883;
  const r = 3.2406 * X - 1.5372 * Y - 0.4986 * Z, g = -0.9689 * X + 1.8758 * Y + 0.0415 * Z, bb = 0.0557 * X - 0.204 * Y + 1.057 * Z;
  return [r, g, bb].map((v) => Math.max(0, Math.min(255, gam(Math.max(0, Math.min(1, v))))));
}
async function stats(file) {
  const { data } = await sharp(file).resize({ width: 400 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const s = [0, 0, 0], q = [0, 0, 0]; const n = data.length / 3;
  for (let i = 0; i < data.length; i += 3) { const l = toLab(data[i], data[i + 1], data[i + 2]); for (let k = 0; k < 3; k++) { s[k] += l[k]; q[k] += l[k] * l[k]; } }
  const m = s.map((v) => v / n); return [m, q.map((v, k) => Math.sqrt(v / n - m[k] * m[k]))];
}
(async () => {
  const [ms, ss] = await stats(src), [mr, sr] = await stats(ref);
  const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 3) {
    const l = toLab(data[i], data[i + 1], data[i + 2]);
    for (let k = 0; k < 3; k++) {
      // Lightness keeps its own spread; only its mean moves a little.
      const kMk = k === 0 ? kM * 0.3 : kM, kSk = k === 0 ? 0 : kS;
      const scale = 1 + kSk * (sr[k] / ss[k] - 1);
      l[k] = (l[k] - ms[k]) * scale + ms[k] + kMk * (mr[k] - ms[k]);
    }
    const [r, g, b] = toRgb(...l); data[i] = r; data[i + 1] = g; data[i + 2] = b;
  }
  await sharp(data, { raw: info }).jpeg({ quality: 95 }).toFile(out);
})();
