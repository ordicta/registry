import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// UV atlas generation after xatlas (jpcy/xatlas, MIT), cut down as in the card's demo: charts grown by normal deviation, planar flattening,
// rasterising with one texel of padding, and brute-force packing largest first.
type V3 = [number, number, number]; type P = [number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function heightMesh(n: number) { const hgt = (x: number, y: number) => Math.max(0, 0.3 - Math.max(Math.abs(x - 0.3), Math.abs(y - 0.32))) * 1.4, gable = (x: number, y: number) => (Math.abs(x - 0.72) < 0.2 && Math.abs(y - 0.66) < 0.26 ? 0.26 - Math.abs(x - 0.72) * 0.9 : 0);
  const V: V3[] = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = i / n, y = j / n; V.push([x, y, Math.max(hgt(x, y), gable(x, y))]); }
  const F: [number, number, number][] = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; F.push([a, b, d], [a, d, c]); } return { V, F }; }
function growCharts(V: V3[], F: [number, number, number][], maxCost: number) {
  const N = F.map(([a, b, c]) => cross(sub(V[b], V[a]), sub(V[c], V[a]))); const A = N.map((v) => Math.hypot(v[0], v[1], v[2]) / 2); const Nn = N.map(nrm);
  const edgeMap = new Map<string, number[]>(); F.forEach((f, i) => { for (let e = 0; e < 3; e++) { const a = f[e], b = f[(e + 1) % 3]; const key = a < b ? a + "," + b : b + "," + a; (edgeMap.get(key) ?? edgeMap.set(key, []).get(key)!).push(i); } });
  const nb: number[][] = F.map(() => []); for (const fs of edgeMap.values()) if (fs.length === 2) { nb[fs[0]].push(fs[1]); nb[fs[1]].push(fs[0]); }
  const chartOf = new Int32Array(F.length).fill(-1); const order: [number, number][] = []; const charts: { faces: number[]; nsum: V3 }[] = [];
  for (let seed = 0; seed < F.length; seed++) { if (chartOf[seed] >= 0) continue; const id = charts.length; const ch = { faces: [seed], nsum: [Nn[seed][0] * A[seed], Nn[seed][1] * A[seed], Nn[seed][2] * A[seed]] as V3 }; charts.push(ch); chartOf[seed] = id; order.push([seed, id]);
    for (;;) { const cn = nrm(ch.nsum); let best = -1, bc = Infinity; for (const f of ch.faces) for (const g of nb[f]) { if (chartOf[g] >= 0) continue; const dev = Math.min(1 - dot(Nn[g], cn), 1); if (dev >= 0.707) continue; const cost = 2 * dev; if (cost < bc) { bc = cost; best = g; } }
      if (best < 0 || bc > maxCost) break; chartOf[best] = id; ch.faces.push(best); ch.nsum = [ch.nsum[0] + Nn[best][0] * A[best], ch.nsum[1] + Nn[best][1] * A[best], ch.nsum[2] + Nn[best][2] * A[best]]; order.push([best, id]); } }
  return { charts, chartOf, order, Nn };
}
function packCharts(V: V3[], F: [number, number, number][], charts: { faces: number[]; nsum: V3 }[], tpu: number, pad: number, maxRes: number) {
  type Img = { w: number; h: number; bits: Uint8Array; core: Uint8Array };
  const imgs: Img[] = charts.map((ch) => { const n = nrm(ch.nsum); const t = nrm(Math.abs(n[2]) < 0.9 ? cross(n, [0, 0, 1]) : cross(n, [1, 0, 0])), b = cross(n, t);
    const uv = new Map<number, P>(); for (const f of ch.faces) for (const vi of F[f]) uv.set(vi, [dot(V[vi], t) * tpu, dot(V[vi], b) * tpu]); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [u, v] of uv.values()) { x0 = Math.min(x0, u); y0 = Math.min(y0, v); x1 = Math.max(x1, u); y1 = Math.max(y1, v); }
    const w = Math.ceil(x1 - x0) + 1 + 2 * pad, h = Math.ceil(y1 - y0) + 1 + 2 * pad; const core = new Uint8Array(w * h);
    const inside = (p: P, a: P, b2: P, c: P) => { const s = (q: P, r: P) => (r[0] - q[0]) * (p[1] - q[1]) - (r[1] - q[1]) * (p[0] - q[0]); const d1 = s(a, b2), d2 = s(b2, c), d3 = s(c, a); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
    for (const f of ch.faces) { const [a, b2, c] = F[f].map((vi) => { const p = uv.get(vi)!; return [p[0] - x0 + pad, p[1] - y0 + pad] as P; }); const bx0 = Math.max(0, Math.floor(Math.min(a[0], b2[0], c[0]))), bx1 = Math.min(w - 1, Math.ceil(Math.max(a[0], b2[0], c[0]))), by0 = Math.max(0, Math.floor(Math.min(a[1], b2[1], c[1]))), by1 = Math.min(h - 1, Math.ceil(Math.max(a[1], b2[1], c[1])));
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) { if (core[y * w + x]) continue; for (let s = 0; s < 9; s++) if (inside([x + 0.17 + (s % 3) * 0.33, y + 0.17 + Math.floor(s / 3) * 0.33], a, b2, c)) { core[y * w + x] = 1; break; } } }
    let bits = core.slice(); for (let it = 0; it < pad; it++) { const nb = bits.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!bits[y * w + x] && ((x > 0 && bits[y * w + x - 1]) || (x < w - 1 && bits[y * w + x + 1]) || (y > 0 && bits[(y - 1) * w + x]) || (y < h - 1 && bits[(y + 1) * w + x]))) nb[y * w + x] = 1; bits = nb; }
    return { w, h, bits, core }; });
  const rot = (im: Img): Img => { const bits = new Uint8Array(im.w * im.h), core = new Uint8Array(im.w * im.h); for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) { bits[x * im.h + y] = im.bits[y * im.w + x]; core[x * im.h + y] = im.core[y * im.w + x]; } return { w: im.h, h: im.w, bits, core }; };
  const atlas = new Int16Array(maxRes * maxRes).fill(-1); const coreAt = new Uint8Array(maxRes * maxRes); let aw = 0, ah = 0; const placed: { id: number; x: number; y: number; im: Img }[] = [];
  const ids = charts.map((_, i) => i).sort((a, b) => imgs[b].w + imgs[b].h - (imgs[a].w + imgs[a].h));
  const fits = (im: Img, px: number, py: number) => { if (px + im.w > maxRes || py + im.h > maxRes) return false; for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) if (im.bits[y * im.w + x] && atlas[(py + y) * maxRes + px + x] >= 0) return false; return true; };
  for (const id of ids) { let best = Infinity, bx = 0, by = 0, bim = imgs[id]; let done = false;
    for (const im of [imgs[id], rot(imgs[id])]) { if (done) break; for (let y = 0; y <= ah + 1 && !done; y++) for (let x = 0; x <= aw + 1; x++) { const ex = Math.max(aw, x + im.w), ey = Math.max(ah, y + im.h), ar = ex * ey, m = Math.max(ex, ey) ** 2 + ar; if (m > best || (m === best && Math.max(x, y) >= Math.max(bx, by))) continue; if (!fits(im, x, y)) continue; best = m; bx = x; by = y; bim = im; if (ar === aw * ah) { done = true; break; } } }
    if (best === Infinity) continue; for (let y = 0; y < bim.h; y++) for (let x = 0; x < bim.w; x++) if (bim.bits[y * bim.w + x]) { atlas[(by + y) * maxRes + bx + x] = id; coreAt[(by + y) * maxRes + bx + x] = bim.core[y * bim.w + x]; } aw = Math.max(aw, bx + bim.w); ah = Math.max(ah, by + bim.h); placed.push({ id, x: bx, y: by, im: bim }); }
  return { placed, aw, ah };
}
type S = { M: ReturnType<typeof heightMesh>; G: ReturnType<typeof growCharts>; PK: ReturnType<typeof packCharts> };
export default define<S>({ domain: "tooling", seed: 8, params: { grid: "12 x 12 quads", max_cost: 0.5, padding: 1, texels_per_unit: 34 }, illustrative: true, animated: false,
  alt: "Left, a small mesh seen at an angle: flat ground with a square pyramid and a gable roof, each roof face and the ground tinted a different colour to show its chart. Right, a square texture atlas with the same coloured charts laid flat and packed tightly from the top left, largest first: the big ground chart, then the roof slopes and pyramid faces, each surrounded by a thin darker ring of padding texels, with a dashed box marking the used area.",
  setup: () => { const M = heightMesh(12); const G = growCharts(M.V, M.F, 0.5); return { M, G, PK: packCharts(M.V, M.F, G.charts, 34, 1, 80) }; },
  draw(g, s) { backdrop(g, "tooling", false); const p = pal("tooling"); const { ctx } = g; const hue = (i: number) => "hsl(" + ((i * 137.5) % 360).toFixed(0) + ",65%,"; const L: V3 = nrm([-0.4, -0.6, 0.7]);
    const sc = 250, ox = 170, oy = 110; const pr = (q: V3): P => [ox + (q[0] - q[1]) * sc * 0.75, oy + (q[0] + q[1]) * sc * 0.36 - q[2] * sc * 0.9];
    const idx = s.M.F.map((_, i) => i).sort((a, b) => s.M.F[a].reduce((q, v) => q + s.M.V[v][0] + s.M.V[v][1], 0) - s.M.F[b].reduce((q, v) => q + s.M.V[v][0] + s.M.V[v][1], 0));
    for (const i of idx) { const [a, b, c] = s.M.F[i].map((v) => pr(s.M.V[v])); const lit = 0.45 + 0.55 * Math.max(0, dot(s.G.Nn[i], L)); ctx.fillStyle = hue(s.G.chartOf[i]) + (25 + lit * 35).toFixed(0) + "%)"; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.stroke(); }
    const ax = 352, ay = 52, ts = 3.4; let ex = 0, ey = 0; for (const { id, x, y, im } of s.PK.placed) { ex = Math.max(ex, x + im.w); ey = Math.max(ey, y + im.h); for (let yy = 0; yy < im.h; yy++) for (let xx = 0; xx < im.w; xx++) { const o = yy * im.w + xx; if (!im.bits[o]) continue; ctx.fillStyle = hue(id) + (im.core[o] ? "55%)" : "24%)"); ctx.fillRect(ax + (x + xx) * ts, ay + (y + yy) * ts, ts + 0.3, ts + 0.3); } }
    ctx.strokeStyle = p.glow; ctx.setLineDash([4, 3]); ctx.strokeRect(ax, ay, ex * ts, ey * ts); ctx.setLineDash([]);
    tag(g, s.G.charts.length + " charts on the mesh", 170, 330, { size: 11, align: "center" }); tag(g, "atlas " + ex + " x " + ey + " texels, largest first, 1 texel padding", ax + 130, 340, { size: 11, align: "center" });
    vignette(g, 0.1); tag(g, "Grow charts by normal, flatten, pack with padding", 16, 30, { maxW: 610, color: p.glow }); } });
