import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// A path corridor after Detour (DetourCrowd/Source/DetourPathCorridor.cpp, Zlib) on a navmesh made of square cells: the agent slides along walkable
// cells and the visited cells are merged into the front of the corridor at the furthest common cell (dtMergeCorridorStartMoved); every half second a
// ray over the mesh towards a cell ahead splices in a shortcut if it reaches (dtMergeCorridorStartShortcut). Every few seconds a shove pushes the
// agent sideways, off its corridor; the merge reconnects without re-planning. Tap a walkable cell to move the goal (that one re-plans).
const MAP = ["##################", "#........#.......#", "#........#.......#", "#...##...#...#...#", "#...##.......#...#", "#...##...#...#...#", "#........#...#...#", "######.###...#...#", "#............#...#", "#........#.......#", "##################"];
const GW = 18, GH = MAP.length; const walk = (x: number, y: number) => x >= 0 && y >= 0 && x < GW && y < GH && MAP[y][x] === ".";
const id = (x: number, y: number) => y * GW + x;
function bfs(s: number, g: number) { const prev = new Int32Array(GW * GH).fill(-1); const q = [s]; prev[s] = s; while (q.length) { const c = q.shift()!; if (c === g) break; const x = c % GW, y = (c / GW) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (walk(x + dx, y + dy) && prev[id(x + dx, y + dy)] < 0) { prev[id(x + dx, y + dy)] = c; q.push(id(x + dx, y + dy)); } }
  if (prev[g] < 0) return [s]; const p = [g]; while (p[p.length - 1] !== s) p.push(prev[p[p.length - 1]]); return p.reverse(); }
// cells crossed by a segment, in order; stops at the first blocked cell. Returns the cells and the fraction reached.
function cast(ax: number, ay: number, bx: number, by: number) { const res: number[] = []; const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 8) + 1; for (let i = 0; i <= n; i++) { const t = i / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t; const cx = Math.floor(x), cy = Math.floor(y); if (!walk(cx, cy)) return { res, t: (i - 1) / n }; const c = id(cx, cy); if (res[res.length - 1] !== c) res.push(c); } return { res, t: 1 }; }
function mergeMoved(path: number[], visited: number[]) { let fp = -1, fv = -1; for (let i = path.length - 1; i >= 0; i--) { let found = false; for (let j = visited.length - 1; j >= 0; j--) if (path[i] === visited[j]) { fp = i; fv = j; found = true; } if (found) break; }
  if (fp < 0) return path; const head: number[] = []; for (let i = 0; i < visited.length - fv; i++) head.push(visited[visited.length - 1 - i]); return head.concat(path.slice(fp + 1)); }
function mergeShortcut(path: number[], visited: number[]) { let fp = -1, fv = -1; for (let i = path.length - 1; i >= 0; i--) { let found = false; for (let j = visited.length - 1; j >= 0; j--) if (path[i] === visited[j]) { fp = i; fv = j; found = true; } if (found) break; }
  if (fp < 0 || fv <= 0) return path; return visited.slice(0, fv).concat(path.slice(fp)); }
export default (el: HTMLElement, animated: boolean) => {
  const N = 900; let goal = id(16, 9), start = id(1, 1); let st = { x: 1.5, y: 1.5, path: bfs(start, goal), shortcuts: 0, merges: 0 }, lastK = -1; let raycast = true; let L = { ox: 0, oy: 0, s: 1 }; let rand = rng(7);
  const reset = () => { rand = rng(7); st = { x: (start % GW) + 0.5, y: ((start / GW) | 0) + 0.5, path: bfs(start, goal), shortcuts: 0, merges: 0 }; lastK = -1; };
  const step = (k: number) => { const s = st; // steer at the furthest of the next few corridor cells that is in a straight line of sight (a stand-in for findCorners' string pulling)
    let nextC = s.path.length > 1 ? s.path[1] : goal; for (let i = Math.min(s.path.length - 1, 6); i >= 1; i--) { const q = s.path[i]; if (cast(s.x, s.y, (q % GW) + 0.5, ((q / GW) | 0) + 0.5).t > 0.99) { nextC = q; break; } } const tx = (nextC % GW) + 0.5, ty = ((nextC / GW) | 0) + 0.5;
    if (raycast && k % 15 === 0 && s.path.length > 2) { const ahead = s.path[Math.min(s.path.length - 1, 5)]; const gx = (ahead % GW) + 0.5, gy = ((ahead / GW) | 0) + 0.5; const r = cast(s.x, s.y, gx, gy); if (r.res.length > 1 && r.t > 0.99) { const np = mergeShortcut(s.path, r.res); if (np.join() !== s.path.join()) s.shortcuts++; s.path = np; } }
    let dx = tx - s.x, dy = ty - s.y; const dl = Math.hypot(dx, dy) || 1; let sp = Math.min(0.06, dl); dx /= dl; dy /= dl; if (k % 110 === 55) { const a = Math.atan2(dy, dx) + Math.PI / 2; dx = Math.cos(a); dy = Math.sin(a); sp = 0.9; }
    // slide: try the full move, then each axis on its own (a stand-in for moving along the navmesh surface)
    let r = cast(s.x, s.y, s.x + dx * sp, s.y + dy * sp), mx = dx * sp, my = dy * sp; if (r.t < 0.99) { const rx = cast(s.x, s.y, s.x + mx, s.y); const ry = cast(s.x, s.y, s.x, s.y + my); if (rx.t >= ry.t) { r = rx; my = 0; } else { r = ry; mx = 0; } }
    const t = Math.max(0, r.t); s.x += mx * t * 0.999; s.y += my * t * 0.999; const before = s.path.join(); s.path = mergeMoved(s.path, r.res); if (s.path.join() !== before) s.merges++;
    if (Math.hypot(s.x - ((goal % GW) + 0.5), s.y - (((goal / GW) | 0) + 0.5)) < 0.1) { start = goal; let g; do { g = id(1 + ((rand() * (GW - 2)) | 0), 1 + ((rand() * (GH - 2)) | 0)); } while (!walk(g % GW, (g / GW) | 0) || g === start); goal = g; s.path = bfs(id(Math.floor(s.x), Math.floor(s.y)), goal); } };
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "A navmesh of square cells (walls are dark). The agent's corridor is the highlighted list of cells to the goal. Each frame the agent slides along walkable cells and the cells it entered are merged into the front of the corridor. Twice a second a ray towards a cell further ahead replaces the start of the corridor with a straighter run if it reaches. Every few seconds the agent is shoved sideways; the shove cell is merged in and the route still connects, with no re-plan. Tap a walkable cell to move the goal.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); if (k < lastK) reset(); while (lastK < k) { lastK++; step(lastK); }
      const s = Math.min((w - 12) / GW, (h - 34) / GH), ox = (w - GW * s) / 2, oy = 28; L = { ox, oy, s };
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { ctx.fillStyle = walk(x, y) ? c.line : "#06090d"; ctx.fillRect(ox + x * s + 0.5, oy + y * s + 0.5, s - 1, s - 1); }
      st.path.forEach((p, i) => { ctx.fillStyle = c.a1; ctx.globalAlpha = 0.25 + 0.35 * (i === 0 ? 1 : 0); ctx.fillRect(ox + (p % GW) * s + 1, oy + ((p / GW) | 0) * s + 1, s - 2, s - 2); }); ctx.globalAlpha = 1;
      ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(ox + ((goal % GW) + 0.5) * s, oy + (((goal / GW) | 0) + 0.5) * s, s * 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(ox + st.x * s, oy + st.y * s, s * 0.28, 0, Math.PI * 2); ctx.fill();
      text(ctx, "corridor " + st.path.length + " cells   merges " + st.merges + "   shortcuts " + st.shortcuts, 8, 16, c.ink, 11); },
    pointer(x, y, kind) { if (kind !== "down") return false; const gx = Math.floor((x - L.ox) / L.s), gy = Math.floor((y - L.oy) / L.s); if (!walk(gx, gy)) return false; goal = id(gx, gy); st.path = bfs(id(Math.floor(st.x), Math.floor(st.y)), goal); return true; },
    extra(bar, refresh) { const b = btn(bar, "Shortcuts: on", () => { raycast = !raycast; b.textContent = "Shortcuts: " + (raycast ? "on" : "off"); refresh(); }); } };
  return run(el, d, animated);
};
