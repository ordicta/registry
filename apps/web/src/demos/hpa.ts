import { run, C, text, slider, type Demo } from "./kit.ts";
// Hierarchical pathfinding following the hierarchical_pathfinding crate (MIT): the grid is cut into chunks, border nodes
// sit at the ends of open runs (plus cheaper tiles and the middle of runs longer than 6), nodes in a chunk are joined by
// bounded Dijkstra searches, and a query searches the node graph. The animation compares the tiles plain A* expands with
// the nodes the hierarchical search expands for the same start and goal.
type Pt = [number, number];
const GW = 32, GH = 20;
function makeGrid(seed: number) { let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; const g = new Int8Array(GW * GH);
  for (let k = 0; k < 9; k++) { const vert = r() < 0.5; const x = Math.floor(r() * GW), y = Math.floor(r() * GH), L = 4 + Math.floor(r() * 9); for (let i = 0; i < L; i++) { const xx = vert ? x : x + i, yy = vert ? y + i : y; if (xx < GW && yy < GH) g[yy * GW + xx] = 1; } }
  g[1 * GW + 1] = 0; g[(GH - 2) * GW + GW - 2] = 0; return g; }
function sideNodes(open: boolean[]) { const out: number[] = []; let gs = -1; for (let i = 0; i <= open.length; i++) { const o = i < open.length && open[i]; if (o && gs < 0) gs = i; if (!o && gs >= 0) { const ge = i - 1; out.push(gs); if (ge !== gs) out.push(ge); if (ge - gs + 1 > 6) out.push(Math.floor((gs + ge) / 2)); gs = -1; } } return out; }
function astar(g: Int8Array, s: Pt, t: Pt, inside: (x: number, y: number) => boolean) { const key = (x: number, y: number) => y * GW + x; const gS = new Map<number, number>(); const prev = new Map<number, number>(); const open: [number, number][] = []; const order: number[] = [];
  const h = (x: number, y: number) => Math.abs(x - t[0]) + Math.abs(y - t[1]); gS.set(key(...s), 0); open.push([h(...s), key(...s)]); const closed = new Set<number>();
  while (open.length) { open.sort((a, b) => a[0] - b[0]); const [, k] = open.shift()!; if (closed.has(k)) continue; closed.add(k); order.push(k); const x = k % GW, y = (k / GW) | 0; if (x === t[0] && y === t[1]) break;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH || g[ny * GW + nx] || !inside(nx, ny)) continue; const nk = key(nx, ny); const ng = gS.get(k)! + 1; if (ng < (gS.get(nk) ?? 1e9)) { gS.set(nk, ng); prev.set(nk, k); open.push([ng + h(nx, ny), nk]); } } }
  const path: number[] = []; let c: number | undefined = key(...t); if (!gS.has(c)) return { order, path, cost: Infinity }; while (c !== undefined) { path.unshift(c); c = prev.get(c); } return { order, path, cost: gS.get(key(...t))! }; }
function build(g: Int8Array, cs: number) { const nodes: Pt[] = []; const idx = new Map<number, number>(); const add = (x: number, y: number) => { const k = y * GW + x; if (!idx.has(k)) { idx.set(k, nodes.length); nodes.push([x, y]); } };
  for (let cx = cs; cx < GW; cx += cs) for (let y0 = 0; y0 < GH; y0 += cs) { const ys: number[] = []; for (let y = y0; y < Math.min(GH, y0 + cs); y++) ys.push(y); for (const i of sideNodes(ys.map((y) => !g[y * GW + cx - 1] && !g[y * GW + cx]))) { add(cx - 1, ys[i]); add(cx, ys[i]); } }
  for (let cy = cs; cy < GH; cy += cs) for (let x0 = 0; x0 < GW; x0 += cs) { const xs: number[] = []; for (let x = x0; x < Math.min(GW, x0 + cs); x++) xs.push(x); for (const i of sideNodes(xs.map((x) => !g[(cy - 1) * GW + x] && !g[cy * GW + x]))) { add(xs[i], cy - 1); add(xs[i], cy); } }
  const chunk = (p: Pt) => Math.floor(p[0] / cs) + 100 * Math.floor(p[1] / cs); const edges: { a: number; b: number; c: number; path: number[] }[] = [];
  for (let a = 0; a < nodes.length; a++) for (let b = a + 1; b < nodes.length; b++) { const A = nodes[a], B = nodes[b]; if (chunk(A) === chunk(B)) { const ch = chunk(A); const r = astar(g, A, B, (x, y) => chunk([x, y]) === ch); if (r.cost < Infinity) edges.push({ a, b, c: r.cost, path: r.path }); } else if (Math.abs(A[0] - B[0]) + Math.abs(A[1] - B[1]) === 1) edges.push({ a, b, c: 1, path: [A[1] * GW + A[0], B[1] * GW + B[0]] }); }
  return { nodes, edges, chunk }; }
function query(g: Int8Array, cs: number, H: ReturnType<typeof build>, s: Pt, t: Pt) { const { nodes, edges, chunk } = H; const n = nodes.length; const adj: { to: number; c: number; e: number }[][] = Array.from({ length: n + 2 }, () => []);
  edges.forEach((e, i) => { adj[e.a].push({ to: e.b, c: e.c, e: i }); adj[e.b].push({ to: e.a, c: e.c, e: i }); }); const extra: number[][] = [];
  const link = (p: Pt, id: number) => { for (let i = 0; i < n; i++) if (chunk(nodes[i]) === chunk(p)) { const ch = chunk(p); const r = astar(g, p, nodes[i], (x, y) => chunk([x, y]) === ch); if (r.cost < Infinity) { extra.push(r.path); adj[id].push({ to: i, c: r.cost, e: -extra.length }); adj[i].push({ to: id, c: r.cost, e: -extra.length }); } } };
  link(s, n); link(t, n + 1); const dist = new Array(n + 2).fill(Infinity), prev = new Array(n + 2).fill(-1), pe = new Array(n + 2).fill(0); dist[n] = 0; const done = new Array(n + 2).fill(false); const order: number[] = [];
  const P = (i: number): Pt => (i === n ? s : i === n + 1 ? t : nodes[i]); const h = (i: number) => Math.abs(P(i)[0] - t[0]) + Math.abs(P(i)[1] - t[1]);
  for (;;) { let u = -1; for (let i = 0; i < n + 2; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] + h(i) < dist[u] + h(u))) u = i; if (u < 0) break; done[u] = true; order.push(u); if (u === n + 1) break; for (const { to, c, e } of adj[u]) if (dist[u] + c < dist[to]) { dist[to] = dist[u] + c; prev[to] = u; pe[to] = e; } }
  const route: number[] = []; let c = n + 1; while (c !== n && prev[c] >= 0) { const e = pe[c]; const seg = e < 0 ? extra[-e - 1] : edges[e].path; const a = P(prev[c]); const segA = seg[0] === a[1] * GW + a[0] ? seg : [...seg].reverse(); route.unshift(...segA.slice(1)); c = prev[c]; } if (c === n) route.unshift(s[1] * GW + s[0]);
  return { order: order.map(P), route, cost: dist[n + 1] }; }
export default (el: HTMLElement, animated: boolean) => {
  let cs = 8; const g = makeGrid(11); const s: Pt = [1, 1], t: Pt = [GW - 2, GH - 2]; let H = build(g, cs); let flat = astar(g, s, t, () => true); let hq = query(g, cs, H, s, t);
  const N = 120; const d: Demo = { frames: N, fps: 24, aspect: 0.72, caption: "Hierarchical pathfinding: plain A* expands tiles one by one (left half of the animation) while the hierarchical search expands only chunk-border nodes connected by cached in-chunk paths (right half); counts and path costs are shown for the same start and goal",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const top = 34; const cell = Math.min((w - 16) / GW, (h - top - 30) / GH); const ox = (w - cell * GW) / 2, oy = top;
      const phase = k < N / 2 ? 0 : 1; const f = (k % (N / 2)) / (N / 2 - 1);
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { ctx.fillStyle = g[y * GW + x] ? c.mut : c.line; ctx.fillRect(ox + x * cell + 0.5, oy + y * cell + 0.5, cell - 1, cell - 1); }
      ctx.strokeStyle = c.ink; ctx.globalAlpha = 0.5; ctx.lineWidth = 1.5; for (let x = cs; x < GW; x += cs) { ctx.beginPath(); ctx.moveTo(ox + x * cell, oy); ctx.lineTo(ox + x * cell, oy + GH * cell); ctx.stroke(); } for (let y = cs; y < GH; y += cs) { ctx.beginPath(); ctx.moveTo(ox, oy + y * cell); ctx.lineTo(ox + GW * cell, oy + y * cell); ctx.stroke(); } ctx.globalAlpha = 1;
      if (phase === 0) { const m = Math.floor(f * flat.order.length); ctx.fillStyle = c.a3; ctx.globalAlpha = 0.55; for (let i = 0; i < m; i++) { const q = flat.order[i]; ctx.fillRect(ox + (q % GW) * cell + 1, oy + ((q / GW) | 0) * cell + 1, cell - 2, cell - 2); } ctx.globalAlpha = 1;
        if (f > 0.98) { ctx.fillStyle = c.a2; for (const q of flat.path) ctx.fillRect(ox + (q % GW) * cell + cell * 0.3, oy + ((q / GW) | 0) * cell + cell * 0.3, cell * 0.4, cell * 0.4); }
        text(ctx, "plain A*: tiles expanded " + m + " of " + flat.order.length + (f > 0.98 ? ", path cost " + flat.cost : ""), 8, 18, c.ink, 12); }
      else { ctx.fillStyle = c.a1; for (const p of H.nodes) { ctx.beginPath(); ctx.arc(ox + (p[0] + 0.5) * cell, oy + (p[1] + 0.5) * cell, cell * 0.28, 0, 7); ctx.fill(); }
        const m = Math.floor(f * hq.order.length); ctx.strokeStyle = c.a2; ctx.lineWidth = 2; for (let i = 0; i < m; i++) { const p = hq.order[i]; ctx.beginPath(); ctx.arc(ox + (p[0] + 0.5) * cell, oy + (p[1] + 0.5) * cell, cell * 0.45, 0, 7); ctx.stroke(); }
        if (f > 0.98) { ctx.fillStyle = c.a2; for (const q of hq.route) ctx.fillRect(ox + (q % GW) * cell + cell * 0.3, oy + ((q / GW) | 0) * cell + cell * 0.3, cell * 0.4, cell * 0.4); }
        text(ctx, "HPA*: " + H.nodes.length + " nodes, " + H.edges.length + " cached edges; expanded " + m + " of " + hq.order.length + (f > 0.98 ? ", path cost " + hq.cost : ""), 8, 18, c.ink, 12); }
      ctx.fillStyle = c.a2; for (const p of [s, t]) { ctx.beginPath(); ctx.arc(ox + (p[0] + 0.5) * cell, oy + (p[1] + 0.5) * cell, cell * 0.45, 0, 7); ctx.fill(); }
      text(ctx, phase === 0 ? "violet: tiles A* looked at" : "blue: border nodes; orange rings: nodes the graph search looked at", 8, h - 10, c.mut, 11); },
    extra(bar, refresh) { slider(bar, "chunk size", 4, 10, 1, cs, (v) => { cs = v; H = build(g, cs); hq = query(g, cs, H, s, t); refresh(); }); } };
  return run(el, d, animated);
};
