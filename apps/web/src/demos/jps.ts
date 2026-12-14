import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// Jump point search against plain A*, on the same 8-connected grid (diagonal moves cost sqrt 2, octile heuristic).
// The JPS rules follow PathFinding.js's JPFAlwaysMoveDiagonally: a straight scan stops at a wall, the goal or a cell
// with a forced neighbour; a diagonal scan stops when either of its two straight scans finds something. Only the
// cells where a scan stops are put on the open list. The top panel shows A* opening cells one expansion at a time;
// the bottom panel shows JPS: pale cells were only scanned (looked at, never stored), ringed cells are jump points.
// Tap a cell to add or remove a wall.
const GW = 30, GH = 17;
type Res = { order: number[][]; opened: number; path: number[]; scans: number[][] };
const SQ2 = Math.SQRT2; const oct = (dx: number, dy: number) => (dx < dy ? (SQ2 - 1) * dx + dy : (SQ2 - 1) * dy + dx);
function search(wall: Uint8Array, sx: number, sy: number, ex: number, ey: number, jps: boolean): Res {
  const N = GW * GH, g = new Float64Array(N).fill(Infinity), f = new Float64Array(N), par = new Int32Array(N).fill(-1), st = new Uint8Array(N);
  const ok = (x: number, y: number) => x >= 0 && y >= 0 && x < GW && y < GH && !wall[y * GW + x];
  const open: number[] = []; const order: number[][] = []; const scans: number[][] = []; let opened = 1; const s = sy * GW + sx, e = ey * GW + ex;
  g[s] = 0; f[s] = oct(Math.abs(ex - sx), Math.abs(ey - sy)); open.push(s); st[s] = 1;
  let scan: number[] = [];
  const jump = (x: number, y: number, px: number, py: number): number => { const dx = x - px, dy = y - py; if (!ok(x, y)) return -1; scan.push(y * GW + x); if (x === ex && y === ey) return y * GW + x;
    if (dx && dy) { if ((ok(x - dx, y + dy) && !ok(x - dx, y)) || (ok(x + dx, y - dy) && !ok(x, y - dy))) return y * GW + x; if (jump(x + dx, y, x, y) >= 0 || jump(x, y + dy, x, y) >= 0) return y * GW + x; }
    else if (dx) { if ((ok(x + dx, y + 1) && !ok(x, y + 1)) || (ok(x + dx, y - 1) && !ok(x, y - 1))) return y * GW + x; }
    else { if ((ok(x + 1, y + dy) && !ok(x + 1, y)) || (ok(x - 1, y + dy) && !ok(x - 1, y))) return y * GW + x; }
    return jump(x + dx, y + dy, x, y); };
  const nbrs = (n: number): number[][] => { const x = n % GW, y = (n / GW) | 0, out: number[][] = []; const p = par[n];
    if (!jps || p < 0) { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && ok(x + dx, y + dy)) out.push([x + dx, y + dy]); return out; }
    const px = p % GW, py = (p / GW) | 0, dx = Math.sign(x - px), dy = Math.sign(y - py);
    if (dx && dy) { if (ok(x, y + dy)) out.push([x, y + dy]); if (ok(x + dx, y)) out.push([x + dx, y]); if (ok(x + dx, y + dy)) out.push([x + dx, y + dy]); if (!ok(x - dx, y)) out.push([x - dx, y + dy]); if (!ok(x, y - dy)) out.push([x + dx, y - dy]); }
    else if (dx === 0) { if (ok(x, y + dy)) out.push([x, y + dy]); if (!ok(x + 1, y)) out.push([x + 1, y + dy]); if (!ok(x - 1, y)) out.push([x - 1, y + dy]); }
    else { if (ok(x + dx, y)) out.push([x + dx, y]); if (!ok(x, y + 1)) out.push([x + dx, y + 1]); if (!ok(x, y - 1)) out.push([x + dx, y - 1]); }
    return out; };
  while (open.length) { let bi = 0; for (let i = 1; i < open.length; i++) if (f[open[i]] < f[open[bi]]) bi = i; const n = open[bi]; open.splice(bi, 1); st[n] = 2; const x = n % GW, y = (n / GW) | 0;
    const added: number[] = []; scan = [];
    if (n === e) { order.push(added); scans.push(scan); break; }
    for (const [nx, ny] of nbrs(n)) { let m: number; if (jps) { m = jump(nx, ny, x, y); if (m < 0) continue; } else m = ny * GW + nx; if (st[m] === 2) continue;
      const mx = m % GW, my = (m / GW) | 0, ng = g[n] + oct(Math.abs(mx - x), Math.abs(my - y)); if (st[m] === 0 || ng < g[m]) { g[m] = ng; f[m] = ng + oct(Math.abs(ex - mx), Math.abs(ey - my)); par[m] = n; if (st[m] === 0) { st[m] = 1; open.push(m); opened++; added.push(m); } } }
    order.push([n, ...added]); scans.push(scan); }
  const path: number[] = []; if (st[e] === 2) for (let c = e; c >= 0; c = par[c]) path.push(c);
  return { order, opened, path, scans };
}
export default (el: HTMLElement, animated: boolean) => {
  let seed = 3; const wall = new Uint8Array(GW * GH); const sx = 1, sy = 8, ex = GW - 2, ey = 8;
  const build = () => { wall.fill(0); const R = rng(seed); for (let i = 0; i < 9; i++) { const vert = R() < 0.6, x = 3 + Math.floor(R() * (GW - 6)), y = Math.floor(R() * GH), L = 4 + Math.floor(R() * 8); for (let k = 0; k < L; k++) { const X = vert ? x : x + k, Y = vert ? y + k : y; if (X >= 0 && Y >= 0 && X < GW && Y < GH) wall[Y * GW + X] = 1; } } wall[sy * GW + sx] = 0; wall[ey * GW + ex] = 0; };
  let A: Res, J: Res; const solve = () => { A = search(wall, sx, sy, ex, ey, false); J = search(wall, sx, sy, ex, ey, true); };
  build(); solve();
  let geo = { x0: 10, cs: 10, y1: 30, y2: 200 };
  const d: Demo = { frames: 420, fps: 30, aspect: 1.32, caption: "Top: A* opens cells one by one. Bottom: jump point search scans straight lines and stores only the cells where a path could turn; both find the same shortest path", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const cs = Math.min((w - 20) / GW, (h - 96) / (2 * GH)); const pw = cs * GW, x0 = (w - pw) / 2, y1 = 26, y2 = y1 + cs * GH + 36; geo = { x0, cs, y1, y2 };
    const tick = Math.floor((k / 420) * (Math.max(A.order.length, J.order.length) * 1.25 + 4));
    const panel = (R: Res, y0: number, jps: boolean, label: string) => { const shown = Math.min(tick, R.order.length); const done = tick >= R.order.length;
      ctx.fillStyle = c.line; ctx.globalAlpha = 0.25; ctx.fillRect(x0, y0, pw, cs * GH); ctx.globalAlpha = 1;
      const opened = new Set<number>(), closed = new Set<number>(), scanned = new Set<number>(); opened.add(sy * GW + sx);
      for (let i = 0; i < shown; i++) { const [n, ...add] = R.order[i]; if (n !== undefined) closed.add(n); add.forEach((m) => opened.add(m)); if (jps) R.scans[i].forEach((m) => scanned.add(m)); }
      const cell = (i: number, col: string, a = 1) => { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(x0 + (i % GW) * cs + 0.5, y0 + ((i / GW) | 0) * cs + 0.5, cs - 1, cs - 1); ctx.globalAlpha = 1; };
      scanned.forEach((i) => cell(i, c.a2, 0.28)); opened.forEach((i) => cell(i, c.a1, closed.has(i) ? 0.75 : 0.4));
      for (let i = 0; i < wall.length; i++) if (wall[i]) cell(i, c.ink, 0.85);
      if (jps) { ctx.strokeStyle = c.a1; ctx.lineWidth = 1.5; opened.forEach((i) => { ctx.beginPath(); ctx.arc(x0 + (i % GW + 0.5) * cs, y0 + (((i / GW) | 0) + 0.5) * cs, cs * 0.45, 0, 6.283); ctx.stroke(); }); }
      if (done && R.path.length) { ctx.strokeStyle = c.a2; ctx.lineWidth = 2.5; ctx.beginPath(); R.path.forEach((i, j) => { const X = x0 + (i % GW + 0.5) * cs, Y = y0 + (((i / GW) | 0) + 0.5) * cs; if (j) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); ctx.stroke(); }
      for (const [x, y, col] of [[sx, sy, c.a1], [ex, ey, c.a2]] as [number, number, string][]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x0 + (x + 0.5) * cs, y0 + (y + 0.5) * cs, cs * 0.42, 0, 6.283); ctx.fill(); }
      let opN = 0; for (let i = 0; i < shown; i++) opN += R.order[i].length - 1;
      text(ctx, label + ": " + (opN + 1) + " cells stored" + (jps ? ", " + scanned.size + " scanned" : "") + (done ? (R.path.length ? "" : ", no path") : ""), x0, y0 - 7, c.ink, 11); };
    panel(A, y1, false, "A*"); panel(J, y2, true, "Jump point search");
    text(ctx, "pale orange: scanned only; ringed: jump points; tap to edit walls", x0, h - 10, c.mut, 10); },
    pointer(x, y, kind) { if (kind !== "down") return false; const { x0, cs, y1, y2 } = geo; const gx = Math.floor((x - x0) / cs); let gy = Math.floor((y - y1) / cs); if (gy >= GH) gy = Math.floor((y - y2) / cs); if (gx < 0 || gx >= GW || gy < 0 || gy >= GH) return false; if ((gx === sx && gy === sy) || (gx === ex && gy === ey)) return false; wall[gy * GW + gx] ^= 1; solve(); return true; },
    extra(bar, refresh) { btn(bar, "New walls", () => { seed++; build(); solve(); refresh(); }); } };
  return run(el, d, animated);
};
