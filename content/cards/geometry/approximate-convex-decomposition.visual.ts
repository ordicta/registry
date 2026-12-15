import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Approximate convex decomposition after V-HACD 4 (kmammou/v-hacd, BSD-3-Clause), in 2D, the same code as the card's demo: blocks whose hull
// area is off from their cell area by more than 8 percent are split across their longest side, then hulls merge cheapest first to a budget of 6.
type P = [number, number];
function hull(pts: P[]): P[] { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p; const cr = (o: P, a: P, b: P) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo: P[] = [], up: P[] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); } lo.pop(); up.pop(); return lo.concat(up); }
const area = (h: P[]) => { let a = 0; for (let i = 0; i < h.length; i++) { const p = h[i], q = h[(i + 1) % h.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a) / 2; };
type Hull = { pts: P[]; a: number; box: [number, number, number, number] };
const mk = (pts: P[]): Hull => { const h = hull(pts); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of h) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); } return { pts: h, a: area(h), box: [x0, y0, x1, y1] }; };
function decompose(occ: Uint8Array, gw: number, gh: number, errPct: number, maxHulls: number) {
  const snaps: { done: Hull[]; active: [number, number, number, number][]; phase: string }[] = []; const done: Hull[] = [];
  type B = { cells: P[]; depth: number }; const all: P[] = []; for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) if (occ[y * gw + x]) all.push([x, y]);
  const corners = (cells: P[]) => { const s: P[] = []; for (const [x, y] of cells) s.push([x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]); return s; };
  const total = mk(corners(all)).a; let queue: B[] = [{ cells: all, depth: 0 }];
  const bounds = (c: P[]): [number, number, number, number] => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of c) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return [x0, y0, x1, y1]; };
  while (queue.length) { const b = queue.shift()!; if (!b.cells.length) continue; const h = mk(corners(b.cells)); const err = (Math.abs(h.a - b.cells.length) * 100) / b.cells.length; const [x0, y0, x1, y1] = bounds(b.cells);
    if (err < errPct || b.depth > 10 || (x1 - x0 <= 2 && y1 - y0 <= 2)) done.push(h);
    else { const vert = x1 - x0 >= y1 - y0; const loc = vert ? Math.floor((x1 + 1 + x0) / 2) : Math.floor((y1 + 1 + y0) / 2); const A = b.cells.filter((c) => (vert ? c[0] : c[1]) < loc), Bc = b.cells.filter((c) => (vert ? c[0] : c[1]) >= loc); queue.push({ cells: A, depth: b.depth + 1 }, { cells: Bc, depth: b.depth + 1 }); }
    snaps.push({ done: done.slice(), active: queue.map((q) => bounds(q.cells)), phase: "split" }); }
  const hs = done.slice(); const cost = (a: Hull, b: Hull) => { const sep = a.a + b.a; const touch = !(a.box[2] < b.box[0] || b.box[2] < a.box[0] || a.box[3] < b.box[1] || b.box[3] < a.box[1]); const comb = touch ? mk(a.pts.concat(b.pts)).a : (Math.max(a.box[2], b.box[2]) - Math.min(a.box[0], b.box[0])) * (Math.max(a.box[3], b.box[3]) - Math.min(a.box[1], b.box[1])); return Math.abs(sep - comb) / total; };
  while (hs.length > maxHulls) { let bi = 0, bj = 1, bc = Infinity; for (let i = 1; i < hs.length; i++) for (let j = 0; j < i; j++) { const c = cost(hs[i], hs[j]); if (c < bc) { bc = c; bi = i; bj = j; } } const m = mk(hs[bi].pts.concat(hs[bj].pts)); hs.splice(bi, 1); hs.splice(bj, 1); hs.push(m); snaps.push({ done: hs.slice(), active: [], phase: "merge" }); }
  return { snaps, splitHulls: done.length, final: hs.length };
}
const SHAPES: [string, (x: number, y: number) => boolean][] = [
  ["cup", (x, y) => { const inBox = x > 0.18 && x < 0.72 && y > 0.12 && y < 0.88; const hollow = x > 0.3 && x < 0.6 && y > 0.12 && y < 0.76; const handle = Math.hypot(x - 0.76, y - 0.5) < 0.2 && Math.hypot(x - 0.76, y - 0.5) > 0.1 && x > 0.72; return (inBox && !hollow) || handle; }],
  ["crescent", (x, y) => Math.hypot(x - 0.5, y - 0.5) < 0.4 && Math.hypot(x - 0.66, y - 0.42) > 0.3],
  ["star", (x, y) => { const a = Math.atan2(y - 0.5, x - 0.5), r = Math.hypot(x - 0.5, y - 0.5); return r < 0.2 + 0.2 * Math.pow(Math.abs(Math.cos(a * 2.5)), 3); }],
];
type S = { occ: Uint8Array; one: Hull[]; split: Hull[]; merged: Hull[] };
const GW = 40, GH = 28;
export default define<S>({ domain: "geometry", seed: 5, params: { shape: "cup with handle", error_percent: 8, max_hulls: 6 }, illustrative: true, animated: false,
  alt: "Three copies of a cup shape with a ring handle, drawn as grey cells. Left, labelled one hull: a single convex outline wraps the whole cup and handle, covering the hollow inside. Middle, labelled after splitting: 19 small coloured convex outlines tile the walls, base and handle, each hugging its cells. Right, labelled merged to 6: six larger coloured outlines covering the left wall, the base, the right wall and the handle in a few pieces, leaving the hollow of the cup open.",
  setup: () => { const f = SHAPES[0][1]; const occ = new Uint8Array(GW * GH); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) occ[y * GW + x] = f((x + 0.5) / GW * (GW / GH) - (GW / GH - 1) / 2, (y + 0.5) / GH) ? 1 : 0;
    const r = decompose(occ, GW, GH, 8, 6); const one = decompose(occ, GW, GH, 1000, 1).snaps[0].done; const lastSplit = r.snaps.filter((q) => q.phase === "split").pop()!; return { occ, one, split: lastSplit.done, merged: r.snaps[r.snaps.length - 1].done }; },
  draw(g, s) { backdrop(g, "geometry", false); const p = pal("geometry"); const { ctx } = g; const cols = ["#5cc8ff", "#ffb454", "#9a7cff", "#5be3a0", "#ff6f91", "#f2e36b", "#7fd1ff", "#d89bff"]; const cs = 5;
    const panel = (ox: number, hs: Hull[], label: string) => { const oy = 70; ctx.fillStyle = "rgba(150,165,185,0.35)"; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (s.occ[y * GW + x]) ctx.fillRect(ox + x * cs + 0.5, oy + y * cs + 0.5, cs - 1, cs - 1);
      hs.forEach((h, i) => { ctx.beginPath(); h.pts.forEach((q, j) => (j ? ctx.lineTo(ox + q[0] * cs, oy + q[1] * cs) : ctx.moveTo(ox + q[0] * cs, oy + q[1] * cs))); ctx.closePath(); ctx.fillStyle = cols[i % cols.length] + "38"; ctx.fill(); ctx.strokeStyle = cols[i % cols.length]; ctx.lineWidth = 1.4; ctx.stroke(); });
      tag(g, label, ox + GW * cs / 2, oy + GH * cs + 22, { size: 11, align: "center" }); };
    panel(14, s.one, "one hull"); panel(220, s.split, "after splitting: " + s.split.length + " hulls"); panel(426, s.merged, "merged to " + s.merged.length);
    vignette(g, 0.1); tag(g, "Split loose voxel blocks, then merge hulls cheapest first", 16, 30, { maxW: 610, color: p.glow }); } });
