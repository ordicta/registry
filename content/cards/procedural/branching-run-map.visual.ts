import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Slay-the-spire style map: floors bottom to top, paths walk upward without crossing diagonals.
const COLS = 6, FLOORS = 9;
const kinds = ["fight", "fight", "event", "shop", "rest", "elite", "treasure"];
const kcol: Record<string, string> = { fight: "#e0604f", event: "#c79bff", shop: "#ffd25a", rest: "#b6f27c", elite: "#ff7ad9", treasure: "#7fd4ff", boss: "#ff4a4a", start: "#ffffff" };
export default define<null>({ domain: "procedural", seed: 21, params: { cols: COLS, floors: FLOORS }, illustrative: true, animated: true, seconds: 12, stillAt: 6,
  alt: "A branching run map drawn from bottom to top. Nodes sit on a grid of columns and floors, coloured by type: fights, events, shops, rests, elites and treasure, ending in a single boss at the top. Lines connect each node to one to three nodes on the next floor, and diagonal lines never cross. Over the loop the map is drawn floor by floor, then a route is highlighted from the start to the boss, then a new seed draws a different map.",
  setup: () => null,
  draw(g) { backdrop(g, "procedural", false); const { ctx } = g;
    const T = g.t % 12, seed = 1 + Math.floor(g.t / 12) % 5 + Math.floor(T / 12);
    const r = rng(seed * 97 + 3);
    const nodes: { f: number; c: number; k: string }[][] = [];
    for (let f = 0; f < FLOORS; f++) { const n = f === 0 ? 3 : 3 + Math.floor(r() * 3); const cols: number[] = []; while (cols.length < n) { const c = Math.floor(r() * COLS); if (!cols.includes(c)) cols.push(c); } cols.sort((a, b) => a - b);
      nodes.push(cols.map(c => ({ f, c, k: f === 0 ? "fight" : f === FLOORS - 1 ? "rest" : kinds[Math.floor(r() * kinds.length)] }))); }
    const edges: [number, number, number, number][] = [];
    for (let f = 0; f + 1 < FLOORS; f++) { const A = nodes[f], B = nodes[f + 1]; const used = new Set<number>();
      A.forEach((a, i) => { const cand = B.map((b, j) => ({ j, d: Math.abs(b.c - a.c) })).sort((x, y) => x.d - y.d); const want = 1 + Math.floor(r() * 2); let n = 0;
        for (const { j } of cand) { if (n >= want) break; const b = B[j]; const cross = edges.some(e => e[0] === f && ((e[1] < a.c && e[3] > b.c) || (e[1] > a.c && e[3] < b.c))); if (cross) continue; edges.push([f, a.c, b.c, b.c]); used.add(j); n++; } });
      B.forEach((b, j) => { if (!used.has(j)) { const a = A.reduce((m, x) => Math.abs(x.c - b.c) < Math.abs(m.c - b.c) ? x : m, A[0]); edges.push([f, a.c, b.c, b.c]); } }); }
    const X = (c: number) => 90 + c * 70, Y = (f: number) => 318 - f * 30;
    const shown = T < 4 ? (T / 4) * (FLOORS - 1) : FLOORS - 1;
    for (const [f, c0, , c1] of edges) { if (f + 1 > shown + 0.01) continue; ctx.strokeStyle = "rgba(220,210,240,0.35)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(c0), Y(f)); ctx.lineTo(X(c1), Y(f + 1)); ctx.stroke(); }
    // route
    if (T > 4.5) { let c = nodes[0][Math.floor(r() * nodes[0].length)].c; const rr = rng(seed * 13 + 1); const route: [number, number][] = [[c, 0]];
      for (let f = 0; f + 1 < FLOORS; f++) { const outs = edges.filter(e => e[0] === f && e[1] === c); const pick = outs[Math.floor(rr() * outs.length)]; c = pick ? pick[3] : c; route.push([c, f + 1]); }
      const upto = Math.min(FLOORS - 1, (T - 4.5) / 2.5 * (FLOORS - 1));
      ctx.strokeStyle = "#ffd25a"; ctx.lineWidth = 3; ctx.beginPath(); route.forEach(([cc, f], i) => { if (f > upto) return; i ? ctx.lineTo(X(cc), Y(f)) : ctx.moveTo(X(cc), Y(f)); }); ctx.stroke(); }
    nodes.forEach((row, f) => { if (f > shown + 0.01) return; row.forEach(n => { dot(ctx, X(n.c), Y(f), 8, "#120e1c"); dot(ctx, X(n.c), Y(f), 6.5, kcol[n.k]); }); });
    if (shown >= FLOORS - 1) { ctx.strokeStyle = "rgba(220,210,240,0.35)"; for (const n of nodes[FLOORS - 1]) { ctx.beginPath(); ctx.moveTo(X(n.c), Y(FLOORS - 1)); ctx.lineTo(X(2.5), Y(FLOORS - 1) - 34); ctx.stroke(); } dot(ctx, X(2.5), Y(FLOORS - 1) - 34, 12, kcol.boss, 6); tag(g, "boss", X(2.5) + 18, Y(FLOORS - 1) - 34, { size: 9, color: MUTED }); }
    const legend = ["fight", "elite", "event", "shop", "rest", "treasure"]; legend.forEach((k, i) => { dot(ctx, 500, 90 + i * 26, 6, kcol[k]); tag(g, k, 514, 94 + i * 26, { size: 9, color: MUTED }); });
    tag(g, T < 4 ? "paths laid floor by floor" : T < 7 ? "one route to the boss" : "another seed, another map", 490, 280, { size: 9, color: pal("procedural").a, maxW: 145 });
    vignette(g, 0.25); tag(g, "Branching run map: seeded floors, paths that never cross", 16, 24, { maxW: 610, color: INK }); } });
