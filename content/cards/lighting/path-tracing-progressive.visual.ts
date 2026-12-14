import { define, backdrop, vignette, tag, pixels, rng, INK, MUTED, type RGB } from "../../../packages/visuals/src/kit.ts";
// Small CPU path tracer: a Cornell-style box with a glowing ceiling light, a diffuse sphere and a shiny sphere.
// Cosine-weighted diffuse bounces with Russian roulette; the picture is the running mean, so noise falls as the
// sample count grows. Three panels show 1, 8 and 64 samples per pixel.
type V = [number, number, number];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V, s: number): V => [a[0] * s, a[1] * s, a[2] * s], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: V): V => mul(a, 1 / (Math.hypot(...a) || 1)), cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const S1 = { c: [-0.45, -0.62, 0.1] as V, r: 0.38 }, S2 = { c: [0.48, -0.66, -0.25] as V, r: 0.34 };
type Hit = { t: number; n: V; col: V; emit: V; mirror: boolean };
function scene(o: V, d: V): Hit | null {
  let best: Hit | null = null;
  const plane = (t: number, n: V, p: V, col: V, emit: V = [0, 0, 0]) => { if (t > 1e-3 && (!best || t < best.t)) best = { t, n, col, emit, mirror: false }; };
  if (d[1] < 0) { const p = add(o, mul(d, (-1 - o[1]) / d[1])); if (Math.abs(p[0]) <= 1 && p[2] >= -1 && p[2] <= 1) plane((-1 - o[1]) / d[1], [0, 1, 0], p, [0.75, 0.75, 0.75]); }
  if (d[1] > 0) { const p = add(o, mul(d, (1 - o[1]) / d[1])); if (Math.abs(p[0]) <= 1 && p[2] >= -1 && p[2] <= 1) { const lit = Math.abs(p[0]) < 0.32 && p[2] > -0.3 && p[2] < 0.35; plane((1 - o[1]) / d[1], [0, -1, 0], p, [0.8, 0.8, 0.8], lit ? [60, 56, 48] : [0, 0, 0]); } }
  if (d[2] > 0) { const p = add(o, mul(d, (1 - o[2]) / d[2])); if (Math.abs(p[0]) <= 1 && Math.abs(p[1]) <= 1) plane((1 - o[2]) / d[2], [0, 0, -1], p, [0.72, 0.72, 0.72]); }
  if (d[0] < 0) { const p = add(o, mul(d, (-1 - o[0]) / d[0])); if (Math.abs(p[1]) <= 1 && p[2] >= -1 && p[2] <= 1) plane((-1 - o[0]) / d[0], [1, 0, 0], p, [0.65, 0.12, 0.1]); }
  if (d[0] > 0) { const p = add(o, mul(d, (1 - o[0]) / d[0])); if (Math.abs(p[1]) <= 1 && p[2] >= -1 && p[2] <= 1) plane((1 - o[0]) / d[0], [-1, 0, 0], p, [0.15, 0.5, 0.15]); }
  for (const [s, mirror, col] of [[S1, false, [0.8, 0.8, 0.8]], [S2, true, [0.95, 0.9, 0.8]]] as [typeof S1, boolean, V][]) { const oc = sub(o, s.c), b = dot(oc, d), c = dot(oc, oc) - s.r * s.r, h = b * b - c; if (h >= 0) { const t = -b - Math.sqrt(h); if (t > 1e-3 && (!best || t < best.t)) { const n = norm(sub(add(o, mul(d, t)), s.c)); best = { t, n, col, emit: [0, 0, 0], mirror }; } } }
  return best;
}
function cosine(n: V, R: () => number): V { const r = Math.sqrt(R()), ph = 2 * Math.PI * R(); const a = Math.abs(n[0]) > 0.1 ? [0, 1, 0] as V : [1, 0, 0] as V; const u = norm(cross(a, n)), v = cross(n, u); return norm(add(add(mul(u, r * Math.cos(ph)), mul(v, r * Math.sin(ph))), mul(n, Math.sqrt(1 - r * r)))); }
function trace(o: V, d: V, R: () => number): V {
  let L: V = [0, 0, 0], th: V = [1, 1, 1], spec = true;
  for (let b = 0; b < 6; b++) { const h = scene(o, d); if (!h) break; const p = add(o, mul(d, h.t));
    if (spec && dot(h.emit, h.emit) > 0) L = add(L, [th[0] * h.emit[0], th[1] * h.emit[1], th[2] * h.emit[2]]);
    if (h.mirror) { d = sub(d, mul(h.n, 2 * dot(d, h.n))); o = add(p, mul(d, 1e-3)); th = [th[0] * h.col[0], th[1] * h.col[1], th[2] * h.col[2]]; spec = true; continue; }
    spec = false; th = [th[0] * h.col[0], th[1] * h.col[1], th[2] * h.col[2]];
    { const lx = (R() * 2 - 1) * 0.32, lz = -0.3 + R() * 0.65; const lp: V = [lx, 0.999, lz]; const wi = sub(lp, p); const d2 = dot(wi, wi); const wl = mul(wi, 1 / Math.sqrt(d2)); const cosS = dot(h.n, wl), cosL = wl[1];
      if (cosS > 0 && cosL > 0) { const sh = scene(add(p, mul(h.n, 1e-3)), wl); if (!sh || sh.t > Math.sqrt(d2) - 2e-3) { const g = cosS * cosL / d2 * (0.64 * 0.65) / Math.PI / Math.PI; const e: V = [140, 130, 110]; L = add(L, [th[0] * e[0] * g, th[1] * e[1] * g, th[2] * e[2] * g]); } } }
    if (b >= 2) { const q = Math.min(0.95, Math.max(th[0], th[1], th[2])); if (R() > q) break; th = mul(th, 1 / q); }
    d = cosine(h.n, R); o = add(p, mul(h.n, 1e-3)); }
  return L;
}
function render(spp: number, w: number, h: number) {
  const R = rng(99 + spp); const img = new Float32Array(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let acc: V = [0, 0, 0]; for (let s = 0; s < spp; s++) { const u = ((x + R()) / w) * 2 - 1, v = 1 - ((y + R()) / h) * 2; const d = norm([u * 0.75 * (w / h) * 0.78, v * 0.75 * 0.78, 1]); const l = trace([0, 0, -2.4], d, R); acc = add(acc, [Math.min(l[0], 60), Math.min(l[1], 60), Math.min(l[2], 60)]); } for (let k = 0; k < 3; k++) img[(y * w + x) * 3 + k] = acc[k] / spp; }
  return { img, w, h };
}
export default define<{ imgs: ReturnType<typeof render>[] }>({ domain: "lighting", seed: 99, params: { spp: [1, 8, 64], bounces: 6, rouletteFrom: 2 }, illustrative: false, animated: false,
  alt: "Three renders of the same small room, lit by a glowing panel on the ceiling, with a matte sphere on the left and a mirror sphere on the right. The left panel uses one sample per pixel and is very noisy, the middle uses eight samples and is grainy, and the right uses sixty-four samples and is much smoother, showing how averaging more paths removes noise.",
  setup: () => ({ imgs: [render(1, 96, 84), render(8, 96, 84), render(64, 96, 84)] }),
  draw(g, s) { backdrop(g, "lighting", false); const pw = 196, ph = 172, y0 = 70; const names = ["1 sample per pixel", "8 samples", "64 samples"];
    s.imgs.forEach((im, i) => { const x0 = 14 + i * (pw + 10); pixels(g, x0, y0, pw, ph, (u, v, out: RGB) => { const x = Math.min(im.w - 1, Math.floor(u * im.w)), y = Math.min(im.h - 1, Math.floor(v * im.h)); for (let k = 0; k < 3; k++) { const lin = Math.min(1, im.img[(y * im.w + x) * 3 + k] * 0.55); out[k] = Math.pow(lin, 1 / 2.2); } });
      tag(g, names[i], x0 + pw / 2, y0 + ph + 18, { align: "center", size: 10 }); });
    vignette(g, 0.25); tag(g, "Progressive path tracing: average more samples, noise falls", 16, 24, { maxW: 460, color: INK }); tag(g, "diffuse bounces, mirror reflection, Russian roulette after bounce 2", 16, H - 14, { size: 9, color: MUTED }); } });
import { H } from "../../../packages/visuals/src/kit.ts";
