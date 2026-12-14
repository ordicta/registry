import { run, C, text, btn, type Demo } from "./kit.ts";
// BC1 encoder following stb_dxt.h (MIT or public domain): mean and covariance of the 16 colours, four power
// iterations for the main axis (luma weights if the spread is tiny), the two most extreme pixels as 565 endpoints,
// nearest-of-four matching along the endpoint line, one least-squares refinement, larger endpoint written first.
// Simplification: constant blocks quantise the colour directly instead of using stb's single-colour tables.
type RGB = [number, number, number];
const q5 = (x: number) => Math.max(0, Math.min(31, Math.round((x * 31) / 255))), q6 = (x: number) => Math.max(0, Math.min(63, Math.round((x * 63) / 255)));
const to565 = (c: RGB) => (q5(c[0]) << 11) | (q6(c[1]) << 5) | q5(c[2]);
export const from565 = (v: number): RGB => [(((v >> 11) & 31) * 33) >> 2, (((v >> 5) & 63) * 65) >> 4, ((v & 31) * 33) >> 2];
export function palette(c0: number, c1: number): RGB[] { const a = from565(c0), b = from565(c1); return [a, b, a.map((x, i) => Math.floor((2 * x + b[i]) / 3)) as RGB, a.map((x, i) => Math.floor((x + 2 * b[i]) / 3)) as RGB]; }
function match(px: RGB[], pal: RGB[]) { const dir = pal[0].map((x, i) => x - pal[1][i]); const dt = (c: RGB) => c[0] * dir[0] + c[1] * dir[1] + c[2] * dir[2]; const s = pal.map(dt); const c0p = s[1] + s[3], half = s[3] + s[2], c3p = s[2] + s[0];
  return px.map((p) => { const d = dt(p) * 2; return d < half ? (d < c0p ? 1 : 3) : d < c3p ? 2 : 0; }); }
export function encode(px: RGB[]): { c0: number; c1: number; idx: number[] } {
  if (px.every((p) => p[0] === px[0][0] && p[1] === px[0][1] && p[2] === px[0][2])) { const v = to565(px[0]); return { c0: v, c1: v, idx: new Array(16).fill(0) }; }
  const mu = [0, 1, 2].map((ch) => px.reduce((s, p) => s + p[ch], 0) / 16); const cov = [0, 0, 0, 0, 0, 0];
  for (const p of px) { const r = p[0] - mu[0], g = p[1] - mu[1], b = p[2] - mu[2]; cov[0] += r * r; cov[1] += r * g; cov[2] += r * b; cov[3] += g * g; cov[4] += g * b; cov[5] += b * b; }
  let v = [0, 1, 2].map((ch) => Math.max(...px.map((p) => p[ch])) - Math.min(...px.map((p) => p[ch])));
  for (let it = 0; it < 4; it++) v = [v[0] * cov[0] + v[1] * cov[1] + v[2] * cov[2], v[0] * cov[1] + v[1] * cov[3] + v[2] * cov[4], v[0] * cov[2] + v[1] * cov[4] + v[2] * cov[5]];
  if (Math.max(...v.map(Math.abs)) < 4) v = [299, 587, 114];
  let mn = 0, mx = 0; const dots = px.map((p) => p[0] * v[0] + p[1] * v[1] + p[2] * v[2]); dots.forEach((d, i) => { if (d < dots[mn]) mn = i; if (d > dots[mx]) mx = i; });
  let c0 = to565(px[mx]), c1 = to565(px[mn]); let idx = c0 !== c1 ? match(px, palette(c0, c1)) : new Array(16).fill(0);
  // refine once: least squares for the endpoints given the codes (weights 1, 0, 2/3, 1/3 on colour 0)
  const w0 = [1, 0, 2 / 3, 1 / 3]; let aa = 0, ab = 0, bb = 0; const ax = [0, 0, 0], bx = [0, 0, 0];
  px.forEach((p, i) => { const a = w0[idx[i]], b = 1 - a; aa += a * a; ab += a * b; bb += b * b; for (let ch = 0; ch < 3; ch++) { ax[ch] += a * p[ch]; bx[ch] += b * p[ch]; } });
  const det = aa * bb - ab * ab; if (Math.abs(det) > 1e-6) { const e0 = [0, 1, 2].map((ch) => (ax[ch] * bb - bx[ch] * ab) / det) as RGB, e1 = [0, 1, 2].map((ch) => (bx[ch] * aa - ax[ch] * ab) / det) as RGB; const n0 = to565(e0), n1 = to565(e1); if (n0 !== n1) { c0 = n0; c1 = n1; idx = match(px, palette(c0, c1)); } }
  if (c0 < c1) { [c0, c1] = [c1, c0]; idx = idx.map((k) => k ^ 1); }
  return { c0, c1, idx };
}
export default (el: HTMLElement, animated: boolean) => {
  const N = 32, B = N / 4, F = B * B * 6; const img: RGB[] = []; const out: RGB[] = []; const blocks: { c0: number; c1: number; idx: number[] }[] = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N; const sky: RGB = [40 + 120 * v, 90 + 110 * v, 200 + 40 * v]; const sun = Math.hypot(u - 0.72, v - 0.3) < 0.13; const hill = v > 0.62 + 0.08 * Math.sin(u * 9); const flag = x >= 4 && x < 12 && y >= 14 && y < 20;
    img.push((flag ? ((y - 14) >> 1) % 2 ? [230, 40, 40] : [40, 200, 70] : sun ? [255, 214, 80] : hill ? [50 + 30 * Math.sin(x * 1.7 + y), 120 + 20 * v, 40] : sky).map((c) => Math.round(Math.max(0, Math.min(255, c)))) as RGB); }
  for (let by = 0; by < B; by++) for (let bx = 0; bx < B; bx++) { const px: RGB[] = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) px.push(img[(by * 4 + j) * N + bx * 4 + i]); const e = encode(px); blocks.push(e); const pal = palette(e.c0, e.c1); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) out[(by * 4 + j) * N + bx * 4 + i] = pal[e.idx[j * 4 + i]]; }
  let err = 0; img.forEach((p, i) => { for (let ch = 0; ch < 3; ch++) err += (p[ch] - out[i][ch]) ** 2; }); const rmse = Math.sqrt(err / (N * N * 3));
  let pick = -1; let L = { x0: 0, y0: 0, s: 1 };
  const css = (c: RGB) => "rgb(" + c.join(",") + ")";
  const d: Demo = { frames: F, fps: 10, aspect: 1.12, caption: "A 32 x 32 image (left) and the same image after BC1 compression (right): 8 bytes per 4 x 4 block. The highlighted block is shown below with its two endpoint colours and four-colour palette. Tap a block to inspect it", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = Math.floor(Math.min((w - 30) / 2, h * 0.5) / N), side = s * N, x0 = 10, x1 = w - 10 - side, y0 = 26; L = { x0: x1, y0, s };
      for (let i = 0; i < N * N; i++) { const x = i % N, y = (i / N) | 0; ctx.fillStyle = css(img[i]); ctx.fillRect(x0 + x * s, y0 + y * s, s, s); ctx.fillStyle = css(out[i]); ctx.fillRect(x1 + x * s, y0 + y * s, s, s); }
      text(ctx, "original (24-bit, 3072 bytes)", x0, 18, c.mut, 10); text(ctx, "BC1 (512 bytes)", x1, 18, c.mut, 10);
      const bi = pick >= 0 ? pick : Math.floor(k / 6) % (B * B); const bx = bi % B, by = (bi / B) | 0; ctx.strokeStyle = c.a2; ctx.lineWidth = 2; for (const xx of [x0, x1]) ctx.strokeRect(xx + bx * 4 * s, y0 + by * 4 * s, 4 * s, 4 * s);
      const e = blocks[bi], pal = palette(e.c0, e.c1); const yb = y0 + side + 22, cs = Math.min(22, (w - 40) / 9);
      text(ctx, "block " + (bx + 1) + "," + (by + 1) + ": c0 " + e.c0.toString(16).padStart(4, "0") + "  c1 " + e.c1.toString(16).padStart(4, "0") + (e.c0 > e.c1 ? "  (4-colour mode)" : "  (equal: codes 0)"), 10, yb - 6, c.ink, 11);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const p = img[(by * 4 + j) * N + bx * 4 + i]; ctx.fillStyle = css(p); ctx.fillRect(10 + i * cs, yb + j * cs, cs - 1, cs - 1); const q = pal[e.idx[j * 4 + i]]; ctx.fillStyle = css(q); ctx.fillRect(10 + (i + 5) * cs, yb + j * cs, cs - 1, cs - 1); text(ctx, String(e.idx[j * 4 + i]), 10 + (i + 5) * cs + cs / 2 - 1, yb + j * cs + cs * 0.65, "#000", 9, "center"); }
      const py = yb + 4 * cs + 16; text(ctx, "palette: c0, c1, 2/3 c0 + 1/3 c1, 1/3 c0 + 2/3 c1", 10, py, c.mut, 10);
      pal.forEach((p, i) => { ctx.fillStyle = css(p); ctx.fillRect(10 + i * (cs + 18), py + 6, cs + 12, 16); text(ctx, String(i), 10 + i * (cs + 18) + (cs + 12) / 2, py + 34, c.ink, 10, "center"); });
      text(ctx, "whole image RMS error " + rmse.toFixed(1) + " levels of 255", 10, h - 8, c.mut, 10);
    }, pointer(x, y, kind) { if (kind !== "down") return false; const i = Math.floor((x - L.x0) / (L.s * 4)), j = Math.floor((y - L.y0) / (L.s * 4)); if (i < 0 || j < 0 || i >= B || j >= B) return false; pick = j * B + i; return true; },
    extra(bar, refresh) { btn(bar, "Follow the sweep", () => { pick = -1; refresh(); }); } };
  return run(el, d, animated);
};
