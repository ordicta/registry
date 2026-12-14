import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng, ease, smooth } from "../../../packages/visuals/src/kit.ts";
// Monster senses, run for real on a tile map: each turn a bounded Dijkstra from the hero over sound costs (floor 1, door
// 4, wall 12, cap 16) gives each monster's auditory distance; volume = ((16 - d) / 16)^2 times breed hearing adds to
// alertness. Sight needs line of sight and a lit hero tile. Alertness decays; monsters wake, notice and fall asleep from it.
const TW = 32, TH = 16, MAXD = 16, TURNS = 120;
const MAP = [
"################################",
"#..........#.........#.........#",
"#..........#.........#.........#",
"#..........#.........D.........#",
"#..........#.........#.........#",
"#..........D.........#.........#",
"#..........#.........#.........#",
"######D#####.........####D######",
"#..........#.........#.........#",
"#..........#.........#.........#",
"#..........#.........#.........#",
"#..........###########.........#",
"#..............................#",
"#..............................#",
"#..............................#",
"################################"];
const cost = (x: number, y: number) => { const c = MAP[y][x]; return c === "#" ? 12 : c === "D" ? 4 : 1; };
const PATH: [number, number][] = [[3, 13], [16, 13], [16, 5], [8, 3], [5, 9], [14, 13], [27, 13], [27, 4]];
const MON = [{ x: 15, y: 3, hear: 1, name: "rat" }, { x: 27, y: 2, hear: 2, name: "bat" }, { x: 5, y: 3, hear: 0.6, name: "ogre" }];
const LIGHTS: [number, number][] = [[16, 13], [27, 4]];
function heroAt(turn: number): [number, number] { const seg = PATH.length - 1; const f = (turn / TURNS) * seg; const i = Math.min(seg - 1, Math.floor(f)); const k = f - i; return [Math.round(mix(PATH[i][0], PATH[i + 1][0], k)), Math.round(mix(PATH[i][1], PATH[i + 1][1], k))]; }
function flow(hx: number, hy: number) { const d = new Float32Array(TW * TH).fill(MAXD); d[hy * TW + hx] = 0; const open: number[] = [hy * TW + hx]; while (open.length) { let bi = 0; for (let i = 1; i < open.length; i++) if (d[open[i]] < d[open[bi]]) bi = i; const cur = open.splice(bi, 1)[0]; const cx = cur % TW, cy = (cur / TW) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= TW || y >= TH) continue; const nd = d[cur] + cost(x, y); if (nd < d[y * TW + x] && nd < MAXD) { d[y * TW + x] = nd; open.push(y * TW + x); } } } return d; }
const los = (x0: number, y0: number, x1: number, y1: number) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 1; i < n; i++) { const x = Math.round(mix(x0, x1, i / n)), y = Math.round(mix(y0, y1, i / n)); if (MAP[y][x] !== ".") return false; } return true; };
const lit = (x: number, y: number) => LIGHTS.some(([lx, ly]) => Math.hypot(lx - x, ly - y) < 6);
function run(rand: () => number) { const al = MON.map(() => 0); const st = MON.map(() => "asleep"); const hist: { al: number[]; st: string[]; hero: [number, number]; seen: boolean[] }[] = [];
  for (let t = 0; t < TURNS; t++) { const [hx, hy] = heroAt(t); const d = flow(hx, hy); const seen = MON.map(() => false);
    MON.forEach((m, i) => { const ad = d[m.y * TW + m.x]; const vol = ((MAXD - ad) / MAXD) ** 2; al[i] = clamp(al[i] + vol * m.hear * 0.5, 0, 1); let notice = vol * m.hear; if (los(m.x, m.y, hx, hy) && lit(hx, hy)) { seen[i] = true; const s = clamp(1 - Math.hypot(hx - m.x, hy - m.y) / 14) * 0.5; al[i] = clamp(al[i] + s, 0, 1); notice += s; } al[i] *= 0.9;
      if (st[i] === "asleep" && rand() < al[i] * 0.6) st[i] = "awake"; else if (st[i] === "awake" && notice < 0.01 && al[i] < 0.05) { st[i] = "asleep"; al[i] = 0; } });
    hist.push({ al: al.slice(), st: st.slice(), hero: [hx, hy], seen }); } return hist; }
export default define<{ hist: ReturnType<typeof run> }>({ domain: "ai", seed: 7, params: { maxDistance: MAXD, doorCost: 4, wallCost: 12, turns: TURNS }, illustrative: false, animated: true, seconds: 12, stillAt: 0.42,
  alt: "A top-down dungeon of rooms joined by doors. A white hero dot walks through the rooms, surrounded by a warm glow showing how loud its footsteps are on each tile: the glow spreads through open floor and doorways but barely through walls. Three monsters show alertness bars that rise when the hero is close by path or in sight on a lit tile, and their labels switch between asleep and awake.",
  setup(rand) { return { hist: run(rand) }; },
  draw(g, S) { backdrop(g, "ai", false); const { ctx } = g; const turn = Math.min(TURNS - 1, Math.floor(g.t * TURNS)); const H = S.hist[turn]; const d = flow(H.hero[0], H.hero[1]); const s = 18, ox = 32, oy = 40;
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const c = MAP[y][x]; const vol = ((MAXD - d[y * TW + x]) / MAXD) ** 2; ctx.fillStyle = c === "#" ? "#6a7488" : c === "D" ? "#7a5534" : "rgba(" + Math.round(30 + 200 * vol) + "," + Math.round(36 + 110 * vol) + "," + Math.round(48 + 20 * vol) + ",1)"; ctx.fillRect(ox + x * s, oy + y * s, s - 1, s - 1); if (c === "." && lit(x, y)) { ctx.fillStyle = "rgba(255,240,180,0.06)"; ctx.fillRect(ox + x * s, oy + y * s, s - 1, s - 1); } }
    for (const [lx, ly] of LIGHTS) dot(ctx, ox + lx * s + s / 2, oy + ly * s + s / 2, 3, "#ffe9a0", 10);
    MON.forEach((m, i) => { const x = ox + m.x * s + s / 2, y = oy + m.y * s + s / 2; dot(ctx, x, y, 6, H.st[i] === "awake" ? "#ff6b6b" : "#8a93a6", H.st[i] === "awake" ? 8 : 0); if (H.seen[i]) { ctx.strokeStyle = "#ff6b6b88"; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ox + H.hero[0] * s + s / 2, oy + H.hero[1] * s + s / 2); ctx.stroke(); ctx.setLineDash([]); } ctx.fillStyle = "#ffffff20"; ctx.fillRect(x - 14, y - 16, 28, 4); ctx.fillStyle = "#ffd36b"; ctx.fillRect(x - 14, y - 16, 28 * H.al[i], 4); tag(g, m.name + " " + H.st[i], x, y + 16, { align: "center", size: 8, maxW: 90 }); });
    dot(ctx, ox + H.hero[0] * s + s / 2, oy + H.hero[1] * s + s / 2, 6, "#ffffff", 10);
    tag(g, "noise follows paths: doors leak, walls block", 18, 22, { maxW: 360 }); tag(g, "turn " + (turn + 1), 622, 22, { align: "right", size: 10, maxW: 120 }); } });
