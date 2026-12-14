import { define, backdrop, tag, pixels, vignette, glowLine, dot, pal } from "../../../packages/visuals/src/kit.ts";
// Signed distance field text run for real with the same port of tiny-sdf as the demo: the glyphs "Ag" are drawn once
// at 24 px into a small canvas, the coverage seeds the inner and outer grids, the two-pass exact distance transform
// runs, and bytes are stored as 255 - 255 x (d / 8 + 0.25). Left: that tiny coverage bitmap magnified about 9x with
// smooth filtering (blurry). Right: the tiny distance image magnified the same amount and cut at 191 with a band one
// output pixel wide, plus an outline (bytes 128 to 191) and a soft glow from the far field, all from one texture.
const INF = 1e20;
function edt1d(grid: Float64Array, off: number, stride: number, len: number, f: Float64Array, v: Uint16Array, z: Float64Array) {
  v[0] = 0; z[0] = -INF; z[1] = INF; f[0] = grid[off];
  for (let q = 1, k = 0, s = 0; q < len; q++) { f[q] = grid[off + q * stride]; const q2 = q * q; do { const r = v[k]; s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
  for (let q = 0, k = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k], qr = q - r; grid[off + q * stride] = f[r] + qr * qr; }
}
function edt2d(grid: Float64Array, w: number, h: number) { const n = Math.max(w, h), f = new Float64Array(n), v = new Uint16Array(n), z = new Float64Array(n + 1); for (let x = 0; x < w; x++) edt1d(grid, x, w, h, f, v, z); for (let y = 0; y < h; y++) edt1d(grid, y * w, 1, w, f, v, z); }
function sdfFromAlpha(alpha: Float64Array, w: number, h: number, radius = 8, cutoff = 0.25) {
  const out = new Float64Array(w * h).fill(INF), inn = new Float64Array(w * h).fill(0);
  for (let i = 0; i < w * h; i++) { const a = alpha[i]; if (a === 0) continue; if (a === 1) { out[i] = 0; inn[i] = INF; } else { const d = 0.5 - a; out[i] = d > 0 ? d * d : 0; inn[i] = d < 0 ? d * d : 0; } }
  edt2d(out, w, h); edt2d(inn, w, h); const data = new Uint8ClampedArray(w * h); for (let i = 0; i < w * h; i++) { const d = Math.sqrt(out[i]) - Math.sqrt(inn[i]); data[i] = Math.round(255 - 255 * (d / radius + cutoff)); } return data;
}
const FS = 24, BUF = 3, TXT = "Ag";
export default define<{ a: Float64Array; s: Uint8ClampedArray; w: number; h: number }>({ domain: "rendering", seed: 1, params: { font_px: FS, buffer: BUF, radius: 8, cutoff: 0.25, text: TXT }, illustrative: false, animated: false, stillAt: 0.5,
  alt: "The letters Ag magnified many times, twice. On the left, made from the plain tiny bitmap, the letters are soft, blurry and smeared at the edges. On the right, made from a distance field image of the same tiny size, the letters are crisp and white with clean curves, wrapped in a sharp orange outline and a faint blue glow, all drawn from that one small texture.",
  setup() { const m = new OffscreenCanvas(8, 8).getContext("2d")!; m.font = FS + "px ui-sans-serif, system-ui, sans-serif"; const w = Math.ceil(m.measureText(TXT).width) + BUF * 2, h = Math.ceil(FS * 1.2) + BUF * 2;
    const c = new OffscreenCanvas(w, h), x = c.getContext("2d")!; x.font = FS + "px ui-sans-serif, system-ui, sans-serif"; x.fillStyle = "#000"; x.fillText(TXT, BUF, BUF + FS * 0.95); const id = x.getImageData(0, 0, w, h).data; const a = new Float64Array(w * h); for (let i = 0; i < w * h; i++) a[i] = id[i * 4 + 3] / 255;
    return { a, s: sdfFromAlpha(a, w, h), w, h }; },
  draw(g, s) { backdrop(g, "rendering"); const pw = 292, ph = 260, y0 = 58; const sc = Math.min(pw / s.w, ph / s.h) * 0.96; const band = 255 / 8 / (sc * g.pw / 640);
    const samp = (arr: ArrayLike<number>, x: number, y: number) => { x -= 0.5; y -= 0.5; const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0; const A = (xx: number, yy: number) => arr[Math.min(s.h - 1, Math.max(0, yy)) * s.w + Math.min(s.w - 1, Math.max(0, xx))]; return (A(x0, y0) * (1 - fx) + A(x0 + 1, y0) * fx) * (1 - fy) + (A(x0, y0 + 1) * (1 - fx) + A(x0 + 1, y0 + 1) * fx) * fy; };
    const toG = (u: number, v: number): [number, number] => [s.w / 2 + (u - 0.5) * pw / sc, s.h / 2 + (v - 0.5) * ph / sc];
    const ss = (e0: number, e1: number, x: number) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
    pixels(g, 20, y0, pw, ph, (u, v, o) => { const [gx, gy] = toG(u, v); const a = samp(s.a, gx, gy); o[0] = 0.05 + 0.87 * a; o[1] = 0.07 + 0.88 * a; o[2] = 0.1 + 0.86 * a; }, 1);
    pixels(g, 328, y0, pw, ph, (u, v, o) => { const [gx, gy] = toG(u, v); const d = samp(s.s, gx, gy); const glow = Math.pow(ss(0, 128, d), 2) * 0.45; const ol = ss(128 - band / 2, 128 + band / 2, d), fill = ss(191 - band / 2, 191 + band / 2, d);
      let r = 0.05 + 0.2 * glow, gg = 0.07 + 0.55 * glow, b = 0.1 + 0.8 * glow; r += (1 - r) * ol * 1.0; gg += (0.7 - gg) * ol; b += (0.33 - b) * ol; r += (0.92 - r) * fill; gg += (0.95 - gg) * fill; b += (0.97 - b) * fill; o[0] = r; o[1] = gg; o[2] = b; }, 1);
    vignette(g, 0.35); tag(g, "coverage bitmap " + s.w + " x " + s.h + ", magnified", 20, 36, { maxW: pw }); tag(g, "distance field, same size: fill, outline, glow", 328, 36, { maxW: pw }); tag(g, "both from one tiny 8-bit image of the glyphs", 320, 340, { align: "center", size: 10 }); } });
