import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// A tile level, a player walking a seeded route, cells revealed in an ellipse, and the corner minimap built from the cached grid.
const C = 40, R = 24;
const grid: number[] = [];
{ const r = rng(5); for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { let k = 0; if (x === 0 || y === 0 || x === C - 1 || y === R - 1) k = 2; else if (r() < 0.08) k = 2; else if (r() < 0.05) k = 3; else if (r() < 0.06) k = 1; grid.push(k); }
  for (let y = 9; y < 15; y++) for (let x = 26; x < 36; x++) grid[y * C + x] = 4; }
const route: [number, number][] = [];
{ const pts: [number, number][] = [[3, 20], [8, 16], [14, 18], [18, 10], [24, 6], [30, 8], [34, 16], [30, 20], [22, 20], [16, 14], [10, 8], [4, 6]];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; const steps = 40; for (let s = 0; s < steps; s++) route.push([a[0] + (b[0] - a[0]) * s / steps, a[1] + (b[1] - a[1]) * s / steps]); } }
const COL = [[0.78, 0.7, 0.5], [0.62, 0.68, 0.44], [0.4, 0.32, 0.25], [0.36, 0.34, 0.26], [0.37, 0.56, 0.72]];
export default define<null>({ domain: "ui", seed: 5, params: { cols: C, rows: R, reveal: 3.2 }, illustrative: true, animated: true, seconds: 16,
  alt: "Left: a top-down tile level with walls, trees and a pond, a player walking a route, and a bright circle of revealed ground around the player while the rest stays dark. Right: the corner minimap of the same level drawn in parchment colours, with explored areas shown, unexplored cells under a dark checker cover with a soft edge, a white arrow for the player, a gold goal marker and a rim arrow pointing to the goal when it is outside the minimap window.",
  setup: () => null,
  draw(g) { backdrop(g, "ui", false); const { ctx } = g; const p = pal("ui");
    const idx = Math.floor(g.t * route.length) % route.length; const explored = new Uint8Array(C * R);
    for (let i = 0; i <= idx; i++) { const [px, py] = route[i]; for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { const dx = (x + 0.5 - px) / 3.7, dy = (y + 0.5 - py) / 3.2; if (dx * dx + dy * dy <= 1) explored[y * C + x] = 1; } }
    const ex = (x: number, y: number) => x >= 0 && y >= 0 && x < C && y < R && explored[y * C + x] === 1;
    // level view
    const s = 8, lx = 16, ly = 50;
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { const k = grid[y * C + x]; const c = ex(x, y) ? COL[k] : [COL[k][0] * 0.18, COL[k][1] * 0.18, COL[k][2] * 0.18]; ctx.fillStyle = css(c as any); ctx.fillRect(lx + x * s, ly + y * s, s - 0.5, s - 0.5); }
    const [px, py] = route[idx], [nx, ny] = route[(idx + 3) % route.length]; const ang = Math.atan2(ny - py, nx - px);
    ctx.save(); ctx.translate(lx + px * s, ly + py * s); ctx.rotate(ang); ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-4, 4.5); ctx.lineTo(-4, -4.5); ctx.closePath(); ctx.fill(); ctx.restore();
    tag(g, "level: revealed around the player", lx, ly + R * s + 16, { size: 9, color: MUTED });
    // minimap
    const m = 6, mx = 372, my = 70, mw = C * m, mh = R * m;
    ctx.fillStyle = "#231c2b"; rrect(ctx, mx - 8, my - 8, mw + 16, mh + 16, 6); ctx.fill();
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { const k = grid[y * C + x]; ctx.fillStyle = css(COL[k] as any); ctx.fillRect(mx + x * m, my + y * m, m, m);
      if (!ex(x, y)) { const n4 = +ex(x - 1, y) + +ex(x + 1, y) + +ex(x, y - 1) + +ex(x, y + 1); const n8 = n4 + +ex(x - 1, y - 1) + +ex(x + 1, y - 1) + +ex(x - 1, y + 1) + +ex(x + 1, y + 1); const a = n4 ? 150 / 255 : n8 ? 205 / 255 : 1; ctx.fillStyle = ((x + y) & 1) ? `rgba(74,61,90,${a})` : `rgba(58,47,72,${a})`; ctx.fillRect(mx + x * m, my + y * m, m, m); } }
    const goal: [number, number] = [36, 3];
    if (ex(goal[0], goal[1])) dot(ctx, mx + (goal[0] + 0.5) * m, my + (goal[1] + 0.5) * m, 4, "#ffcc33", 6);
    ctx.save(); ctx.translate(mx + px * m, my + py * m); ctx.rotate(ang); ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#ffd25a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-4, 4.5); ctx.lineTo(-4, -4.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    // rim arrow toward goal if outside a window: here the whole map is shown, so draw marker only
    let seen = 0; for (let i = 0; i < C * R; i++) seen += explored[i];
    tag(g, "minimap, explored " + Math.round(100 * seen / (C * R)) + "%", mx, my - 14, { size: 9, color: p.a });
    tag(g, "dark checker: unexplored", mx, my + mh + 22, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Minimap: cached level image, revealed by exploring", 16, 24, { maxW: 610, color: INK }); } });
