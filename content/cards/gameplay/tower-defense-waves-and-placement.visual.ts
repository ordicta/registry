import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Grid path, enemies walking, tower placement preview with range and blocked cells, towers shooting.
type Tw = { x: number; y: number; kind: number; t: number };
export default define<null>({ domain: "gameplay", seed: 17, params: { cols: 14, rows: 8 }, illustrative: true, animated: true, seconds: 14,
  alt: "A grid with a winding path from the left entry to the right exit, enemies walking along it in waves. Towers beside the path fire at enemies inside their range circles. A placement preview ghost tower moves to candidate cells, green where the cell is buildable and showing its range, red where the cell is on the path or occupied.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const p = pal("gameplay");
    const s = 32, ox = 30, oy = 60, C = 14, R = 8; const T = g.t % 14;
    const path: [number, number][] = [[0, 2], [3, 2], [3, 5], [7, 5], [7, 2], [10, 2], [10, 6], [13, 6]];
    const onPath = (x: number, y: number) => { for (let i = 0; i + 1 < path.length; i++) { const a = path[i], b = path[i + 1]; if ((x >= Math.min(a[0], b[0]) && x <= Math.max(a[0], b[0])) && (y >= Math.min(a[1], b[1]) && y <= Math.max(a[1], b[1]))) return true; } return false; };
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { ctx.fillStyle = onPath(x, y) ? "#6b5a3e" : ((x + y) & 1 ? "#1f2a24" : "#243128"); ctx.fillRect(ox + x * s, oy + y * s, s - 1, s - 1); }
    const towers: Tw[] = [{ x: 2, y: 4, kind: 0, t: 0 }, { x: 5, y: 3, kind: 1, t: 0 }, { x: 9, y: 4, kind: 0, t: 0 }, { x: 11, y: 5, kind: 1, t: 0 }];
    const built = Math.min(towers.length, 1 + Math.floor(T / 3));
    // enemies
    const pts: [number, number][] = path.map(([x, y]) => [ox + (x + 0.5) * s, oy + (y + 0.5) * s]);
    const segs: number[] = []; let total = 0; for (let i = 0; i + 1 < pts.length; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push(d); total += d; }
    const at = (u: number): [number, number] => { let d = u * total; for (let i = 0; i < segs.length; i++) { if (d <= segs[i]) { const f = d / segs[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; } d -= segs[i]; } return pts[pts.length - 1]; };
    const enemies: [number, number][] = [];
    for (let i = 0; i < 7; i++) { const u = ((T * 0.07 + i * 0.13) % 1.1) - 0.05; if (u < 0 || u > 1) continue; const e = at(u); enemies.push(e); dot(ctx, e[0], e[1], 8, "#e0604f"); }
    for (let i = 0; i < built; i++) { const tw = towers[i]; const tx = ox + (tw.x + 0.5) * s, ty = oy + (tw.y + 0.5) * s;
      ctx.strokeStyle = "rgba(127,212,255,0.18)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(tx, ty, 2.6 * s, 0, 7); ctx.stroke();
      ctx.fillStyle = tw.kind ? "#7fd4ff" : "#b6f27c"; rrect(ctx, tx - 11, ty - 11, 22, 22, 4); ctx.fill();
      const tgt = enemies.find(e => Math.hypot(e[0] - tx, e[1] - ty) < 2.6 * s); if (tgt && Math.floor(T * 3 + i) % 2 === 0) { ctx.strokeStyle = "#fff3b0"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tgt[0], tgt[1]); ctx.stroke(); } }
    // ghost placement
    const cands: [number, number][] = [[6, 6], [8, 5], [4, 1], [9, 2], [12, 4]];
    const ci = Math.floor(T / 2.8) % cands.length; const [gx, gy] = cands[ci]; const occupied = towers.slice(0, built).some(t => t.x === gx && t.y === gy); const ok = !onPath(gx, gy) && !occupied;
    const px = ox + (gx + 0.5) * s, py = oy + (gy + 0.5) * s;
    ctx.strokeStyle = ok ? "rgba(182,242,124,0.6)" : "rgba(255,90,90,0.6)"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(px, py, 2.6 * s, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = ok ? "rgba(182,242,124,0.55)" : "rgba(255,90,90,0.55)"; ctx.fillRect(ox + gx * s, oy + gy * s, s - 1, s - 1);
    tag(g, ok ? "preview: can build" : (occupied ? "preview: occupied" : "preview: on the path"), 490, 110, { size: 10, color: ok ? "#b6f27c" : "#ff7a70" });
    tag(g, "towers " + built + "/4", 490, 150, { size: 10, color: MUTED });
    tag(g, "wave " + (1 + Math.floor(T / 7)), 490, 180, { size: 10, color: MUTED });
    tag(g, "entry", ox, oy - 8, { size: 9, color: MUTED }); tag(g, "exit", ox + C * s - 30, oy + R * s + 16, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Tower defence: waves on a path, placement preview", 16, 24, { maxW: 470, color: INK }); } });
