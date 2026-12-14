import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// Vertex cache optimisation, following meshoptimizer's meshopt_optimizeVertexCache (MIT), which is based on Tom
// Forsyth's linear-speed algorithm: every vertex gets a score from its position in a modelled 16-entry cache plus a
// bonus for having few triangles left to draw; a triangle's score is the sum of its three vertices; after emitting a
// triangle, only the vertices in the cache are rescored and the best of their triangles goes next. When none is left,
// it carries on from the next unused triangle in input order. The cost is counted like meshopt_analyzeVertexCache:
// a FIFO cache of 16 vertices, and ACMR = vertices transformed / triangles.
const CACHE = [0, 0.779, 0.791, 0.789, 0.981, 0.843, 0.726, 0.847, 0.882, 0.867, 0.799, 0.642, 0.613, 0.6, 0.568, 0.372, 0.234];
const LIVE = [0, 0.995, 0.713, 0.45, 0.404, 0.059, 0.005, 0.147, 0.006];
const score = (pos: number, live: number) => CACHE[1 + pos] + LIVE[Math.min(live, 8)];
export function optimize(idx: number[], vcount: number) {
  const fc = idx.length / 3, adj: number[][] = Array.from({ length: vcount }, () => []); for (let f = 0; f < fc; f++) for (let k = 0; k < 3; k++) adj[idx[f * 3 + k]].push(f);
  const vs = adj.map((a) => score(-1, a.length)), ts: number[] = []; for (let f = 0; f < fc; f++) ts.push(vs[idx[f * 3]] + vs[idx[f * 3 + 1]] + vs[idx[f * 3 + 2]]);
  const emitted = new Uint8Array(fc), out: number[] = []; let cache: number[] = [], cur = 0, cursor = 1;
  while (cur !== -1) { const a = idx[cur * 3], b = idx[cur * 3 + 1], c = idx[cur * 3 + 2]; out.push(a, b, c); emitted[cur] = 1; ts[cur] = 0;
    const nc = [a, b, c, ...cache.filter((v) => v !== a && v !== b && v !== c)];
    for (const v of [a, b, c]) { const l = adj[v]; l.splice(l.indexOf(cur), 1); }
    let best = -1, bs = 0;
    nc.forEach((v, i) => { if (!adj[v].length) return; const sc = score(i >= 16 ? -1 : i, adj[v].length), diff = sc - vs[v]; vs[v] = sc; for (const f of adj[v]) { ts[f] += diff; if (ts[f] > bs) { bs = ts[f]; best = f; } } });
    cache = nc.slice(0, 16); cur = best;
    if (cur === -1) { while (cursor < fc && emitted[cursor]) cursor++; cur = cursor < fc ? cursor : -1; } }
  return out;
}
/** FIFO cache of `size` vertices, as meshopt_analyzeVertexCache with no warp or primitive-group limits. Misses per triangle and ACMR. */
export function analyze(idx: number[], vcount: number, size = 16) {
  const stamp = new Uint32Array(vcount); let ts = size + 1, xf = 0; const miss: number[] = [];
  for (let i = 0; i < idx.length; i += 3) { let m = 0; for (let j = 0; j < 3; j++) { const v = idx[i + j]; if (ts - stamp[v] > size) { stamp[v] = ts++; xf++; m++; } } miss.push(m); }
  let uniq = 0; for (let v = 0; v < vcount; v++) if (stamp[v] > 0) uniq++; return { miss, acmr: xf / (idx.length / 3), atvr: xf / uniq };
}
export function grid(nx: number, ny: number) { const idx: number[] = []; const V = (x: number, y: number) => y * (nx + 1) + x; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { idx.push(V(x, y), V(x + 1, y), V(x + 1, y + 1), V(x, y), V(x + 1, y + 1), V(x, y + 1)); } return { idx, vcount: (nx + 1) * (ny + 1) }; }
export function shuffled(idx: number[], seed: number) { const r = rng(seed), f = idx.length / 3, o = Array.from({ length: f }, (_, i) => i); for (let i = f - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o.flatMap((t) => [idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]]); }
export default (el: HTMLElement, animated: boolean) => {
  const NX = 16, NY = 8, F = 300; const g = grid(NX, NY); let seed = 2, input = shuffled(g.idx, seed), opt = optimize(input, g.vcount), A = analyze(input, g.vcount), B = analyze(opt, g.vcount);
  const d: Demo = { frames: F, fps: 30, aspect: 0.95, caption: "The same grid mesh drawn triangle by triangle in a random order (top) and after vertex cache optimisation (bottom); colour shows how many of each triangle's vertices had to be shaded again", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const cols = [c.a1, "#7fd99a", c.a2, "#ff6b6b"]; const fc = g.idx.length / 3; const upto = Math.min(fc, Math.floor((k / (F * 0.85)) * fc) + 1);
      const panel = (idx: number[], an: ReturnType<typeof analyze>, y0: number, hh: number, label: string) => { const s = Math.min((w - 20) / NX, (hh - 36) / NY), ox = (w - s * NX) / 2, oy = y0 + 30; const P = (v: number): [number, number] => [ox + (v % (NX + 1)) * s, oy + Math.floor(v / (NX + 1)) * s];
        ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(ox, oy, s * NX, s * NY); let xf = 0;
        for (let t = 0; t < upto; t++) { const m = an.miss[t]; xf += m; ctx.fillStyle = cols[m]; ctx.globalAlpha = t === upto - 1 ? 1 : 0.7; ctx.beginPath(); ctx.moveTo(...P(idx[t * 3])); ctx.lineTo(...P(idx[t * 3 + 1])); ctx.lineTo(...P(idx[t * 3 + 2])); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; if (t === upto - 1) { ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.stroke(); } }
        text(ctx, label + "   vertices shaded per triangle so far: " + (xf / upto).toFixed(2), 10, y0 + 18, c.ink, 11); };
      const ph = (h - 30) / 2; panel(input, A, 0, ph, "input order"); panel(opt, B, ph, ph, "optimised");
      const lx = 10, ly = h - 10, st = Math.min(66, (w - 180) / 3); ["0 new", "1 new", "2 new", "3 new"].forEach((s2, i) => { ctx.fillStyle = cols[i]; ctx.fillRect(lx + i * st, ly - 9, 10, 10); text(ctx, s2, lx + i * st + 14, ly, c.mut, 10); });
      text(ctx, "final: " + A.acmr.toFixed(2) + " vs " + B.acmr.toFixed(2), w - 10, ly, c.mut, 10, "right"); },
    extra(bar, refresh) { btn(bar, "Shuffle input", () => { seed += 1; input = shuffled(g.idx, seed); opt = optimize(input, g.vcount); A = analyze(input, g.vcount); B = analyze(opt, g.vcount); refresh(); }); } };
  return run(el, d, animated);
};
