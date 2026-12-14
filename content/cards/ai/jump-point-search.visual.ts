import { define, backdrop, tag, pal } from "../../../packages/visuals/src/kit.ts";
// Jump point search, run for real against A* on the same seeded 44 x 26 grid of walls (8-connected, diagonal cost
// sqrt 2, octile heuristic, PathFinding.js "always" diagonal rules). Left: every cell A* put on its open list, revealed
// in expansion order. Right: jump point search; pale cells were scanned but never stored, bright ringed cells are the
// jump points it stored. Both end on the same-length path, drawn when each search finishes.
const GW = 44, GH = 26, SQ2 = Math.SQRT2; const oct = (dx: number, dy: number) => (dx < dy ? (SQ2 - 1) * dx + dy : (SQ2 - 1) * dy + dx);
type R = { order: number[][]; scans: number[][]; path: number[]; cost: number };
function search(wall: Uint8Array, s: number, e: number, jps: boolean): R {
  const N = GW * GH, g = new Float64Array(N).fill(Infinity), f = new Float64Array(N), par = new Int32Array(N).fill(-1), st = new Uint8Array(N); const ex = e % GW, ey = (e / GW) | 0;
  const ok = (x: number, y: number) => x >= 0 && y >= 0 && x < GW && y < GH && !wall[y * GW + x]; let scan: number[] = [];
  const jump = (x: number, y: number, px: number, py: number): number => { const dx = x - px, dy = y - py; if (!ok(x, y)) return -1; scan.push(y * GW + x); if (x === ex && y === ey) return y * GW + x;
    if (dx && dy) { if ((ok(x - dx, y + dy) && !ok(x - dx, y)) || (ok(x + dx, y - dy) && !ok(x, y - dy))) return y * GW + x; if (jump(x + dx, y, x, y) >= 0 || jump(x, y + dy, x, y) >= 0) return y * GW + x; }
    else if (dx) { if ((ok(x + dx, y + 1) && !ok(x, y + 1)) || (ok(x + dx, y - 1) && !ok(x, y - 1))) return y * GW + x; }
    else if ((ok(x + 1, y + dy) && !ok(x + 1, y)) || (ok(x - 1, y + dy) && !ok(x - 1, y))) return y * GW + x;
    return jump(x + dx, y + dy, x, y); };
  const nb = (n: number) => { const x = n % GW, y = (n / GW) | 0, o: number[][] = [], p = par[n]; if (!jps || p < 0) { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && ok(x + dx, y + dy)) o.push([x + dx, y + dy]); return o; }
    const dx = Math.sign(x - (p % GW)), dy = Math.sign(y - ((p / GW) | 0));
    if (dx && dy) { if (ok(x, y + dy)) o.push([x, y + dy]); if (ok(x + dx, y)) o.push([x + dx, y]); if (ok(x + dx, y + dy)) o.push([x + dx, y + dy]); if (!ok(x - dx, y)) o.push([x - dx, y + dy]); if (!ok(x, y - dy)) o.push([x + dx, y - dy]); }
    else if (!dx) { if (ok(x, y + dy)) o.push([x, y + dy]); if (!ok(x + 1, y)) o.push([x + 1, y + dy]); if (!ok(x - 1, y)) o.push([x - 1, y + dy]); }
    else { if (ok(x + dx, y)) o.push([x + dx, y]); if (!ok(x, y + 1)) o.push([x + dx, y + 1]); if (!ok(x, y - 1)) o.push([x + dx, y - 1]); } return o; };
  const open = [s]; g[s] = 0; f[s] = oct(Math.abs(ex - (s % GW)), Math.abs(ey - ((s / GW) | 0))); st[s] = 1; const order: number[][] = [], scans: number[][] = [];
  while (open.length) { let bi = 0; for (let i = 1; i < open.length; i++) if (f[open[i]] < f[open[bi]]) bi = i; const n = open.splice(bi, 1)[0]; st[n] = 2; scan = []; const add: number[] = []; if (n === e) { order.push([n]); scans.push([]); break; }
    const x = n % GW, y = (n / GW) | 0; for (const [nx, ny] of nb(n)) { const m = jps ? jump(nx, ny, x, y) : ny * GW + nx; if (m < 0 || st[m] === 2) continue; const ng = g[n] + oct(Math.abs((m % GW) - x), Math.abs(((m / GW) | 0) - y)); if (ng < g[m]) { g[m] = ng; f[m] = ng + oct(Math.abs(ex - (m % GW)), Math.abs(ey - ((m / GW) | 0))); par[m] = n; if (!st[m]) { st[m] = 1; open.push(m); add.push(m); } } }
    order.push([n, ...add]); scans.push(scan); }
  const path: number[] = []; if (st[e] === 2) for (let c = e; c >= 0; c = par[c]) path.push(c); return { order, scans, path, cost: g[e] };
}
type S = { wall: Uint8Array; A: R; J: R; s: number; e: number };
export default define<S>({ domain: "ai", seed: 21, params: { grid: GW + " x " + GH, diagonal: "always", heuristic: "octile" }, illustrative: false, animated: true, seconds: 10, stillAt: 0.92,
  alt: "Two copies of the same walled grid side by side. On the left, A* has filled most of the open space between a start dot on the left and a goal dot on the right with green cells it stored. On the right, jump point search has only a scatter of pale orange scanned lines and a handful of bright ringed jump points, yet both draw the same orange shortest path around the walls. Labels give the count of stored cells for each.",
  setup(rand) { const wall = new Uint8Array(GW * GH); for (let i = 0; i < 16; i++) { const v = rand() < 0.55, x = 4 + Math.floor(rand() * (GW - 8)), y = Math.floor(rand() * GH), L = 5 + Math.floor(rand() * 11); for (let k = 0; k < L; k++) { const X = v ? x : x + k, Y = v ? y + k : y; if (X < GW && Y < GH) wall[Y * GW + X] = 1; } }
    const s = 13 * GW + 1, e = 13 * GW + GW - 2; wall[s] = 0; wall[e] = 0; return { wall, s, e, A: search(wall, s, e, false), J: search(wall, s, e, true) }; },
  draw(g, S) { backdrop(g, "ai", false); const { ctx } = g; const p = pal("ai"); const cs = 6.6, pw = GW * cs, ph = GH * cs, y0 = 72; const T = Math.min(1, g.t / 0.85);
    const panel = (R: R, x0: number, jps: boolean, name: string) => { const n = Math.floor(R.order.length * T); const done = n >= R.order.length; ctx.fillStyle = "rgba(255,255,255,0.04)"; ctx.fillRect(x0, y0, pw, ph);
      const cell = (i: number, col: string, a: number) => { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(x0 + (i % GW) * cs + 0.4, y0 + ((i / GW) | 0) * cs + 0.4, cs - 0.8, cs - 0.8); };
      let stored = 1; const jp: number[] = []; for (let i = 0; i < n; i++) { if (jps) R.scans[i].forEach((m) => cell(m, p.b, 0.22)); R.order[i].forEach((m, j) => { if (j) { stored++; jp.push(m); } cell(m, p.a, j ? 0.45 : 0.85); }); }
      ctx.globalAlpha = 1; for (let i = 0; i < S.wall.length; i++) if (S.wall[i]) cell(i, "#c9d4e0", 0.9); ctx.globalAlpha = 1;
      if (jps) { ctx.strokeStyle = p.glow; ctx.lineWidth = 1.3; jp.forEach((m) => { ctx.beginPath(); ctx.arc(x0 + ((m % GW) + 0.5) * cs, y0 + (((m / GW) | 0) + 0.5) * cs, cs * 0.62, 0, 6.283); ctx.stroke(); }); }
      if (done) { ctx.save(); ctx.strokeStyle = p.b; ctx.lineWidth = 2.4; ctx.shadowColor = p.b; ctx.shadowBlur = 8; ctx.beginPath(); R.path.forEach((m, j) => { const X = x0 + ((m % GW) + 0.5) * cs, Y = y0 + (((m / GW) | 0) + 0.5) * cs; if (j) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); ctx.stroke(); ctx.restore(); }
      for (const [m, col] of [[S.s, p.glow], [S.e, p.b]] as [number, string][]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x0 + ((m % GW) + 0.5) * cs, y0 + (((m / GW) | 0) + 0.5) * cs, cs * 0.7, 0, 6.283); ctx.fill(); }
      tag(g, name + ": " + stored + " cells stored", x0, y0 - 18, { maxW: pw }); if (done) tag(g, "path cost " + R.cost.toFixed(2), x0, y0 + ph + 18, { size: 10, maxW: pw }); };
    panel(S.A, 14, false, "A*"); panel(S.J, 14 + pw + 14, true, "Jump point search");
    tag(g, "same grid, same shortest path; JPS only stores cells where the path could turn", 320, 30, { align: "center", maxW: 600 }); } });
