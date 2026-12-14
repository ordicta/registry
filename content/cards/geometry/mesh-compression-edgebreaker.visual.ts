import { define, backdrop, vignette, tag, pal, css, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// EdgeBreaker on a small triangulated disc: starting from one face, cross into the neighbour over the opposite
// edge; the tip vertex is new (C), already visited on the right or left (R, L), closes a boundary (E) or splits
// the frontier (S). The visual walks the mesh in spiral-ish order and prints the symbol string as it goes.
type P = [number, number];
const rings = 3; const V: P[] = [[0, 0]];
for (let r = 1; r <= rings; r++) for (let k = 0; k < 6 * r; k++) { const side = Math.floor(k / r), off = k % r; const ang0 = (side * Math.PI) / 3, ang1 = ((side + 1) * Math.PI) / 3; const a: P = [Math.cos(ang0) * r, Math.sin(ang0) * r], b: P = [Math.cos(ang1) * r, Math.sin(ang1) * r]; V.push([a[0] + (b[0] - a[0]) * off / r, a[1] + (b[1] - a[1]) * off / r]); }
const F: number[][] = [];
const start = (r: number) => 1 + 3 * (r - 1) * r;
const ringIdx = (r: number, j: number) => start(r) + ((j % (6 * r)) + 6 * r) % (6 * r);
for (let k = 0; k < 6; k++) F.push([0, start(1) + k, start(1) + ((k + 1) % 6)]);
for (let r = 1; r < rings; r++) { const m = 6 * r, n = 6 * (r + 1); let i = 0, j = 0;
  // merge the two rings, stepping along whichever edge keeps the triangles well shaped
  while (i < m || j < n) { const ai = ringIdx(r, i), bj = ringIdx(r + 1, j);
    const stepInner = j >= n || (i < m && (i + 1) / m <= (j + 1) / n);
    if (stepInner) { F.push([ai, bj, ringIdx(r, i + 1)]); i++; } else { F.push([ai, bj, ringIdx(r + 1, j + 1)]); j++; } } }
const key = (a: number, b: number) => a < b ? a + "_" + b : b + "_" + a;
const E = new Map<string, number[]>(); F.forEach((f, i) => { for (let e = 0; e < 3; e++) { const k = key(f[e], f[(e + 1) % 3]); E.set(k, [...(E.get(k) ?? []), i]); } });
function walk() {
  const nb = (f: number, u: number, v: number) => (E.get(key(u, v)) ?? []).find((x) => x !== f);
  const vis = new Set<number>(), seen = new Set<number>(F[0]); const order: { f: number; sym: string }[] = [{ f: 0, sym: "" }];
  const stack: [number, [number, number]][] = []; let cur = 0, entry: [number, number] = [F[0][1], F[0][2]]; let guard = 0;
  const process = (f: number, e: [number, number], first: boolean) => { vis.add(f); const tip = F[f].find((v) => v !== e[0] && v !== e[1])!;
    let sym = "C"; if (!first && seen.has(tip)) { const R = nb(f, tip, e[0]), L = nb(f, tip, e[1]); const rv = R !== undefined && vis.has(R), lv = L !== undefined && vis.has(L); sym = rv && lv ? "E" : rv ? "R" : lv ? "L" : "S"; }
    seen.add(tip); order.push({ f, sym });
    if (sym === "C") return go(f, [tip, e[1]]);
    if (sym === "R") return go(f, [e[1], tip]);
    if (sym === "L") return go(f, [tip, e[0]]);
    if (sym === "S") { stack.push([f, [e[1], tip]]); return go(f, [tip, e[0]]); }
    if (stack.length) { const [sf, se] = stack.pop()!; return go(sf, se); } };
  const go = (from: number, e: [number, number]) => { if (guard++ > 2000) return; const n = nb(from, e[0], e[1]); if (n === undefined || vis.has(n)) { if (stack.length) { const [sf, se] = stack.pop()!; return go(sf, se); } return; } process(n, e, false); };
  const f0 = 0; vis.add(f0);
  // leave the start face across its third edge
  go(f0, [F[0][2], F[0][1]]);
  return order;
}
const order = walk();
export default define<{ order: typeof order }>({ domain: "geometry", seed: 1, params: { faces: F.length, vertices: V.length }, illustrative: true, animated: true, seconds: 10,
  alt: "A triangulated hexagon disc is traversed face by face. Visited triangles are shaded and numbered in the order they were reached, the current triangle is highlighted, and the frontier between visited and unvisited triangles is drawn in a bright line. To the right, the EdgeBreaker symbol string grows one letter per triangle, using C for a new vertex and R, L, S or E when the tip vertex was already seen.",
  setup: () => ({ order }),
  draw(g, s) { backdrop(g, "geometry", false); const { ctx } = g; const p = pal("geometry"); const cx = 200, cy = 196, sc = 46; const n = Math.min(s.order.length, Math.floor(g.t * s.order.length) + 1); const shown = s.order.slice(0, n); const idx = new Map(shown.map((o, i) => [o.f, i]));
    const pt = (v: number): P => [cx + V[v][0] * sc, cy - V[v][1] * sc];
    F.forEach((f, i) => { ctx.beginPath(); f.forEach((v, k) => { const [x, y] = pt(v); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); const k = idx.get(i); ctx.fillStyle = k === undefined ? "rgba(255,255,255,0.03)" : i === shown[n - 1].f ? css(p.B, 0.75) : css(p.A, 0.18 + 0.3 * (k / F.length)); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 1; ctx.stroke();
      if (k !== undefined) { const c = f.map(pt); tag(g, String(k + 1), (c[0][0] + c[1][0] + c[2][0]) / 3, (c[0][1] + c[1][1] + c[2][1]) / 3 + 4, { align: "center", size: 9, bg: "transparent" }); } });
    const rx = 400; tag(g, "symbol stream", rx, 70, { size: 10 }); const syms = shown.slice(1).map((o) => o.sym);
    syms.forEach((c, i) => { const col = 9, x = rx + (i % col) * 24, y = 96 + Math.floor(i / col) * 30; ctx.fillStyle = c === "C" ? css(p.A, 0.7) : css(p.B, 0.7); ctx.fillRect(x, y - 16, 20, 22); ctx.fillStyle = INK; ctx.font = "12px ui-monospace, monospace"; ctx.textAlign = "center"; ctx.fillText(c, x + 10, y); }); ctx.textAlign = "left";
    tag(g, shown.length + " of " + F.length + " faces visited", rx, 330, { size: 10, color: MUTED });
    vignette(g, 0.25); tag(g, "EdgeBreaker: one connectivity symbol per triangle", 16, 24, { maxW: 440, color: INK }); } });
