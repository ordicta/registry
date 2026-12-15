import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// A path corridor following Detour's dtPathCorridor (DetourCrowd/Source/DetourPathCorridor.cpp, Zlib) on a navmesh of square cells: the agent steers
// at the furthest visible corridor cell, slides along walkable cells, and merges the cells it entered into the front of the corridor
// (dtMergeCorridorStartMoved); every 15 steps a ray ahead splices in a shortcut (dtMergeCorridorStartShortcut); twice it is shoved sideways off its
// route. The picture shows the first planned corridor, the agent's actual trail, the shove points and the corridor left at the end.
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
type S = { first: number[]; trail: [number, number][]; shoves: [number, number][]; last: number[]; merges: number; shortcuts: number; goal: number };
export default define<S>({ domain: "ai", seed: 9, params: { cells: GW + "x" + GH, steps: 260, shoves: 2 }, illustrative: true, animated: false,
  alt: "A top-down map of square floor cells with dark wall blocks, laid out as two rooms joined by gaps. A faint blue band of cells shows the corridor first planned from the top-left corner to the goal at the bottom right, following a staircase of cells. A bright white line shows the path the agent actually walked: straighter than the staircase, cutting diagonally across open floor. Two orange markers show where the agent was shoved sideways off its corridor and then carried on without re-planning. By the time the agent reaches the goal the corridor has shrunk to the goal cell alone. Labels give the number of merges and shortcuts.",
  setup: () => { const goal = id(16, 9); let x = 1.5, y = 1.5; let path = bfs(id(1, 1), goal); const first = path.slice(); const trail: [number, number][] = [[x, y]], shoves: [number, number][] = []; let merges = 0, shortcuts = 0;
    for (let k = 0; k < 260; k++) {
      if (k % 15 === 0 && path.length > 2) { const ah = path[Math.min(path.length - 1, 5)]; const r = cast(x, y, (ah % GW) + 0.5, ((ah / GW) | 0) + 0.5); if (r.res.length > 1 && r.t > 0.99) { const np = mergeShortcut(path, r.res); if (np.join() !== path.join()) shortcuts++; path = np; } }
      let nc = path.length > 1 ? path[1] : goal; for (let i = Math.min(path.length - 1, 6); i >= 1; i--) { const q = path[i]; if (cast(x, y, (q % GW) + 0.5, ((q / GW) | 0) + 0.5).t > 0.99) { nc = q; break; } }
      let dx = (nc % GW) + 0.5 - x, dy = ((nc / GW) | 0) + 0.5 - y; const dl = Math.hypot(dx, dy) || 1; let sp = Math.min(0.12, dl); dx /= dl; dy /= dl; if (k === 35 || k === 95) { const a = Math.atan2(dy, dx) + Math.PI / 2; dx = Math.cos(a); dy = Math.sin(a); sp = 0.9; shoves.push([x, y]); }
      let mx = dx * sp, my = dy * sp; let r = cast(x, y, x + mx, y + my); if (r.t < 0.99) { const rx = cast(x, y, x + mx, y), ry = cast(x, y, x, y + my); if (rx.t >= ry.t) { r = rx; my = 0; } else { r = ry; mx = 0; } }
      const t = Math.max(0, r.t); x += mx * t * 0.999; y += my * t * 0.999; const before = path.join(); path = mergeMoved(path, r.res); if (path.join() !== before) merges++; trail.push([x, y]);
      if (Math.hypot(x - ((goal % GW) + 0.5), y - (((goal / GW) | 0) + 0.5)) < 0.1) break; }
    return { first, trail, shoves, last: path, merges, shortcuts, goal }; },
  draw(g, s) { backdrop(g, "ai", false); const p = pal("ai"); const { ctx } = g; const cs = Math.min(600 / GW, 290 / GH), ox = (640 - GW * cs) / 2, oy = 44;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { ctx.fillStyle = walk(x, y) ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.55)"; ctx.fillRect(ox + x * cs + 1, oy + y * cs + 1, cs - 2, cs - 2); }
    for (const c of s.first) { ctx.fillStyle = "rgba(92,200,255,0.18)"; ctx.fillRect(ox + (c % GW) * cs + 2, oy + ((c / GW) | 0) * cs + 2, cs - 4, cs - 4); }
    for (const c of s.last) { ctx.fillStyle = "rgba(92,200,255,0.5)"; ctx.fillRect(ox + (c % GW) * cs + 4, oy + ((c / GW) | 0) * cs + 4, cs - 8, cs - 8); }
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.2; ctx.lineJoin = "round"; ctx.beginPath(); s.trail.forEach(([x, y], i) => { const X = ox + x * cs, Y = oy + y * cs; if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); ctx.stroke();
    for (const [x, y] of s.shoves) { ctx.fillStyle = "#ffb454"; ctx.beginPath(); ctx.arc(ox + x * cs, oy + y * cs, 6, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = p.glow; ctx.beginPath(); ctx.arc(ox + ((s.goal % GW) + 0.5) * cs, oy + (((s.goal / GW) | 0) + 0.5) * cs, 7, 0, Math.PI * 2); ctx.fill();
    tag(g, "first corridor " + s.first.length + " cells  -  " + s.merges + " merges  -  " + s.shortcuts + " shortcuts  -  orange: shoves", 320, 344, { align: "center", size: 10, maxW: 600 });
    vignette(g, 0.1); tag(g, "Path corridor: merge, shortcut, steer at the next corner", 16, 18, { maxW: 600, color: p.glow }); } });
