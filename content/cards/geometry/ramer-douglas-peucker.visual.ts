import { define, backdrop, tag, vignette, pal, rng } from "../../../packages/visuals/src/kit.ts";
// Ramer-Douglas-Peucker with simplify-js's recursive step (simplify.js, BSD-2-Clause). One seeded coastline-like line of 240
// points is drawn three times, simplified at tolerances 0.5, 2 and 6 units, with the kept points marked and the counts shown.
type P = [number, number];
type S = Record<string, never>;
function sqSeg(p: P, a: P, b: P) { let x = a[0], y = a[1], dx = b[0] - x, dy = b[1] - y; if (dx || dy) { const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy); if (t > 1) { x = b[0]; y = b[1]; } else if (t > 0) { x += dx * t; y += dy * t; } } dx = p[0] - x; dy = p[1] - y; return dx * dx + dy * dy; }
function rdp(P: P[], tol: number): P[] { const s = tol * tol, out: P[] = [P[0]]; const st = (f: number, l: number) => { let m = s, ix = -1; for (let i = f + 1; i < l; i++) { const d = sqSeg(P[i], P[f], P[l]); if (d > m) { ix = i; m = d; } } if (ix >= 0) { if (ix - f > 1) st(f, ix); out.push(P[ix]); if (l - ix > 1) st(ix, l); } }; st(0, P.length - 1); out.push(P[P.length - 1]); return out; }
export default define<S>({ domain: "geometry", seed: 3, params: { points: 240, tolerances: "0.5, 2, 6" }, illustrative: false, animated: false,
  alt: "Three rows show the same wiggly line, like a stretch of coastline, in faint grey. Over each, a bright pink line simplified with Ramer-Douglas-Peucker at a larger tolerance than the row above: the top keeps most of the small wiggles, the middle keeps the main bumps, and the bottom is a handful of straight segments that still follow the overall shape. Small dots mark the kept points and labels give the tolerance and how many of the 240 points remain.",
  setup: () => ({}),
  draw(g) { backdrop(g, "geometry", true); const p = pal("geometry"); const { ctx } = g; const r = rng(3); const L: P[] = []; let y = 0; for (let i = 0; i < 240; i++) { y += (r() - 0.5) * 3.2 + Math.sin(i / 19) * 0.9; L.push([i, y + Math.sin(i / 6) * 2]); }
    let mn = 1e9, mx = -1e9; for (const q of L) { mn = Math.min(mn, q[1]); mx = Math.max(mx, q[1]); }
    [0.5, 2, 6].forEach((tol, row) => { const oy = 48 + row * 100, X = (q: P) => 40 + q[0] * 2.35, Y = (q: P) => oy + 70 - ((q[1] - mn) / (mx - mn)) * 70; const S2 = rdp(L, tol);
      ctx.strokeStyle = "rgba(234,241,248,0.28)"; ctx.lineWidth = 1; ctx.beginPath(); L.forEach((q, i) => (i ? ctx.lineTo(X(q), Y(q)) : ctx.moveTo(X(q), Y(q)))); ctx.stroke();
      ctx.strokeStyle = p.glow; ctx.lineWidth = 2; ctx.beginPath(); S2.forEach((q, i) => (i ? ctx.lineTo(X(q), Y(q)) : ctx.moveTo(X(q), Y(q)))); ctx.stroke(); ctx.fillStyle = p.a; for (const q of S2) { ctx.beginPath(); ctx.arc(X(q), Y(q), 2.2, 0, Math.PI * 2); ctx.fill(); }
      tag(g, "tolerance " + tol + ": " + S2.length + " of 240 points", 620, oy + 86, { align: "right", size: 11 }); });
    vignette(g, 0.2); tag(g, "Ramer-Douglas-Peucker: one line, three tolerances", 16, 18, { maxW: 440, color: p.glow }); } });
