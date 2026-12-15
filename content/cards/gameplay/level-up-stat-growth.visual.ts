import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Results window: EXP gauges fill and wrap, level up panel shows stat gains with rolls.
const STATS = [["HP", 70, 12], ["ATK", 60, 3], ["DEF", 40, 1], ["SPD", 30, 2], ["MAG", 20, 0]];
export default define<null>({ domain: "gameplay", seed: 6, params: { stats: 5 }, illustrative: true, animated: true, seconds: 10, stillAt: 0.7,
  alt: "A battle results window. Experience and gold counters count up, and three party members' experience gauges fill, wrapping around with a LV UP! flash. Then a level-up panel lists one hero's stats with the gain beside each: HP +12, ATK +3, DEF +1, SPD +2, and MAG with no gain but a small mark showing the minimum-gain rule did not need it.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 10; const u = T % 10;
    ctx.fillStyle = "#161c2c"; rrect(ctx, 30, 50, 330, 280, 10); ctx.fill(); ctx.strokeStyle = "#8fa3c4"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#f2c744"; ctx.font = "bold 18px sans-serif"; ctx.fillText("RESULTS", 50, 82);
    const exp = Math.round(clamp((u - 0.3) / 2) * 480), gold = Math.round(clamp((u - 0.3) / 2) * 125);
    ctx.fillStyle = INK; ctx.font = "13px sans-serif"; ctx.fillText("EXP  " + exp, 200, 80); ctx.fillText("GOLD  " + gold, 280, 80);
    ["Bram", "Lysa", "Orrin"].forEach((nm, i) => { const y = 110 + i * 66; ctx.fillStyle = INK; ctx.font = "13px sans-serif"; ctx.fillText(nm, 50, y + 14); ctx.fillText("Lv " + (u > 3 + i * 0.3 ? 8 : 7), 130, y + 14);
      const fill = clamp((u - 0.8 - i * 0.3) / 2.2); const wraps = fill >= 1 - i * 0.0 && i < 2;
      ctx.fillStyle = "#2c3650"; rrect(ctx, 50, y + 24, 280, 12, 6); ctx.fill(); const f = i < 2 ? (fill < 0.8 ? 0.2 + fill : (fill - 0.8) * 2) : 0.2 + fill * 0.6; ctx.fillStyle = "#6fd48a"; rrect(ctx, 50, y + 24, 280 * clamp(f), 12, 6); ctx.fill();
      if (i < 2 && fill >= 0.8) tag(g, "LV UP!", 270, y + 16, { size: 12, color: "#ffe08a" }); });
    // level up panel
    const a = clamp((u - 4.2) / 0.4); if (a > 0) { ctx.globalAlpha = a; ctx.fillStyle = "#1d2740"; rrect(ctx, 385, 60, 225, 260, 10); ctx.fill(); ctx.strokeStyle = "#ffe08a"; ctx.stroke();
      ctx.fillStyle = "#ffe08a"; ctx.font = "bold 16px sans-serif"; ctx.fillText("Bram  Lv 8", 405, 90);
      STATS.forEach((s, i) => { const y = 120 + i * 36; const rev = clamp((u - 4.6 - i * 0.25) / 0.3); ctx.fillStyle = INK; ctx.font = "13px sans-serif"; ctx.fillText(s[0] as string, 405, y);
        ctx.fillStyle = MUTED; ctx.fillText(String(s[1]), 470, y); const gain = s[2] as number; ctx.fillStyle = gain ? "#9be28a" : "#6b7590"; ctx.fillText(gain ? "+" + gain : "+0", 520, y);
        ctx.fillStyle = "#2c3650"; ctx.fillRect(405, y + 6, 180, 5); ctx.fillStyle = "#5aa0ff"; ctx.fillRect(405, y + 6, 180 * ((s[1] as number) / (s[0] === "HP" ? 100 : 80)), 5);
        ctx.globalAlpha = a * rev; ctx.fillStyle = "#f2c744"; for (let k = 0; k < 5; k++) ctx.fillRect(555 + k * 0, y - 12, 0, 0); ctx.globalAlpha = a; });
      ctx.fillStyle = MUTED; ctx.font = "10px sans-serif"; ctx.fillText("each stat rolled against its growth rate", 405, 305); ctx.globalAlpha = 1; }
    vignette(g, 0.25); tag(g, "Level-up growth: experience, gauges, rolled stat gains", 16, 24, { maxW: 610, color: INK }); } });
