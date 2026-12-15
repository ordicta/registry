import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// Area-weighted surface sampling after three.js MeshSurfaceSampler (examples/jsm/math/MeshSurfaceSampler.js, MIT): build a running total
// of triangle weights (area, times the summed vertex weight if one is set), pick a triangle by binary search on a random number times the
// total, then pick a point inside it from two random numbers u and v, folded back with u = 1 - u, v = 1 - v when u + v > 1.
type P = [number, number];
export function buildCdf(V: P[], F: number[][], wv?: number[]) { const cdf = new Float64Array(F.length); let tot = 0; F.forEach((f, i) => { const [a, b, c] = f.map((j) => V[j]); let w = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2; if (wv) w *= wv[f[0]] + wv[f[1]] + wv[f[2]]; tot += w; cdf[i] = tot; }); return cdf; }
export function pickFace(cdf: Float64Array, x: number) { let s = 0, e = cdf.length - 1; while (s <= e) { const m = Math.ceil((s + e) / 2); if (m === 0 || (cdf[m - 1] <= x && cdf[m] > x)) return m; if (x < cdf[m]) e = m - 1; else s = m + 1; } return -1; }
export function pointIn(a: P, b: P, c: P, u: number, v: number): P { if (u + v > 1) { u = 1 - u; v = 1 - v; } return [a[0] * u + b[0] * v + c[0] * (1 - u - v), a[1] * u + b[1] * v + c[1] * (1 - u - v)]; }
export function mesh(seed = 3) { const r = rng(seed); const V: P[] = []; const F: number[][] = []; const cols = 7, rows = 4; const xs = [0, 0.04, 0.09, 0.2, 0.42, 0.7, 1];
  for (let y = 0; y <= rows; y++) for (let x = 0; x < cols; x++) V.push([xs[x] + (x > 0 && x < cols - 1 ? (r() - 0.5) * 0.02 : 0), y / rows + (y > 0 && y < rows ? (r() - 0.5) * 0.06 : 0)]);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols - 1; x++) { const i = y * cols + x; F.push([i, i + 1, i + cols + 1], [i, i + cols + 1, i + cols]); } return { V, F }; }
export default (el: HTMLElement, animated: boolean) => {
  const N = 450, PER = 6; let mode = 0; const { V, F } = mesh(); const wv = V.map((p) => 0.05 + Math.max(0, 1 - Math.hypot(p[0] - 0.75, p[1] - 0.5) * 2.2) ** 2);
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "A flat mesh whose triangles are very different sizes: thin slivers on the left, wide ones on the right. Points are scattered over time. Area-weighted (the default): each triangle's chance is its share of the total area, so the points spread evenly. Uniform per triangle: every triangle gets the same chance, so the slivers on the left are crowded. Weighted: the area is also multiplied by a per-vertex weight that is high around one spot, like painting where grass should grow. The bar at the bottom is the running total of weights; the white tick is the random number for the newest point and the triangle it lands in is highlighted.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const ox = 12, oy = 24, PW = w - 24, PH = h - 72; const X = (p: P): P => [ox + p[0] * PW, oy + (1 - p[1]) * PH];
      const cdf = mode === 1 ? buildCdf(V, F).map((_, i) => i + 1) as unknown as Float64Array : buildCdf(V, F, mode === 2 ? wv : undefined); const tot = cdf[cdf.length - 1]; const R = rng(11 + mode);
      if (mode === 2) for (const f of F) { const [a, b, cc] = f.map((j) => X(V[j])); const wgt = (wv[f[0]] + wv[f[1]] + wv[f[2]]) / 3; ctx.fillStyle = "rgba(154,124,255," + (wgt * 0.35).toFixed(3) + ")"; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(cc[0], cc[1]); ctx.closePath(); ctx.fill(); }
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; for (const f of F) { const [a, b, cc] = f.map((j) => X(V[j])); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(cc[0], cc[1]); ctx.closePath(); ctx.stroke(); }
      const n = (k + 1) * PER; let lastF = 0, lastX = 0; ctx.fillStyle = c.a2; for (let i = 0; i < n; i++) { const x = R() * tot; const fi = pickFace(cdf, x); const f = F[fi]; const p = pointIn(V[f[0]], V[f[1]], V[f[2]], R(), R()); const q = X(p); ctx.fillRect(q[0] - 1, q[1] - 1, 2.2, 2.2); lastF = fi; lastX = x; }
      const f = F[lastF]; const [a, b, cc] = f.map((j) => X(V[j])); ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(cc[0], cc[1]); ctx.closePath(); ctx.stroke();
      const by = h - 36, bh = 12; let prev = 0; for (let i = 0; i < cdf.length; i++) { const x0 = ox + (prev / tot) * PW, x1 = ox + (cdf[i] / tot) * PW; ctx.fillStyle = i === lastF ? c.a1 : i % 2 ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.08)"; ctx.fillRect(x0, by, Math.max(0.5, x1 - x0), bh); prev = cdf[i]; }
      const tx = ox + (lastX / tot) * PW; ctx.fillStyle = c.ink; ctx.fillRect(tx - 1, by - 4, 2, bh + 8);
      text(ctx, ["area-weighted", "uniform per triangle (no area)", "area times painted weight"][mode] + ": " + n + " points", 8, 16, c.ink, 11); text(ctx, "running total of triangle weights; the tick is a random number times the total", 8, h - 8, c.mut, 10); },
    extra(bar, refresh) { const b = btn(bar, "Weights: area", () => { mode = (mode + 1) % 3; b.textContent = "Weights: " + ["area", "none", "painted"][mode]; refresh(); }); } };
  return run(el, d, animated);
};
