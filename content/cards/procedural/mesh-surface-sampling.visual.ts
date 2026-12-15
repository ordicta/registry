import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Area-weighted surface sampling after three.js MeshSurfaceSampler (examples/jsm/math/MeshSurfaceSampler.js, MIT) on a flat mesh with
// slivers on the left and wide triangles on the right. Left: triangle chosen in proportion to area. Right: every triangle equally likely.
type P = [number, number];
function mesh(r: () => number) { const V: P[] = []; const F: number[][] = []; const cols = 7, rows = 4; const xs = [0, 0.04, 0.09, 0.2, 0.42, 0.7, 1];
  for (let y = 0; y <= rows; y++) for (let x = 0; x < cols; x++) V.push([xs[x] + (x > 0 && x < cols - 1 ? (r() - 0.5) * 0.02 : 0), y / rows + (y > 0 && y < rows ? (r() - 0.5) * 0.06 : 0)]);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols - 1; x++) { const i = y * cols + x; F.push([i, i + 1, i + cols + 1], [i, i + cols + 1, i + cols]); } return { V, F }; }
function pick(cdf: number[], x: number) { let s = 0, e = cdf.length - 1; while (s <= e) { const m = Math.ceil((s + e) / 2); if (m === 0 || (cdf[m - 1] <= x && cdf[m] > x)) return m; if (x < cdf[m]) e = m - 1; else s = m + 1; } return -1; }
type St = { V: P[]; F: number[][]; pts: P[][] };
export default define<St>({ domain: "procedural", seed: 3, params: { triangles: 48, points: 1800 }, illustrative: true, animated: false,
  alt: "Two copies of the same flat triangle mesh side by side, with very thin triangles packed on the left of each and wide ones on the right, and 1800 orange dots scattered on each. Left, labelled area-weighted: the dots are spread evenly across the whole mesh. Right, labelled same chance per triangle: the thin triangles on the left are crowded with dots and the wide ones on the right are sparse.",
  setup: (r) => { const { V, F } = mesh(r); const areas = F.map((f) => { const [a, b, c] = f.map((j) => V[j]); return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2; });
    const pts: P[][] = [areas, areas.map(() => 1)].map((wt) => { const cdf: number[] = []; let t = 0; for (const x of wt) { t += x; cdf.push(t); } const out: P[] = []; for (let i = 0; i < 1800; i++) { const f = F[pick(cdf, r() * t)]; let u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const [a, b, c] = f.map((j) => V[j]); out.push([a[0] * u + b[0] * v + c[0] * (1 - u - v), a[1] * u + b[1] * v + c[1] * (1 - u - v)]); } return out; });
    return { V, F, pts }; },
  draw(g, s) { backdrop(g, "procedural", false); const p = pal("procedural"); const { ctx } = g;
    s.pts.forEach((pts, k) => { const ox = 24 + k * 304, oy = 60, PW = 288, PH = 240; const X = (q: P): P => [ox + q[0] * PW, oy + (1 - q[1]) * PH];
      ctx.strokeStyle = "rgba(255,255,255,0.22)"; ctx.lineWidth = 1; for (const f of s.F) { const [a, b, c] = f.map((j) => X(s.V[j])); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.closePath(); ctx.stroke(); }
      ctx.fillStyle = "#ffb454"; for (const q of pts) { const z = X(q); ctx.fillRect(z[0] - 1, z[1] - 1, 2, 2); }
      tag(g, k ? "same chance per triangle: slivers crowded" : "area-weighted: even spread", ox + PW / 2, oy + PH + 20, { align: "center", size: 10, color: k ? undefined : p.glow }); });
    vignette(g, 0.1); tag(g, "Random points on a mesh surface", 16, 30, { maxW: 610, color: p.glow }); } });
