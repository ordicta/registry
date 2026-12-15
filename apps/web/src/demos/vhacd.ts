import { run, C, text, btn, slider, type Demo } from "./kit.ts";
// Approximate convex decomposition after V-HACD 4 (kmammou/v-hacd, include/VHACD.h, BSD-3-Clause), in 2D: a shape is rasterised into cells,
// each block of cells gets a convex hull, blocks whose hull area differs from their cell area by more than the allowed percentage are cut in
// half across their longest side, and the finished hulls are then merged pairwise, cheapest first, where the cost is the empty area a merge
// adds divided by the area of the whole shape's hull (VHACDImpl::ComputeConcavity). Pairs whose boxes do not touch use the union box.
type P = [number, number];
export function hull(pts: P[]): P[] { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p; const cr = (o: P, a: P, b: P) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo: P[] = [], up: P[] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); } lo.pop(); up.pop(); return lo.concat(up); }
export const area = (h: P[]) => { let a = 0; for (let i = 0; i < h.length; i++) { const p = h[i], q = h[(i + 1) % h.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a) / 2; };
type Hull = { pts: P[]; a: number; box: [number, number, number, number] };
const mk = (pts: P[]): Hull => { const h = hull(pts); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of h) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); } return { pts: h, a: area(h), box: [x0, y0, x1, y1] }; };
export function decompose(occ: Uint8Array, gw: number, gh: number, errPct: number, maxHulls: number) {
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
export default (el: HTMLElement, animated: boolean) => {
  const N = 420, GW = 40, GH = 28; let shape = 0, err = 8, maxH = 6; let occ = new Uint8Array(GW * GH); let res = decompose(occ, GW, GH, err, maxH);
  const build = () => { const f = SHAPES[shape][1]; occ = new Uint8Array(GW * GH); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) occ[y * GW + x] = f((x + 0.5) / GW * (GW / GH) - (GW / GH - 1) / 2, (y + 0.5) / GH) ? 1 : 0; res = decompose(occ, GW, GH, err, maxH); }; build();
  const cols = ["#5cc8ff", "#ffb454", "#9a7cff", "#5be3a0", "#ff6f91", "#f2e36b", "#7fd1ff", "#d89bff"];
  const d: Demo = { frames: N, fps: 30, aspect: GH / GW + 0.08, caption: "A concave shape is split into convex hulls. Each block of cells gets a hull; if the hull's area is off from the block's cell area by more than the allowed percentage, the block is cut in half across its longest side (dashed boxes are still waiting). Then the finished hulls are merged two at a time, always the pair that adds the least empty area, until the hull budget is met. Change the shape, the allowed error or the budget.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const top = 36; const s = Math.min(w / GW, (h - top) / GH); const ox = (w - GW * s) / 2; const X = (x: number) => ox + x * s, Y = (y: number) => top + y * s;
      ctx.fillStyle = c.line; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (occ[y * GW + x]) ctx.fillRect(X(x) + 0.5, Y(y) + 0.5, s - 1, s - 1);
      const sn = res.snaps; const idx = sn.length ? Math.min(sn.length - 1, Math.floor((k / (N * 0.82)) * sn.length)) : -1; const cur = idx >= 0 ? sn[idx] : { done: [], active: [], phase: "split" };
      cur.done.forEach((hh, i) => { ctx.beginPath(); hh.pts.forEach((p, j) => (j ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])))); ctx.closePath(); ctx.fillStyle = cols[i % cols.length] + "40"; ctx.fill(); ctx.strokeStyle = cols[i % cols.length]; ctx.lineWidth = 1.6; ctx.stroke(); });
      ctx.setLineDash([4, 3]); ctx.strokeStyle = c.ink; ctx.lineWidth = 1; for (const [x0, y0, x1, y1] of cur.active) ctx.strokeRect(X(x0), Y(y0), (x1 - x0 + 1) * s, (y1 - y0 + 1) * s); ctx.setLineDash([]);
      text(ctx, cur.phase === "split" ? "splitting: " + cur.done.length + " hulls finished, " + cur.active.length + " blocks waiting" : "merging: " + cur.done.length + " hulls", 8, 15, c.ink, 11);
      text(ctx, "split gave " + res.splitHulls + " hulls, budget " + maxH + ", allowed error " + err + "%", 8, 29, c.mut, 11); },
    extra(bar, refresh) { const b = btn(bar, "Shape: cup", () => { shape = (shape + 1) % SHAPES.length; b.textContent = "Shape: " + SHAPES[shape][0]; build(); refresh(); }); slider(bar, "Error %", 2, 30, 1, err, (v) => { err = v; build(); refresh(); }); slider(bar, "Max hulls", 2, 16, 1, maxH, (v) => { maxH = v; build(); refresh(); }); } };
  return run(el, d, animated);
};
