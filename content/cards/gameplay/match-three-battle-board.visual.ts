import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
const C = ["#d9534f", "#5f8fd9", "#7fcf7a", "#f2c14e", "#c08ae0"];
const R0 = rng(9); const board = Array.from({ length: 48 }, () => Math.floor(R0() * 5));
export default define<null>({ domain: "gameplay", seed: 23, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.5,
  alt: "An eight by six board of coloured gems beside a hero and a foe with health bars. Two neighbouring gems swap, three red gems in a line glow and clear, gems above fall down and new gems fill the top. A cascade follows, the chain counter rises, and the foe's health bar drops by the tallied amount.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 10; const u = T % 10; const s = 38, ox = 40, oy = 50;
    for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) { ctx.fillStyle = (r + c) % 2 ? "#23283a" : "#1e2233"; ctx.fillRect(ox + c * s, oy + r * s, s - 1, s - 1);
      let k = board[r * 8 + c]; const match = r === 3 && c >= 2 && c <= 4;
      if (match && u > 1.5 && u < 3) k = 0;
      const cleared = match && u >= 3 && u < 4.2;
      let dy = 0; if (match && u >= 4.2 && u < 5.2) dy = 0; if (!match && r < 3 && c >= 2 && c <= 4 && u >= 4.2 && u < 5.2) dy = 0;
      if (cleared) continue;
      const x = ox + c * s + 19, y = oy + r * s + 19 + dy; ctx.fillStyle = C[k]; ctx.beginPath(); ctx.moveTo(x, y - 13); ctx.lineTo(x + 13, y); ctx.lineTo(x, y + 13); ctx.lineTo(x - 13, y); ctx.closePath(); ctx.fill();
      if (match && u > 1.5 && u < 3) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); } }
    if (u < 1.5) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.strokeRect(ox + 2 * s + 2, oy + 3 * s + 2, s - 5, s - 5); ctx.strokeRect(ox + 2 * s + 2, oy + 2 * s + 2, s - 5, s - 5); }
    const chain = u < 5.2 ? 1 : 2;
    tag(g, u < 1.5 ? "swap" : u < 3 ? "match of 3" : u < 5.2 ? "clear, drop, refill" : "cascade: chain " + chain, ox, 300, { size: 13, color: INK });
    // battle side
    ctx.fillStyle = "#3f6fb5"; rrect(ctx, 400, 200, 40, 60, 8); ctx.fill(); tag(g, "hero", 400, 280, { size: 11, color: INK });
    ctx.fillStyle = "#b34a3f"; rrect(ctx, 530, 90, 50, 60, 10); ctx.fill(); tag(g, "foe", 540, 170, { size: 11, color: INK });
    const dmg = u < 3 ? 0 : u < 5.2 ? 0.15 : 0.35; ctx.fillStyle = "#333"; ctx.fillRect(510, 70, 90, 8); ctx.fillStyle = "#7fcf7a"; ctx.fillRect(510, 70, 90 * (1 - dmg), 8);
    if (u >= 3) tag(g, "red tally -> attack", 420, 310, { size: 12, color: "#d9534f" });
    vignette(g, 0.2); tag(g, "Match-three board: swaps, cascades and battle tallies", 16, 24, { maxW: 610, color: INK }); } });
