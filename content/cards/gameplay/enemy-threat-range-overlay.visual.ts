import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Tactics grid: enemies with movement + attack range union shown in red, player deciding where to stand.
const C = 16, R = 9;
const walls = new Set(["6,2", "6,3", "6,4", "9,6", "10,6", "11,6"]);
type E = { x: number; y: number; mv: number; r0: number; r1: number };
const foes: E[] = [{ x: 12, y: 2, mv: 3, r0: 1, r1: 1 }, { x: 13, y: 6, mv: 2, r0: 2, r1: 3 }, { x: 9, y: 1, mv: 2, r0: 1, r1: 2 }];
export default define<null>({ domain: "gameplay", seed: 35, params: { cols: C, rows: R }, illustrative: true, animated: true, seconds: 10, stillAt: 3,
  alt: "A tactics grid. Three red enemies stand on the right, one a melee fighter, one an archer with a minimum range, and one with reach of one to two tiles. Walls block movement. The tiles any enemy could move to and then attack are tinted red with an outline around the edge of the danger area. A blue player unit on the left moves between safe and threatened tiles, and a label says whether its tile is safe.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const s = 32, ox = 24, oy = 50;
    const threat = new Uint8Array(C * R), moveT = new Uint8Array(C * R);
    for (const e of foes) { const dist = new Map<number, number>(); const q: [number, number][] = [[e.x, e.y]]; dist.set(e.y * C + e.x, 0);
      while (q.length) { const [x, y] = q.shift()!; const d = dist.get(y * C + x)!; for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= C || ny >= R || walls.has(nx + "," + ny)) continue; const k = ny * C + nx; if (d + 1 > e.mv || dist.has(k)) continue; dist.set(k, d + 1); q.push([nx, ny]); } }
      dist.forEach((_, k) => { moveT[k] = 1; threat[k] = 1; const x = k % C, y = (k / C) | 0; for (let dy = -e.r1; dy <= e.r1; dy++) for (let dx = -e.r1; dx <= e.r1; dx++) { const m = Math.abs(dx) + Math.abs(dy); const nx = x + dx, ny = y + dy; if (m < e.r0 || m > e.r1 || nx < 0 || ny < 0 || nx >= C || ny >= R) continue; threat[ny * C + nx] = 1; } }); }
    const pulse = 0.32 + 0.06 * Math.sin(g.t * 2);
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { const k = y * C + x; ctx.fillStyle = walls.has(x + "," + y) ? "#4a3f36" : ((x + y) & 1 ? "#232a3a" : "#283044"); ctx.fillRect(ox + x * s, oy + y * s, s - 1, s - 1);
      if (threat[k] && !walls.has(x + "," + y)) { ctx.fillStyle = `rgba(230,70,70,${moveT[k] ? pulse + 0.1 : pulse})`; ctx.fillRect(ox + x * s, oy + y * s, s - 1, s - 1); } }
    ctx.strokeStyle = "rgba(255,110,100,0.9)"; ctx.lineWidth = 2;
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { if (!threat[y * C + x]) continue; const X = ox + x * s, Y = oy + y * s; const t = (xx: number, yy: number) => xx >= 0 && yy >= 0 && xx < C && yy < R && threat[yy * C + xx];
      ctx.beginPath(); if (!t(x - 1, y)) { ctx.moveTo(X, Y); ctx.lineTo(X, Y + s); } if (!t(x + 1, y)) { ctx.moveTo(X + s, Y); ctx.lineTo(X + s, Y + s); } if (!t(x, y - 1)) { ctx.moveTo(X, Y); ctx.lineTo(X + s, Y); } if (!t(x, y + 1)) { ctx.moveTo(X, Y + s); ctx.lineTo(X + s, Y + s); } ctx.stroke(); }
    foes.forEach((e, i) => { dot(ctx, ox + (e.x + 0.5) * s, oy + (e.y + 0.5) * s, 10, "#d8403a"); ctx.fillStyle = "#fff"; ctx.font = "bold 10px sans-serif"; ctx.textAlign = "center"; ctx.fillText(["M", "A", "S"][i], ox + (e.x + 0.5) * s, oy + (e.y + 0.5) * s + 3.5); });
    const route: [number, number][] = [[1, 6], [2, 4], [3, 2], [4, 4], [3, 7], [1, 6]]; const k = (g.t * 0.5) % (route.length - 1); const a = route[Math.floor(k)], b = route[Math.floor(k) + 1]; const f = k % 1;
    const px = Math.round(a[0] + (b[0] - a[0]) * f), py = Math.round(a[1] + (b[1] - a[1]) * f);
    dot(ctx, ox + (px + 0.5) * s, oy + (py + 0.5) * s, 10, "#4f86d6", 4);
    const danger = threat[py * C + px] === 1;
    tag(g, danger ? "player tile: threatened" : "player tile: safe", 540, 70, { size: 10, color: danger ? "#ff7a70" : "#9ad29a" });
    tag(g, "M melee 1", 540, 120, { size: 9, color: MUTED }); tag(g, "A archer 2-3", 540, 144, { size: 9, color: MUTED }); tag(g, "S reach 1-2", 540, 168, { size: 9, color: MUTED });
    tag(g, "darker red: can stand there", 540, 210, { size: 9, color: MUTED, maxW: 95 });
    vignette(g, 0.25); tag(g, "Threat range: where enemies could move and strike", 16, 24, { maxW: 610, color: INK }); } });
