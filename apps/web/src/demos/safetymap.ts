import { run, C, text, slider, type Demo } from "./kit.ts";
// Safety maps as in Brogue CE's updateSafetyMap (Time.c, AGPL-3.0; the demo is a fresh implementation, not a copy):
// 1) Dijkstra distance from the player; 2) unreached cells set to 150, d -> floor(50 d / (50 + d)), times -3;
// 3) a second Dijkstra scan starting from those values; monsters step to the neighbour with the biggest drop (nextStep).
// The loop bonus and per-terrain costs are left out; every floor cell costs 1, 4-way moves. The player walks a fixed
// route; blue monsters flee on the safety map, the grey one naively climbs the plain distance map for comparison.
const MAP = [
  "##############################",
  "#........#..........#........#",
  "#........#..........#........#",
  "#...................#........#",
  "#........#..........#........#",
  "#####.####..........#####.####",
  "#........#..........#........#",
  "#........#######.####........#",
  "#............................#",
  "#........#..........#........#",
  "#........#..........#........#",
  "##############################",
];
const Wd = MAP[0].length, Hd = MAP.length, BIG = 30000; const open = (x: number, y: number) => MAP[y][x] !== "#";
export function scan(dist: Int32Array, blocked: (i: number) => boolean) { const q: number[] = []; for (let i = 0; i < dist.length; i++) if (!blocked(i) && dist[i] < BIG) q.push(i);
  // small grids: repeated relaxation in value order is enough (a bucket or sorted list does the same faster)
  let changed = true; while (changed) { changed = false; for (let i = 0; i < dist.length; i++) { if (blocked(i)) continue; const x = i % Wd, y = (i / Wd) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (y + dy) * Wd + x + dx; if (blocked(n)) continue; if (dist[n] < BIG && dist[n] + 1 < dist[i]) { dist[i] = dist[n] + 1; changed = true; } } } } return q.length; }
export function safetyMap(px: number, py: number) { const N = Wd * Hd, wall = (i: number) => !open(i % Wd, (i / Wd) | 0); const d = new Int32Array(N).fill(BIG); d[py * Wd + px] = 0; scan(d, wall);
  const s = new Int32Array(N); for (let i = 0; i < N; i++) { if (wall(i) || i === py * Wd + px) { s[i] = BIG; continue; } const v = d[i] === BIG ? 150 : d[i]; s[i] = -3 * Math.floor((50 * v) / (50 + v)); }
  scan(s, (i) => wall(i) || i === py * Wd + px); return { d, s }; }
const ROUTE: [number, number][] = [[14, 3], [16, 3], [16, 8], [5, 8], [5, 3], [5, 8], [25, 8], [25, 2], [25, 8], [16, 8], [16, 3], [14, 3]];
export default (el: HTMLElement, animated: boolean) => {
  const F = 600; let every = 3; let state: { m: [number, number][]; naive: [number, number]; k: number } | null = null;
  const route: [number, number][] = []; for (let i = 0; i + 1 < ROUTE.length; i++) { let [x, y] = ROUTE[i]; const [tx, ty] = ROUTE[i + 1]; while (x !== tx || y !== ty) { route.push([x, y]); x += Math.sign(tx - x); if (x === tx) y += Math.sign(ty - y); } } route.push(ROUTE[ROUTE.length - 1]);
  const player = (k: number) => route[Math.floor((k / F) * route.length) % route.length];
  const reset = () => ({ m: [[12, 2], [17, 9], [7, 9]] as [number, number][], naive: [12, 4] as [number, number], k: 0 });
  const advance = (k: number) => { if (!state || k < state.k) state = reset(); while (state.k < k) { state.k++; if (state.k % every) continue; const [px, py] = player(state.k); const { d, s } = safetyMap(px, py); const occ = new Set(state.m.map(([x, y]) => y * Wd + x));
      state.m = state.m.map(([x, y]) => { let best = 0, bx = x, by = y; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (y + dy) * Wd + x + dx; if (s[n] >= BIG || occ.has(n)) continue; const drop = s[y * Wd + x] - s[n]; if (drop > best) { best = drop; bx = x + dx; by = y + dy; } } occ.delete(y * Wd + x); occ.add(by * Wd + bx); return [bx, by]; });
      const [nx, ny] = state.naive; let best = 0, bx = nx, by = ny; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (ny + dy) * Wd + nx + dx; if (!open(nx + dx, ny + dy) || (nx + dx === px && ny + dy === py)) continue; const rise = d[n] - d[ny * Wd + nx]; if (rise > best) { best = rise; bx = nx + dx; by = ny + dy; } } state.naive = [bx, by]; } };
  const d: Demo = { frames: F, fps: 20, aspect: 0.5, caption: "A player walks through three rooms joined by doors and a corridor. The shading is the safety map: brighter cells are safer. Blue monsters flee by stepping to their neighbour with the biggest drop on it, so they head for doorways and other rooms and sometimes slip past the player to get there. The grey monster just moves to whichever neighbour is furthest from the player and soon gets stuck in a corner", render(ctx, w, h, k) {
      advance(k); const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const cs = Math.min((w - 8) / Wd, (h - 24) / Hd), ox = (w - cs * Wd) / 2, oy = 4; const [px, py] = player(k); const { s } = safetyMap(px, py);
      let lo = 0; for (let i = 0; i < s.length; i++) if (s[i] < lo) lo = s[i];
      for (let y = 0; y < Hd; y++) for (let x = 0; x < Wd; x++) { const i = y * Wd + x; if (!open(x, y)) { ctx.fillStyle = c.line; } else { const v = s[i] >= BIG ? 0 : s[i] / lo; ctx.fillStyle = "rgba(92,200,255," + (0.08 + 0.6 * v * v).toFixed(3) + ")"; } ctx.fillRect(ox + x * cs, oy + y * cs, cs - 0.5, cs - 0.5); }
      const dotc = (x: number, y: number, col: string) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(ox + (x + 0.5) * cs, oy + (y + 0.5) * cs, cs * 0.38, 0, 7); ctx.fill(); };
      dotc(px, py, c.a2); state!.m.forEach(([x, y]) => dotc(x, y, c.a1)); dotc(state!.naive[0], state!.naive[1], c.mut);
      text(ctx, "orange player, blue: safety map, grey: naive (furthest neighbour); monsters move every " + every + " player steps", 8, h - 6, c.mut, 10);
    }, extra(bar, refresh) { slider(bar, "monster speed", 1, 6, 1, 7 - every, (v) => { every = 7 - v; state = null; refresh(); }); } };
  return run(el, d, animated);
};
