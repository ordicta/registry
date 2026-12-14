import { define, backdrop, vignette, tag, pal, css, glowLine, dot, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// Dijkstra movement range on a grid with costs, allies passable, enemies blocking; stoppable tiles and attack fringe.
const C = 11, R = 8;
const cost = (x: number, y: number) => { if ((x === 5 && y >= 1 && y <= 4) || (x === 6 && y === 6) || (x === 2 && y === 5)) return 99; if ((x + y) % 5 === 0 && x > 6) return 2; return 1; };
const allies = [[3, 4]], enemies = [[7, 3], [8, 5]];
const occ = (x: number, y: number) => allies.some(([a, b]) => a === x && b === y) ? "ally" : enemies.some(([a, b]) => a === x && b === y) ? "enemy" : "";
function compute(sx: number, sy: number, mv: number, rng: number) { const key = (x: number, y: number) => y * C + x; const reach = new Map<number, number>(); reach.set(key(sx, sy), 0);
  for (;;) { let bk = -1; for (const [k, v] of reach) if (bk < 0 || v < reach.get(bk)!) bk = k; if (bk < 0) break; const done = (compute as any)._d ?? new Set<number>(); if ((compute as any)._seen?.has(bk)) { (reach as any)._skip = true; }
    break; }
  const closed = new Set<number>();
  for (;;) { let bk = -1, bv = Infinity; for (const [k, v] of reach) if (!closed.has(k) && v < bv) { bv = v; bk = k; } if (bk < 0) break; closed.add(bk);
    const x = bk % C, y = (bk / C) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= C || ny >= R) continue; if (occ(nx, ny) === "enemy") continue; const c = cost(nx, ny); if (c >= 99) continue; const nd = bv + c, n = key(nx, ny); if (nd > mv) continue; if (reach.has(n) && reach.get(n)! <= nd) continue; reach.set(n, nd); } }
  const stop = new Set<number>(); for (const k of reach.keys()) { const x = k % C, y = (k / C) | 0; if (!occ(x, y)) stop.add(k); }
  const fringe = new Set<number>(); for (const k of stop) { const x = k % C, y = (k / C) | 0; for (let dy = -rng; dy <= rng; dy++) for (let dx = -rng; dx <= rng; dx++) { const m = Math.abs(dx) + Math.abs(dy); const nx = x + dx, ny = y + dy; if (m < 1 || m > rng || nx < 0 || ny < 0 || nx >= C || ny >= R) continue; if (!reach.has(key(nx, ny))) fringe.add(key(nx, ny)); } }
  return { reach, stop, fringe }; }
const res = compute(2, 3, 4, 2);
export default define<null>({ domain: "gameplay", seed: 1, params: { move: 4, range: 2 }, illustrative: false, animated: true, seconds: 8,
  alt: "A square tactics grid with walls, rough tiles that cost two, an ally and two enemies. Around the selected unit, blue tiles are reachable within its movement, the ally's tile is reachable but marked as not stoppable, and a red fringe shows tiles within weapon range of a stopping tile. A path arrow leads from the unit to the cursor.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const p = pal("gameplay"); const T = 36, ox = 30, oy = 48;
    const reveal = Math.min(1, g.t * 2.5);
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { const k = y * C + x; const X = ox + x * T, Y = oy + y * T; const c = cost(x, y);
      ctx.fillStyle = c >= 99 ? "#3a4654" : c === 2 ? "#2a3326" : "#1a2530"; ctx.fillRect(X, Y, T - 2, T - 2);
      if (reveal > 0.3 && res.fringe.has(k)) { ctx.fillStyle = "rgba(240,90,80,0.45)"; ctx.fillRect(X, Y, T - 2, T - 2); }
      if (res.reach.has(k) && (res.reach.get(k)! / 4) <= reveal) { ctx.fillStyle = res.stop.has(k) ? "rgba(80,170,255,0.5)" : "rgba(80,170,255,0.2)"; ctx.fillRect(X, Y, T - 2, T - 2); }
      if (c === 2) tag(g, "2", X + T / 2 - 1, Y + T / 2 + 4, { size: 9, align: "center", color: MUTED }); }
    const unit = (x: number, y: number, col: string) => { dot(ctx, ox + x * T + T / 2 - 1, oy + y * T + T / 2 - 1, 11, col, 4); };
    unit(2, 3, "#ffffff"); allies.forEach(([x, y]) => unit(x, y, "#5fd38a")); enemies.forEach(([x, y]) => unit(x, y, "#ff7a59"));
    // path to cursor
    const cx = 4, cy = 6; ctx.strokeStyle = "#ffe08a"; ctx.lineWidth = 3; ctx.beginPath(); const P = [[2, 3], [2, 4], [3, 4], [3, 5], [3, 6], [4, 6]]; P.forEach(([x, y], i) => { const X = ox + x * T + T / 2 - 1, Y = oy + y * T + T / 2 - 1; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(ox + cx * T + 4, oy + cy * T + 4, T - 10, T - 10);
    const lx = 450; [["reachable and stoppable", "rgba(80,170,255,0.6)"], ["ally: pass, not stop", "rgba(80,170,255,0.25)"], ["attack fringe", "rgba(240,90,80,0.55)"], ["wall", "#3a4654"], ["rough, cost 2", "#2a3326"]].forEach(([s, c], i) => { ctx.fillStyle = c; ctx.fillRect(lx, 70 + i * 34, 22, 22); tag(g, s, lx + 30, 86 + i * 34, { size: 10 }); });
    [["unit", "#ffffff"], ["ally", "#5fd38a"], ["enemy", "#ff7a59"]].forEach(([s, c], i) => { dot(ctx, lx + 11, 252 + i * 28, 9, c); tag(g, s, lx + 30, 256 + i * 28, { size: 10 }); });
    vignette(g, 0.25); tag(g, "Tactics grid: reachable tiles by cost, stopping tiles, attack fringe", 16, 24, { maxW: 610, color: INK }); } });
