import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Dialogue box with a choice menu; flags gate options; picking sets a flag and branches.
const OPTS = [["Ask about the mill", true], ["Offer 10 gold", false], ["Leave", true]];
export default define<null>({ domain: "gameplay", seed: 3, params: { choices: 3 }, illustrative: true, animated: true, seconds: 12, stillAt: 0.45,
  alt: "A dialogue box at the bottom with a villager portrait and a line of text typing out. Beside it a small menu lists three choices with a hand cursor; the middle choice, Offer 10 gold, is greyed out with the note needs 10 gold. The cursor moves to a choice and picks it, a flag panel in the corner changes, and the next line follows the chosen branch.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 12; const u = T % 12;
    // scene
    ctx.fillStyle = "#2a3326"; ctx.fillRect(0, 40, 640, 320); ctx.fillStyle = "#c9a27a"; ctx.fillRect(290, 120, 22, 50); ctx.fillStyle = "#e8c9a8"; ctx.beginPath(); ctx.arc(301, 108, 13, 0, 7); ctx.fill();
    // flags panel
    const gold = u > 8 ? 12 : 4, asked = u > 6.5;
    ctx.fillStyle = "rgba(14,18,28,0.85)"; rrect(ctx, 470, 50, 150, 64, 6); ctx.fill(); ctx.strokeStyle = "#4a5878"; ctx.stroke();
    ctx.fillStyle = INK; ctx.font = "12px monospace"; ctx.fillText("flags", 482, 68); ctx.fillStyle = "#f2c744"; ctx.fillText("gold = " + gold, 482, 86); ctx.fillStyle = asked ? "#6fd48a" : MUTED; ctx.fillText("askedMill = " + asked, 482, 104);
    // dialogue box
    ctx.fillStyle = "#1a2030"; rrect(ctx, 24, 230, 400, 110, 8); ctx.fill(); ctx.strokeStyle = "#8fa3c4"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#3a4664"; rrect(ctx, 36, 242, 60, 86, 6); ctx.fill(); ctx.fillStyle = "#e8c9a8"; ctx.beginPath(); ctx.arc(66, 272, 18, 0, 7); ctx.fill(); ctx.fillStyle = "#6b4a2a"; ctx.fillRect(46, 250, 40, 12);
    const line1 = "The mill wheel has stopped."; const line2 = asked ? "Thank you. Take the back path." : "...";
    const txt = u < 6.5 ? line1 : line2; const start = u < 6.5 ? 0.3 : 6.8; const n = Math.floor(clamp((u - start) / 1.6) * txt.length);
    ctx.fillStyle = "#eef2f8"; ctx.font = "15px sans-serif"; ctx.fillText(txt.slice(0, n), 110, 275);
    // choices
    if (u > 2.2 && u < 6.6) { const a = clamp((u - 2.2) / 0.3); ctx.globalAlpha = a;
      ctx.fillStyle = "#1a2030"; rrect(ctx, 436, 150, 184, 96, 8); ctx.fill(); ctx.strokeStyle = "#8fa3c4"; ctx.stroke();
      const sel = u < 4 ? 1 : 0;
      OPTS.forEach((o, i) => { const y = 176 + i * 28; const en = o[1] as boolean; ctx.fillStyle = en ? "#eef2f8" : "#6b7590"; ctx.font = "13px sans-serif"; ctx.fillText(o[0] as string, 466, y);
        if (!en) { ctx.fillStyle = "#ff9a8a"; ctx.font = "9px sans-serif"; ctx.fillText("needs 10 gold", 540, y + 11); }
        if (i === sel) { ctx.fillStyle = "#ffe08a"; ctx.beginPath(); ctx.moveTo(448, y - 8); ctx.lineTo(460, y - 4); ctx.lineTo(448, y); ctx.fill(); } });
      ctx.globalAlpha = 1; }
    if (u > 6.2 && u < 7.2) tag(g, "picked: Ask about the mill", 110, 310, { size: 11, color: "#ffe08a" });
    vignette(g, 0.25); tag(g, "Dialogue choices: options gated by flags, picks set flags", 16, 24, { maxW: 610, color: INK }); } });
