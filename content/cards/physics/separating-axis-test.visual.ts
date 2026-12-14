import { define, backdrop, tag, vignette, dot, pal, rng } from "../../../packages/visuals/src/kit.ts";
// The separating axis test run for real on a small pile of convex polygons (a ground slab, boxes, a pentagon, a
// hexagon and a triangle), using the same port of Box2D v3's b2CollidePolygons as the demo (radius 0, speculative
// distance 2 world units here). Every pair whose bounding boxes overlap is tested: best separation along each shape's
// edge normals, reference edge (drawn bright), incident edge, and the clipped contact points (glowing dots) with
// their normals. Shapes sit slightly into each other, as resting bodies do between solver steps.
type P = [number, number]; interface Poly { v: P[]; n: P[] }
const dt = (a: P, b: P) => a[0] * b[0] + a[1] * b[1], sb = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
function poly(local: P[], cx: number, cy: number, ang: number): Poly { const c = Math.cos(ang), s = Math.sin(ang); const v = local.map((p) => [cx + c * p[0] - s * p[1], cy + s * p[0] + c * p[1]] as P); return { v, n: v.map((p, i) => { const e = sb(v[(i + 1) % v.length], p), l = Math.hypot(e[0], e[1]); return [e[1] / l, -e[0] / l] as P; }) }; }
const ngon = (k: number, r: number): P[] => Array.from({ length: k }, (_, i) => [Math.cos((i * 2 * Math.PI) / k) * r, Math.sin((i * 2 * Math.PI) / k) * r] as P);
const rectL = (hw: number, hh: number): P[] => [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]];
function seps(a: Poly, b: Poly) { return a.n.map((n, i) => Math.min(...b.v.map((q) => dt(n, sb(q, a.v[i]))))); }
function collide(A: Poly, B: Poly, spec: number) {
  const sa = seps(A, B), sbb = seps(B, A), ea = sa.indexOf(Math.max(...sa)), eb = sbb.indexOf(Math.max(...sbb)); if (sa[ea] > spec || sbb[eb] > spec) return null;
  const flip = !(sa[ea] >= sbb[eb]); const ref = flip ? B : A, inc = flip ? A : B, ei = flip ? eb : ea, nrm = ref.n[ei]; let ii = 0, mn = Infinity; inc.n.forEach((m, i) => { const d = dt(nrm, m); if (d < mn) { mn = d; ii = i; } });
  const v11 = ref.v[ei], v12 = ref.v[(ei + 1) % ref.v.length], v21 = inc.v[ii], v22 = inc.v[(ii + 1) % inc.v.length], tg: P = [-nrm[1], nrm[0]]; const up1 = dt(sb(v12, v11), tg), up2 = dt(sb(v21, v11), tg), lo2 = dt(sb(v22, v11), tg);
  if (up2 < 0 || up1 < lo2) return { ref: [v11, v12] as P[], inc: [v21, v22] as P[], nrm, pts: [] as { p: P; s: number }[] };
  const lerp = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; const vL = lo2 < 0 && up2 - lo2 > 1e-7 ? lerp(v22, v21, -lo2 / (up2 - lo2)) : v22, vU = up2 > up1 && up2 - lo2 > 1e-7 ? lerp(v22, v21, (up1 - lo2) / (up2 - lo2)) : v21;
  return { ref: [v11, v12] as P[], inc: [v21, v22] as P[], nrm, pts: [vL, vU].map((q) => { const s = dt(sb(q, v11), nrm); return { p: [q[0] - 0.5 * s * nrm[0], q[1] - 0.5 * s * nrm[1]] as P, s }; }) };
}
interface S { shapes: Poly[]; hits: NonNullable<ReturnType<typeof collide>>[]; pairs: number }
export default define<S>({ domain: "physics", seed: 4, params: { shapes: 9, speculative: 2, pair_test: "aabb then SAT" }, illustrative: false, animated: false,
  alt: "A small pile of flat shapes on a ground slab: four boxes, a pentagon, a hexagon, a triangle and a long plank resting across two of the boxes, all in soft orange outlines. Wherever two shapes press together, the edge chosen as the reference face glows white, the facing edge glows blue, and one or two bright dots mark the contact points, each with a short line showing the push direction. Labels count the pairs tested and the contact points found.",
  setup: (rand) => { const G = 300; const shapes: Poly[] = [poly(rectL(300, 14), 320, 46, 0)];
    const add = (L: P[], x: number, y: number, a: number) => shapes.push(poly(L, x, y, a));
    add(rectL(40, 40), 150, 98.5, 0); add(rectL(36, 40), 236, 98.5, 0.0); add(ngon(5, 38), 330, 89.5, Math.PI / 2 + 0.05); add(ngon(6, 40), 448, 94.5, 0.02); add(rectL(30, 30), 530, 88.5, 0);
    add(rectL(110, 9), 190, 146.5, 0.02); add(rectL(26, 26), 170, 180.5, 0.05); add(ngon(3, 34), 236, 172, Math.PI / 2 - 0.02 + (rand() - 0.5) * 0.001);
    const hits: S["hits"] = []; let pairs = 0; const box = (p: Poly) => { const xs = p.v.map((v) => v[0]), ys = p.v.map((v) => v[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
    for (let i = 0; i < shapes.length; i++) for (let j = i + 1; j < shapes.length; j++) { const a = box(shapes[i]), b = box(shapes[j]); if (a[0] > b[2] + 2 || b[0] > a[2] + 2 || a[1] > b[3] + 2 || b[1] > a[3] + 2) continue; pairs++; const r = collide(shapes[i], shapes[j], 2); if (r && r.pts.length) hits.push(r); }
    void G; return { shapes, hits, pairs }; },
  draw(g, s) { backdrop(g, "physics"); const { ctx } = g; const p = pal("physics"); const Y = (y: number) => 334 - y * 1.22, X = (x: number) => x;
    const T = (q: P): [number, number] => [X(q[0]), Y(q[1])];
    s.shapes.forEach((sh, i) => { ctx.beginPath(); sh.v.forEach((q, k) => (k ? ctx.lineTo(...T(q)) : ctx.moveTo(...T(q)))); ctx.closePath(); ctx.fillStyle = i === 0 ? "rgba(255,122,89,0.10)" : "rgba(255,122,89,0.16)"; ctx.fill(); ctx.strokeStyle = p.a; ctx.lineWidth = 1.6; ctx.stroke(); });
    let n = 0; for (const h of s.hits) { ctx.save(); ctx.shadowColor = "#ffffff"; ctx.shadowBlur = 8; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(...T(h.ref[0])); ctx.lineTo(...T(h.ref[1])); ctx.stroke();
      ctx.shadowColor = p.b; ctx.strokeStyle = p.b; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(...T(h.inc[0])); ctx.lineTo(...T(h.inc[1])); ctx.stroke(); ctx.restore();
      for (const q of h.pts) { n++; const [x, y] = T(q.p); ctx.strokeStyle = "#ffe2d8"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + h.nrm[0] * 16, y - h.nrm[1] * 16); ctx.stroke(); dot(ctx, x, y, 3.6, "#fff4ee", 10); } }
    vignette(g, 0.35); tag(g, "separating axis test on every touching pair", 16, 22, { maxW: 360 });
    tag(g, s.pairs + " pairs tested, " + s.hits.length + " touching, " + n + " contact points", 624, 22, { align: "right", size: 10, maxW: 300 });
    tag(g, "white: reference edge   blue: incident edge   dots: clipped contacts", 320, 344, { align: "center", size: 10, maxW: 600 }); } });
