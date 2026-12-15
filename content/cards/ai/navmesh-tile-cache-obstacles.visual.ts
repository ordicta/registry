import { define, backdrop, vignette, tag, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
const N = 6, C = 44;
export default define<null>({ domain: "ai", seed: 61, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.55,
  alt: "A tiled navmesh drawn as a six by six grid of tiles, each holding walkable cells. A box obstacle appears over a few tiles, and only those tiles flash and rebuild with the blocked cells marked red. The obstacle is then removed and the same tiles rebuild again, restoring the walkable cells, while untouched tiles stay unchanged.",
  setup: () => null,
  draw(g) { backdrop(g, "ai", false); const { ctx } = g; const u = (g.t * 10) % 10;
    const present = u > 1.5 && u < 6.5; const rebuild = (u > 1.5 && u < 3.5) || (u > 6.5 && u < 8.5);
    const touched = (tx: number, ty: number) => tx >= 2 && tx <= 3 && ty >= 2 && ty <= 3;
    const ox = 40, oy = 60;
    for (let ty = 0; ty < N; ty++) for (let tx = 0; tx < N; tx++) {
      const x = ox + tx * C, y = oy + ty * C;
      ctx.fillStyle = touched(tx, ty) && rebuild ? "rgba(242,193,78,0.25)" : "rgba(255,255,255,0.04)"; ctx.fillRect(x, y, C - 2, C - 2);
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const cx = tx * 2 + i, cy = ty * 2 + j;
        const blocked = present && cx >= 4 && cx <= 7 && cy >= 4 && cy <= 7;
        ctx.fillStyle = blocked ? "#d9534f" : "#5fa8d3"; ctx.globalAlpha = blocked ? 0.9 : 0.45; ctx.fillRect(x + 3 + i * 19, y + 3 + j * 19, 17, 17); ctx.globalAlpha = 1; }
      ctx.strokeStyle = touched(tx, ty) && rebuild ? "#f2c14e" : "#333a4d"; ctx.strokeRect(x, y, C - 2, C - 2); }
    if (present) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.strokeRect(ox + 2 * C + 4, oy + 2 * C + 4, 2 * C - 10, 2 * C - 10); ctx.lineWidth = 1; }
    const rx = 340; ctx.fillStyle = "#1f2433"; rrect(ctx, rx, 60, 270, 264, 8); ctx.fill();
    tag(g, "tile cache", rx + 14, 84, { size: 13, color: INK });
    const lines = ["each tile keeps compressed layers", present ? "box obstacle added" : (u >= 6.5 ? "box obstacle removed" : "no obstacles"), rebuild ? "rebuilding 4 touched tiles" : "cache up to date", "untouched tiles kept as they are"];
    lines.forEach((l, i) => tag(g, l, rx + 14, 120 + i * 30, { size: 12, color: i === 2 && rebuild ? "#f2c14e" : MUTED }));
    ctx.fillStyle = "#5fa8d3"; ctx.globalAlpha = 0.45; ctx.fillRect(rx + 14, 250, 14, 14); ctx.globalAlpha = 1; tag(g, "walkable", rx + 34, 262, { size: 11, color: MUTED });
    ctx.fillStyle = "#d9534f"; ctx.fillRect(rx + 120, 250, 14, 14); tag(g, "blocked", rx + 140, 262, { size: 11, color: MUTED });
    vignette(g, 0.2); tag(g, "Tile cache rebuilds only tiles touched by obstacles", 16, 24, { maxW: 610, color: INK }); } });
