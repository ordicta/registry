import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Save slots list with thumbnails, one damaged slot shown.
export default define<null>({ domain: "tooling", seed: 4, params: { slots: 4 }, illustrative: true, animated: true, seconds: 10, stillAt: 0.5,
  alt: "A save menu with four slots. Each used slot shows a tiny thumbnail of the scene, a place name, a level and a play time. The cursor moves between slots. Saving writes a new thumbnail and time into a slot with a progress sweep. One slot shows a checksum warning that the save is damaged, and an autosave slot at the bottom updates on its own.",
  setup: () => null,
  draw(g) { backdrop(g, "tooling", false); const { ctx } = g; const T = g.t * 10; const u = T % 10;
    ctx.fillStyle = "#1d2233"; rrect(ctx, 90, 40, 460, 310, 10); ctx.fill();
    const rows = [["Harbour town", "Lv 4", "01:12"], ["Forest road", "Lv 7", "03:40"], ["", "", ""], ["Autosave", "Lv 9", "05:02"]];
    const sel = u < 3 ? 0 : u < 6.5 ? 2 : 3;
    for (let i = 0; i < 4; i++) { const y = 54 + i * 72; const filled = i !== 2 || u > 5.2;
      ctx.fillStyle = i === sel ? "#33406a" : "#262c40"; rrect(ctx, 102, y, 436, 64, 6); ctx.fill();
      ctx.fillStyle = "#0f1320"; ctx.fillRect(110, y + 8, 80, 48);
      if (filled) { const hue = ["#3b6fb5", "#3f7a3a", "#8a5a3a", "#5a4a8a"][i]; ctx.fillStyle = hue; ctx.fillRect(110, y + 8, 80, 30); ctx.fillStyle = "#6b8f4a"; ctx.fillRect(110, y + 38, 80, 18); ctx.fillStyle = "#e8d36a"; ctx.fillRect(150, y + 18, 10, 12); }
      ctx.fillStyle = "#e8e8ee"; ctx.font = "bold 14px sans-serif";
      if (i === 2 && !filled) ctx.fillText("Empty slot", 204, y + 36);
      else { ctx.fillText(i === 2 ? "Mountain pass" : rows[i][0], 204, y + 28); ctx.font = "12px sans-serif"; ctx.fillStyle = "#aab"; ctx.fillText((i === 2 ? "Lv 9   04:58" : rows[i][1] + "   " + rows[i][2]), 204, y + 48); }
      if (i === 1) { ctx.fillStyle = "#d9534f"; ctx.font = "12px sans-serif"; ctx.fillText("checksum mismatch: damaged", 330, y + 40); }
      if (i === 2 && u > 4.2 && u <= 5.2) { ctx.fillStyle = "#5fb3e0"; ctx.fillRect(204, y + 44, 300 * (u - 4.2), 6); }
      if (i === 2 && u > 5.2) { ctx.fillStyle = "#7fcf7a"; ctx.font = "12px sans-serif"; ctx.fillText("saved and verified", 360, y + 40); } }
    tag(g, ">", 80, 54 + sel * 72 + 38, { size: 16, color: "#f2c14e" });
    vignette(g, 0.2); tag(g, "Save slots with thumbnails, autosave and damage checks", 16, 24, { maxW: 610, color: INK }); } });
