import { define, backdrop, tag, vignette, ramp, css, pal } from "../../../packages/visuals/src/kit.ts";
// Vertex cache optimisation run for real: a 20 x 12 grid mesh in shuffled triangle order (left) and after a port of
// meshoptimizer's meshopt_optimizeVertexCache (right; Forsyth-style vertex scores from the modelled 16-entry cache and
// remaining valence, rescoring only cached vertices). Triangles are coloured by draw order, early = dark, late =
// bright; a line joins the centres of the first 90 triangles drawn. Each side is scored with a 16-entry FIFO cache
// as meshopt_analyzeVertexCache does (ACMR = vertices shaded per triangle).
const CACHE = [0, 0.779, 0.791, 0.789, 0.981, 0.843, 0.726, 0.847, 0.882, 0.867, 0.799, 0.642, 0.613, 0.6, 0.568, 0.372, 0.234], LIVE = [0, 0.995, 0.713, 0.45, 0.404, 0.059, 0.005, 0.147, 0.006];
const score = (pos: number, live: number) => CACHE[1 + pos] + LIVE[Math.min(live, 8)];
function optimize(idx: number[], vc: number) { const fc = idx.length / 3, adj: number[][] = Array.from({ length: vc }, () => []); for (let f = 0; f < fc; f++) for (let k = 0; k < 3; k++) adj[idx[f * 3 + k]].push(f);
  const vs = adj.map((a) => score(-1, a.length)), ts: number[] = []; for (let f = 0; f < fc; f++) ts.push(vs[idx[f * 3]] + vs[idx[f * 3 + 1]] + vs[idx[f * 3 + 2]]); const em = new Uint8Array(fc), out: number[] = []; let cache: number[] = [], cur = 0, cursor = 1;
  while (cur !== -1) { const a = idx[cur * 3], b = idx[cur * 3 + 1], c = idx[cur * 3 + 2]; out.push(a, b, c); em[cur] = 1; ts[cur] = 0; const nc = [a, b, c, ...cache.filter((v) => v !== a && v !== b && v !== c)]; for (const v of [a, b, c]) adj[v].splice(adj[v].indexOf(cur), 1);
    let best = -1, bs = 0; nc.forEach((v, i) => { if (!adj[v].length) return; const sc = score(i >= 16 ? -1 : i, adj[v].length), d = sc - vs[v]; vs[v] = sc; for (const f of adj[v]) { ts[f] += d; if (ts[f] > bs) { bs = ts[f]; best = f; } } });
    cache = nc.slice(0, 16); cur = best; if (cur === -1) { while (cursor < fc && em[cursor]) cursor++; cur = cursor < fc ? cursor : -1; } } return out; }
function acmr(idx: number[], vc: number) { const st = new Uint32Array(vc); let t = 17, x = 0; for (const v of idx) if (t - st[v] > 16) { st[v] = t++; x++; } return x / (idx.length / 3); }
interface S { nx: number; ny: number; a: number[]; b: number[]; ra: number; rb: number }
export default define<S>({ domain: "geometry", seed: 3, params: { nx: 20, ny: 12, cache: 16 }, illustrative: true, animated: false,
  alt: "Two copies of the same flat grid mesh side by side, each triangle coloured by when it is drawn, from dark purple for early to bright cream for late. On the left, in shuffled order, the colours are random speckle and a white line joining the first ninety triangles zigzags all over the grid. On the right, after vertex cache optimisation, the colours sweep in tidy bands and the white line snakes through neighbouring triangles. Labels give 2.86 vertices shaded per triangle on the left and 0.66 on the right.",
  setup: (rand) => { const nx = 20, ny = 12, idx: number[] = []; const V = (x: number, y: number) => y * (nx + 1) + x; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) idx.push(V(x, y), V(x + 1, y), V(x + 1, y + 1), V(x, y), V(x + 1, y + 1), V(x, y + 1));
    const f = idx.length / 3, o = Array.from({ length: f }, (_, i) => i); for (let i = f - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } const a = o.flatMap((t) => [idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]]); const vc = (nx + 1) * (ny + 1); const b = optimize(a, vc);
    return { nx, ny, a, b, ra: acmr(a, vc), rb: acmr(b, vc) }; },
  draw(g, s) { backdrop(g, "geometry"); const { ctx } = g; const p = pal("geometry"); const col = ramp([[0, "#2a1640"], [0.5, p.a], [1, "#fff1c9"]]);
    const panel = (idx: number[], x0: number, label: string, r: number) => { const sz = 14, oy = 92; const P = (v: number): [number, number] => [x0 + (v % (s.nx + 1)) * sz, oy + Math.floor(v / (s.nx + 1)) * sz]; const fc = idx.length / 3; const cen: [number, number][] = [];
      for (let t = 0; t < fc; t++) { const A = P(idx[t * 3]), B = P(idx[t * 3 + 1]), C = P(idx[t * 3 + 2]); ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.lineTo(...C); ctx.closePath(); ctx.fillStyle = css(col(t / (fc - 1))); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 0.6; ctx.stroke(); if (t < 90) cen.push([(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3]); }
      ctx.save(); ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 1.3; ctx.lineJoin = "round"; ctx.beginPath(); cen.forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q))); ctx.stroke(); ctx.restore();
      tag(g, label, x0 + (s.nx * sz) / 2, 72, { align: "center", size: 11, maxW: 290 }); tag(g, r.toFixed(2) + " vertices shaded per triangle", x0 + (s.nx * sz) / 2, 284, { align: "center", size: 10, maxW: 290 }); };
    panel(s.a, 20, "input order (shuffled)", s.ra); panel(s.b, 340, "after vertex cache optimisation", s.rb);
    vignette(g, 0.3); tag(g, "vertex cache optimisation: reorder triangles so shared vertices are reused", 16, 22, { maxW: 520 });
    tag(g, "colour: draw order, dark to bright   white line: first 90 triangles   16-entry FIFO cache", 320, 344, { align: "center", size: 10, maxW: 600 }); } });
