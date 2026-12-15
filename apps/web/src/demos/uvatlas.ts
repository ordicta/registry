import { run, C, text, slider, type Demo } from "./kit.ts";
// UV atlas generation after xatlas (jpcy/xatlas, source/xatlas/xatlas.cpp, MIT), cut down: charts grow from seeds by lowest cost, where cost is
// 2 x (1 - dot(face normal, chart normal)) and faces at 0.707 or more are refused (computeCost); each chart is flattened by projecting onto its
// own plane (xatlas falls back to LSCM when that projection is not clean, which this demo skips); charts are rasterised, dilated by the
// padding and packed largest first (width + height) at the position with the smallest max(w, h)^2 + w * h (findChartLocation_bruteForce).
type V3 = [number, number, number]; type P = [number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export function heightMesh(n: number) { const hgt = (x: number, y: number) => Math.max(0, 0.3 - Math.max(Math.abs(x - 0.3), Math.abs(y - 0.32))) * 1.4, gable = (x: number, y: number) => (Math.abs(x - 0.72) < 0.2 && Math.abs(y - 0.66) < 0.26 ? 0.26 - Math.abs(x - 0.72) * 0.9 : 0);
  const V: V3[] = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = i / n, y = j / n; V.push([x, y, Math.max(hgt(x, y), gable(x, y))]); }
  const F: [number, number, number][] = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; F.push([a, b, d], [a, d, c]); } return { V, F }; }
export function growCharts(V: V3[], F: [number, number, number][], maxCost: number) {
  const N = F.map(([a, b, c]) => cross(sub(V[b], V[a]), sub(V[c], V[a]))); const A = N.map((v) => Math.hypot(v[0], v[1], v[2]) / 2); const Nn = N.map(nrm);
  const edgeMap = new Map<string, number[]>(); F.forEach((f, i) => { for (let e = 0; e < 3; e++) { const a = f[e], b = f[(e + 1) % 3]; const key = a < b ? a + "," + b : b + "," + a; (edgeMap.get(key) ?? edgeMap.set(key, []).get(key)!).push(i); } });
  const nb: number[][] = F.map(() => []); for (const fs of edgeMap.values()) if (fs.length === 2) { nb[fs[0]].push(fs[1]); nb[fs[1]].push(fs[0]); }
  const chartOf = new Int32Array(F.length).fill(-1); const order: [number, number][] = []; const charts: { faces: number[]; nsum: V3 }[] = [];
  for (let seed = 0; seed < F.length; seed++) { if (chartOf[seed] >= 0) continue; const id = charts.length; const ch = { faces: [seed], nsum: [Nn[seed][0] * A[seed], Nn[seed][1] * A[seed], Nn[seed][2] * A[seed]] as V3 }; charts.push(ch); chartOf[seed] = id; order.push([seed, id]);
    for (;;) { const cn = nrm(ch.nsum); let best = -1, bc = Infinity; for (const f of ch.faces) for (const g of nb[f]) { if (chartOf[g] >= 0) continue; const dev = Math.min(1 - dot(Nn[g], cn), 1); if (dev >= 0.707) continue; const cost = 2 * dev; if (cost < bc) { bc = cost; best = g; } }
      if (best < 0 || bc > maxCost) break; chartOf[best] = id; ch.faces.push(best); ch.nsum = [ch.nsum[0] + Nn[best][0] * A[best], ch.nsum[1] + Nn[best][1] * A[best], ch.nsum[2] + Nn[best][2] * A[best]]; order.push([best, id]); } }
  return { charts, chartOf, order, Nn };
}
export function packCharts(V: V3[], F: [number, number, number][], charts: { faces: number[]; nsum: V3 }[], tpu: number, pad: number, maxRes: number) {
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
export default (el: HTMLElement, animated: boolean) => {
  const N = 480, MAXRES = 80; let maxCost = 0.5, pad = 1; const M = heightMesh(12); let G = growCharts(M.V, M.F, maxCost); let PK = packCharts(M.V, M.F, G.charts, 34, pad, MAXRES);
  const rebuild = () => { G = growCharts(M.V, M.F, maxCost); PK = packCharts(M.V, M.F, G.charts, 34, pad, MAXRES); };
  const hue = (i: number) => "hsl(" + ((i * 137.5) % 360).toFixed(0) + ",65%,"; const L: V3 = nrm([-0.4, -0.6, 0.7]);
  const d: Demo = { frames: N, fps: 30, aspect: 0.56, caption: "Left, a small roof-like mesh. Charts grow from seed triangles, each taking the neighbour whose normal is closest to the chart's average normal, until the cost passes the limit or the normal turns by about 73 degrees or more. Right, each chart is flattened onto its own plane, rasterised into texels, grown by the padding, and packed into the atlas largest first at the spot that keeps the atlas smallest and squarest. Darker texels are padding. The demo's cost has only the normal term, so its default limit is lower than the library's.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const tGrow = Math.min(1, k / (N * 0.42)), tPack = Math.max(0, Math.min(1, (k - N * 0.48) / (N * 0.42)));
      const shown = Math.floor(tGrow * G.order.length); const chartNow = new Int32Array(M.F.length).fill(-1); for (let i = 0; i < shown; i++) chartNow[G.order[i][0]] = G.order[i][1];
      const lw = w * 0.5, s = lw * 0.62, ox = lw * 0.5, oy = h * 0.3; const pr = (p: V3): P => [ox + (p[0] - p[1]) * s * 0.75, oy + (p[0] + p[1]) * s * 0.36 - p[2] * s * 0.9];
      const idx = M.F.map((_, i) => i).sort((a, b) => { const fa = M.F[a], fb = M.F[b]; const ka = fa.reduce((q, v) => q + M.V[v][0] + M.V[v][1], 0), kb = fb.reduce((q, v) => q + M.V[v][0] + M.V[v][1], 0); return ka - kb; });
      for (const i of idx) { const [a, b, cc] = M.F[i].map((v) => pr(M.V[v])); const lit = 0.45 + 0.55 * Math.max(0, dot(G.Nn[i], L)); const ch = chartNow[i]; ctx.fillStyle = ch >= 0 ? hue(ch) + (25 + lit * 35).toFixed(0) + "%)" : "rgba(140,150,165," + (0.25 + lit * 0.3).toFixed(2) + ")"; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(cc[0], cc[1]); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.stroke(); }
      const ax = lw + 10, ay = 40, asz = Math.min(w - ax - 10, h - ay - 10), ts = asz / MAXRES; ctx.strokeStyle = c.line; ctx.strokeRect(ax, ay, asz, asz);
      const np = Math.floor(tPack * PK.placed.length + (tPack > 0 ? 0.999 : 0)); for (let q = 0; q < Math.min(np, PK.placed.length); q++) { const { id, x, y, im } = PK.placed[q]; for (let yy = 0; yy < im.h; yy++) for (let xx = 0; xx < im.w; xx++) { const o = yy * im.w + xx; if (!im.bits[o]) continue; ctx.fillStyle = hue(id) + (im.core[o] ? "55%)" : "26%)"); ctx.fillRect(ax + (x + xx) * ts, ay + (y + yy) * ts, Math.ceil(ts), Math.ceil(ts)); } }
      if (np > 0) { ctx.strokeStyle = c.a2; ctx.setLineDash([3, 3]); let ex = 0, ey = 0; for (let q = 0; q < Math.min(np, PK.placed.length); q++) { const p = PK.placed[q]; ex = Math.max(ex, p.x + p.im.w); ey = Math.max(ey, p.y + p.im.h); } ctx.strokeRect(ax, ay, ex * ts, ey * ts); ctx.setLineDash([]); text(ctx, "atlas " + ex + " x " + ey + " texels", ax, ay - 6, c.mut, 11); }
      text(ctx, G.charts.length + " charts, " + Math.min(np, PK.placed.length) + " packed", 8, 16, c.ink, 11); text(ctx, "max cost " + maxCost + ", padding " + pad, 8, 31, c.mut, 11); },
    extra(bar, refresh) { slider(bar, "Max cost", 0.1, 1.4, 0.1, maxCost, (v) => { maxCost = v; rebuild(); refresh(); }); slider(bar, "Padding", 0, 3, 1, pad, (v) => { pad = v; rebuild(); refresh(); }); } };
  return run(el, d, animated);
};
