import { define, backdrop, tag, vignette, pal, glowLine, dot, W } from "../../../packages/visuals/src/kit.ts";
// EPA in 2D, following the loop of Jolt's EPAPenetrationDepth with edges in place of triangles: support(d) = A's
// furthest point along d minus B's furthest point along -d; start from a triangle of support points around the origin,
// repeatedly take the edge nearest the origin, add the support point along its outward normal, and stop when the new
// point gains less than a relative tolerance over that edge's distance. Contact points come from the nearest edge's
// barycentric weight applied to the stored points of A and B. Left: the shapes and the push-out. Right: A - B with every
// intermediate polytope.
type P = [number, number];
const sup = (poly: P[], d: P) => { let b = poly[0], bd = -1e9; for (const p of poly) { const v = p[0] * d[0] + p[1] * d[1]; if (v > bd) { bd = v; b = p; } } return b; };
export function epa2(A: P[], B: P[], tol = 1e-4, maxIt = 32) {
  const S = (d: P) => { const p = sup(A, d), q = sup(B, [-d[0], -d[1]]); return { w: [p[0] - q[0], p[1] - q[1]] as P, p, q }; };
  const pts = [S([0, 1]), S([-0.87, -0.5]), S([0.87, -0.5])]; const hist: P[][] = [pts.map((x) => x.w)];
  let best = { i: 0, d: 0, n: [0, 0] as P, t: 0 };
  for (let it = 0; it < maxIt; it++) {
    best = { i: 0, d: 1e9, n: [0, 0], t: 0 };
    for (let i = 0; i < pts.length; i++) { const a = pts[i].w, b = pts[(i + 1) % pts.length].w; const e: P = [b[0] - a[0], b[1] - a[1]]; let n: P = [e[1], -e[0]]; const L = Math.hypot(n[0], n[1]); n = [n[0] / L, n[1] / L]; let d = n[0] * a[0] + n[1] * a[1]; if (d < 0) { n = [-n[0], -n[1]]; d = -d; }
      if (d < best.d) { const t = Math.max(0, Math.min(1, -(a[0] * e[0] + a[1] * e[1]) / (e[0] * e[0] + e[1] * e[1]))); best = { i, d, n, t }; } }
    const s = S(best.n); const dist = s.w[0] * best.n[0] + s.w[1] * best.n[1];
    if (dist * dist - best.d * best.d < best.d * best.d * tol) break;
    pts.splice(best.i + 1, 0, s); hist.push(pts.map((x) => x.w));
  }
  const a = pts[best.i], b = pts[(best.i + 1) % pts.length]; const pA: P = [a.p[0] + (b.p[0] - a.p[0]) * best.t, a.p[1] + (b.p[1] - a.p[1]) * best.t], pB: P = [a.q[0] + (b.q[0] - a.q[0]) * best.t, a.q[1] + (b.q[1] - a.q[1]) * best.t];
  return { depth: best.d, n: best.n, pA, pB, hist };
}
const rot = (pts: P[], a: number, c: P): P[] => pts.map(([x, y]) => [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]);
export default define<{ A: P[]; B: P[]; r: ReturnType<typeof epa2> }>({ domain: "physics", seed: 4, params: { tolerance: 1e-4, maxIterations: 32, dims: 2 }, illustrative: true, animated: false,
  alt: "Left, two overlapping convex shapes, a hexagon and a rotated box, with the box's outline also drawn where it ends up after being pushed out along the penetration vector, just touching the hexagon; small dots mark the contact points on each shape. Right, the Minkowski difference of the two shapes with the origin inside it, and the sequence of polygons the expanding polytope algorithm built, from a small starting triangle growing outward step by step until its edge nearest the origin lies on the boundary; an arrow from the origin to that edge shows the penetration depth.",
  setup: () => { const A = rot(Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 3) * 1.1, Math.sin(i * Math.PI / 3) * 1.1] as P), 0.2, [0, 0]); const B = rot([[-0.9, -0.5], [0.9, -0.5], [0.9, 0.5], [-0.9, 0.5]], 0.5, [1.25, 0.55]); return { A, B, r: epa2(A, B) }; },
  draw(g, s) { backdrop(g, "physics"); const p = pal("physics"); const { ctx } = g;
    const L = (q: P): [number, number] => [160 + q[0] * 70, 195 - q[1] * 70]; const R = (q: P): [number, number] => [470 + q[0] * 52, 195 - q[1] * 52];
    const shape = (pts: P[], f: (q: P) => [number, number], col: string, fill: string, dash = false) => { ctx.beginPath(); pts.forEach((q, i) => { const [x, y] = f(q); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.setLineDash(dash ? [5, 4] : []); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); };
    shape(s.A, L, p.a, "rgba(120,180,255,0.12)"); shape(s.B, L, p.b, "rgba(255,180,90,0.12)");
    const mv: P = [s.r.n[0] * s.r.depth, s.r.n[1] * s.r.depth]; shape(s.B.map((q) => [q[0] + mv[0], q[1] + mv[1]] as P), L, p.glow, "rgba(0,0,0,0)", true);
    dot(ctx, ...L(s.r.pA), 4, p.a, 8); dot(ctx, ...L(s.r.pB), 4, p.b, 8); glowLine(ctx, [L(s.r.pB), L([s.r.pB[0] + mv[0], s.r.pB[1] + mv[1]])], p.glow, 2, 6);
    const md: P[] = []; for (const a of s.A) for (const b of s.B) md.push([a[0] - b[0], a[1] - b[1]]);
    const hull = (q: P[]) => { const pts = [...q].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o: P, a: P, b: P) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo: P[] = [], up: P[] = []; for (const x of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], x) <= 0) lo.pop(); lo.push(x); } for (const x of pts.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], x) <= 0) up.pop(); up.push(x); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
    shape(hull(md), R, "rgba(255,255,255,0.55)", "rgba(255,255,255,0.05)");
    s.r.hist.forEach((poly, i) => { const k = (i + 1) / s.r.hist.length; ctx.globalAlpha = 0.25 + 0.75 * k; shape(poly, R, i === s.r.hist.length - 1 ? p.glow : p.a, "rgba(0,0,0,0)"); ctx.globalAlpha = 1; });
    const o = R([0, 0]); dot(ctx, o[0], o[1], 3.5, "#fff"); glowLine(ctx, [o, R([s.r.n[0] * s.r.depth, s.r.n[1] * s.r.depth])], p.b, 2.5, 8);
    tag(g, "shapes A and B; dashed: B pushed out", 160, 330, { align: "center", size: 10 }); tag(g, "A - B with each polytope (" + s.r.hist.length + " steps)", 470, 330, { align: "center", size: 10 });
    tag(g, "depth " + s.r.depth.toFixed(3), 470, 58, { align: "center", size: 10, color: p.b });
    vignette(g, 0.2); tag(g, "EPA: expand the polytope where it is nearest the origin until it hits the surface", 16, 16, { maxW: W - 32, color: p.glow }); } });
