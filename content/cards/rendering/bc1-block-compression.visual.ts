import { define, backdrop, tag, vignette, pal, noise2, fbm } from "../../../packages/visuals/src/kit.ts";
// A procedural 128 x 72 texture (sky gradient, sun, fbm hills, a striped flag and small text-like marks) is cut into
// 4 x 4 blocks and compressed with the stb_dxt steps: covariance and four power iterations for the main colour axis,
// the two extreme pixels as 565 endpoints, nearest-of-four matching along the endpoint line, one least-squares
// refinement, larger endpoint first. Left: original. Right: decoded BC1. Below: a 4x zoom of the same strip from
// each, and the per-block error, brightest where a block mixes colours that do not lie on one line.
type RGB = [number, number, number];
interface S { src: RGB[]; dec: RGB[]; err: number[]; rmse: number }
const NW = 128, NH = 72;
const q = (x: number, m: number) => Math.max(0, Math.min(m, Math.round((x * m) / 255)));
const to565 = (c: number[]) => (q(c[0], 31) << 11) | (q(c[1], 63) << 5) | q(c[2], 31);
const from565 = (v: number): RGB => [(((v >> 11) & 31) * 33) >> 2, (((v >> 5) & 63) * 65) >> 4, ((v & 31) * 33) >> 2];
const palette = (c0: number, c1: number): RGB[] => { const a = from565(c0), b = from565(c1); return [a, b, a.map((x, i) => Math.floor((2 * x + b[i]) / 3)) as RGB, a.map((x, i) => Math.floor((x + 2 * b[i]) / 3)) as RGB]; };
const match = (px: RGB[], P: RGB[]) => { const d = [0, 1, 2].map((i) => P[0][i] - P[1][i]); const f = (c: RGB) => c[0] * d[0] + c[1] * d[1] + c[2] * d[2]; const s = P.map(f); return px.map((p) => { const x = f(p) * 2; return x < s[3] + s[2] ? (x < s[1] + s[3] ? 1 : 3) : x < s[2] + s[0] ? 2 : 0; }); };
function encode(px: RGB[]): RGB[] {
  if (px.every((p) => p.every((v, i) => v === px[0][i]))) { const P = palette(to565(px[0]), to565(px[0])); return px.map(() => P[0]); }
  const mu = [0, 1, 2].map((i) => px.reduce((s, p) => s + p[i], 0) / 16); const cv = [0, 0, 0, 0, 0, 0];
  for (const p of px) { const r = p[0] - mu[0], g = p[1] - mu[1], b = p[2] - mu[2]; cv[0] += r * r; cv[1] += r * g; cv[2] += r * b; cv[3] += g * g; cv[4] += g * b; cv[5] += b * b; }
  let v = [0, 1, 2].map((i) => Math.max(...px.map((p) => p[i])) - Math.min(...px.map((p) => p[i])));
  for (let it = 0; it < 4; it++) v = [v[0] * cv[0] + v[1] * cv[1] + v[2] * cv[2], v[0] * cv[1] + v[1] * cv[3] + v[2] * cv[4], v[0] * cv[2] + v[1] * cv[4] + v[2] * cv[5]];
  if (Math.max(...v.map(Math.abs)) < 4) v = [299, 587, 114];
  const dots = px.map((p) => p[0] * v[0] + p[1] * v[1] + p[2] * v[2]); let mn = 0, mx = 0; dots.forEach((d, i) => { if (d < dots[mn]) mn = i; if (d > dots[mx]) mx = i; });
  let c0 = to565(px[mx]), c1 = to565(px[mn]); let idx = c0 !== c1 ? match(px, palette(c0, c1)) : px.map(() => 0);
  const w0 = [1, 0, 2 / 3, 1 / 3]; let aa = 0, ab = 0, bb = 0; const ax = [0, 0, 0], bx = [0, 0, 0];
  px.forEach((p, i) => { const a = w0[idx[i]], b = 1 - a; aa += a * a; ab += a * b; bb += b * b; for (let k = 0; k < 3; k++) { ax[k] += a * p[k]; bx[k] += b * p[k]; } });
  const det = aa * bb - ab * ab; if (Math.abs(det) > 1e-6) { const n0 = to565([0, 1, 2].map((k) => (ax[k] * bb - bx[k] * ab) / det)), n1 = to565([0, 1, 2].map((k) => (bx[k] * aa - ax[k] * ab) / det)); if (n0 !== n1) { c0 = n0; c1 = n1; idx = match(px, palette(c0, c1)); } }
  if (c0 < c1) { [c0, c1] = [c1, c0]; idx = idx.map((k) => k ^ 1); }
  const P = palette(c0, c1); return idx.map((k) => P[k]);
}
export default define<S>({ domain: "rendering", seed: 21, params: { width: NW, height: NH, block: 4, refinements: 1 }, illustrative: true, animated: false,
  alt: "Two copies of a small landscape texture side by side: a blue sky fading to pale at the horizon, a yellow sun, green and brown rolling hills, a red and green striped flag and a row of small dark marks. The left copy is the original; the right copy has been compressed to BC1 at 4 bits per pixel and decoded, and looks almost the same at this size. Below, a 4x zoom of the flag and marks from each copy shows the BC1 blocks: smooth areas survive, while blocks that mix red, green and sky take on muddy in-between colours. A strip at the bottom maps the error per 4 x 4 block, bright around the flag and the marks and dark in the sky.",
  setup: (rand) => { const n = fbm(noise2(Math.floor(rand() * 1000)), 4); const src: RGB[] = [];
    for (let y = 0; y < NH; y++) for (let x = 0; x < NW; x++) { const u = x / NW, v = y / NH; let c: number[] = [60 + 140 * v, 110 + 110 * v, 210 + 35 * v];
      if (Math.hypot(u - 0.78, (v - 0.26) * 0.56) < 0.07) c = [255, 222, 110]; const hv = 0.6 + 0.12 * n(u * 3, 1.3);
      if (v > hv) { const t = n(u * 9, v * 9) * 0.5 + 0.5; c = [70 + 90 * t, 120 + 50 * t, 50 + 30 * t]; }
      if (x >= 18 && x < 46 && y >= 20 && y < 38) c = ((y - 20) >> 1) % 3 === 0 ? [230, 50, 50] : ((y - 20) >> 1) % 3 === 1 ? [245, 245, 240] : [40, 170, 80];
      if (y >= 44 && y < 48 && x >= 60 && x < 110 && (x % 5) < 2) c = [20, 20, 30];
      src.push(c.map((t) => Math.round(Math.max(0, Math.min(255, t)))) as RGB); }
    const dec: RGB[] = new Array(NW * NH); const err: number[] = []; let tot = 0;
    for (let by = 0; by < NH / 4; by++) for (let bx = 0; bx < NW / 4; bx++) { const px: RGB[] = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) px.push(src[(by * 4 + j) * NW + bx * 4 + i]); const o = encode(px); let e = 0; o.forEach((c, k) => { const i = (by * 4 + (k >> 2)) * NW + bx * 4 + (k & 3); dec[i] = c; for (let ch = 0; ch < 3; ch++) e += (c[ch] - px[k][ch]) ** 2; }); tot += e; err.push(Math.sqrt(e / 48)); }
    return { src, dec, err, rmse: Math.sqrt(tot / (NW * NH * 3)) }; },
  draw(g, s) { backdrop(g, "rendering", false); const { ctx } = g; const p = pal("rendering");
    const put = (img: RGB[], x0: number, y0: number, sc: number, sx = 0, sy = 0, sw = NW, sh = NH) => { for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { const c = img[(sy + y) * NW + sx + x]; ctx.fillStyle = "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")"; ctx.fillRect(x0 + x * sc, y0 + y * sc, sc + 0.3, sc + 0.3); } };
    put(s.src, 24, 44, 2.2); put(s.dec, 334, 44, 2.2);
    put(s.src, 24, 212, 4, 14, 18, 18, 18); put(s.dec, 110, 212, 4, 14, 18, 18, 18); put(s.src, 334, 212, 4, 56, 40, 18, 12); put(s.dec, 420, 212, 4, 56, 40, 18, 12);
    const bw = NW / 4; const mx = Math.max(...s.err); s.err.forEach((e, i) => { const x = i % bw, y = Math.floor(i / bw); const t = Math.min(1, e / mx); ctx.fillStyle = "rgba(" + Math.round(255 * t) + "," + Math.round(180 * t) + "," + Math.round(60 + 60 * t) + ",0.95)"; ctx.fillRect(514 + x * 3.4, 212 + y * 3.4, 3.2, 3.2); });
    vignette(g, 0.2); tag(g, "BC1 at 4 bits per pixel: original (left) and compressed, decoded (right)", 16, 26, { maxW: 600, color: p.glow });
    tag(g, "4x zoom: flag and marks, original then BC1", 24, 204, { size: 10, maxW: 300 }); tag(g, "error per block", 514, 204, { size: 10, maxW: 110 });
    tag(g, "RMS error " + s.rmse.toFixed(1) + " of 255; blocks with three or more distinct colours suffer most", 320, 344, { align: "center", size: 10, maxW: 600 }); } });
