import { define, backdrop, vignette, tag, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
const H = [[0,0,1,1,2,3,3],[0,0,1,2,2,3,4],[0,1,1,2,3,3,4],[0,1,2,2,3,4,4],[1,1,2,3,3,4,5]];
const COST = [[0,1,2,3,5,7,8],[1,2,3,5,6,8,-1],[2,3,4,6,8,-1,-1],[3,4,6,7,9,-1,-1],[-1,5,7,9,-1,-1,-1]];
export default define<null>({ domain: "gameplay", seed: 73, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.8,
  alt: "An isometric view of a terraced tactics map whose tiles rise in steps from the lower left to the upper right, with each tile's height level written on it. A unit stands on the lowest tile. Tiles it can reach within its move points light up one cost at a time, each showing the move cost, and high tiles beyond its jump limit or move points stay unlit.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const u = (g.t * 10) % 10; const shown = Math.floor(u);
    const tw = 64, th = 32, ox = 300, oy = 110;
    for (let z = 4; z >= 0; z--) for (let x = 6; x >= 0; x--) { const h = H[z][x]; const sx = ox + (x - z) * tw / 2, sy = oy + (x + z) * th / 2 - h * 14;
      const reach = COST[z][x] >= 0 && COST[z][x] <= shown; const top = reach ? "#7fcf7a" : "#6b8f5a";
      ctx.fillStyle = h > 2 ? "#5a4a3a" : "#4a3e30"; ctx.beginPath(); ctx.moveTo(sx - tw / 2, sy); ctx.lineTo(sx, sy + th / 2); ctx.lineTo(sx, sy + th / 2 + h * 14 + 8); ctx.lineTo(sx - tw / 2, sy + h * 14 + 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#4a3c2c"; ctx.beginPath(); ctx.moveTo(sx + tw / 2, sy); ctx.lineTo(sx, sy + th / 2); ctx.lineTo(sx, sy + th / 2 + h * 14 + 8); ctx.lineTo(sx + tw / 2, sy + h * 14 + 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = top; ctx.beginPath(); ctx.moveTo(sx, sy - th / 2); ctx.lineTo(sx + tw / 2, sy); ctx.lineTo(sx, sy + th / 2); ctx.lineTo(sx - tw / 2, sy); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#2a3326"; ctx.stroke();
      ctx.fillStyle = "#1a2018"; ctx.font = "10px monospace"; ctx.fillText(String(h), sx - 3, sy + 4);
      if (reach && COST[z][x] > 0) { ctx.fillStyle = "#0d2a0d"; ctx.font = "bold 12px monospace"; ctx.fillText(String(COST[z][x]), sx + 10, sy - 2); }
      if (x === 0 && z === 0) { ctx.fillStyle = "#5fa8d3"; ctx.beginPath(); ctx.arc(sx, sy - 14, 9, 0, 7); ctx.fill(); } }
    tag(g, "move points shown: " + Math.min(shown, 9), 24, 80, { size: 12, color: INK });
    tag(g, "numbers on tiles: height", 24, 100, { size: 11, color: MUTED });
    tag(g, "bold: cost to reach", 24, 118, { size: 11, color: MUTED });
    vignette(g, 0.2); tag(g, "Movement on a terraced grid with climb costs", 16, 24, { maxW: 610, color: INK }); } });
