import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Ordered tactic rules evaluated top to bottom.
const rules = [["ally HP below 40%", "heal", "lowest ally"], ["enemy HP below 20%", "attack", "weakest enemy"], ["self MP above 30%", "cast fire", "nearest enemy"], ["always", "defend", "self"]];
export default define<null>({ domain: "ai", seed: 13, params: { rules: 4 }, illustrative: true, animated: true, seconds: 12, stillAt: 0.35,
  alt: "A table of four tactic rules, each with a condition, an action and a target, listed in priority order. A highlight tests the rules from the top: the first rule fails because no ally is hurt, the second succeeds because an enemy is weak, and the chosen action is shown on a small battle view where the unit attacks the weakest enemy. Later the battle changes and a different rule is chosen.",
  setup: () => null,
  draw(g) { backdrop(g, "ai", false); const { ctx } = g; const T = g.t * 12; const u = T % 12; const phase = u < 6 ? 0 : 1;
    const tt = (u % 6);
    const chosen = phase === 0 ? 1 : 0;
    const step = Math.min(chosen, Math.floor(tt / 1.0));
    rules.forEach((r, i) => { const y = 60 + i * 52; const testing = i === step && tt < chosen + 1.2; const ok = i === chosen && tt >= chosen + 0.8;
      ctx.fillStyle = ok ? "#2f5a3a" : testing ? "#4a4460" : "#23283a"; rrect(ctx, 24, y, 380, 44, 6); ctx.fill();
      ctx.fillStyle = "#eee"; ctx.font = "12px sans-serif"; ctx.fillText((i + 1) + ". if " + (phase === 1 && i === 0 ? "ally HP below 40%" : r[0]), 34, y + 26);
      ctx.fillStyle = "#f2c14e"; ctx.fillText(r[1], 210, y + 26); ctx.fillStyle = "#9cf"; ctx.fillText(r[2], 280, y + 26);
      if (i < step || (i === step && tt > step + 0.8 && i !== chosen)) tag(g, "no", 380, y + 26, { size: 11, color: "#d9534f" });
      if (ok) tag(g, "yes", 376, y + 26, { size: 11, color: "#7fcf7a" }); });
    // battle snapshot
    const ally = phase === 0 ? 0.9 : 0.3, enemy = phase === 0 ? 0.15 : 0.8;
    [[470, 130, "#3f6fb5", ally, "ally"], [560, 230, "#b34a3f", enemy, "enemy"]] .forEach(([x, y, c, h, n]) => { ctx.fillStyle = c as string; rrect(ctx, (x as number) - 16, (y as number) - 14, 32, 30, 6); ctx.fill();
      ctx.fillStyle = "#333"; ctx.fillRect((x as number) - 20, (y as number) - 30, 40, 5); ctx.fillStyle = "#7fcf7a"; ctx.fillRect((x as number) - 20, (y as number) - 30, 40 * (h as number), 5); tag(g, n as string, (x as number) - 12, (y as number) + 32, { size: 10, color: MUTED }); });
    ctx.fillStyle = "#5a8ad0"; rrect(ctx, 540, 106, 32, 30, 6); ctx.fill();
    if (tt >= chosen + 0.8) { ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 3; ctx.beginPath(); if (chosen === 1) { ctx.moveTo(552, 136); ctx.lineTo(560, 210); } else { ctx.moveTo(556, 126); ctx.lineTo(490, 128); } ctx.stroke();
      tag(g, chosen === 1 ? "attack weakest" : "heal hurt ally", 450, 300, { size: 12, color: "#f2c14e" }); }
    vignette(g, 0.2); tag(g, "Tactic rules tested in order; the first that applies wins", 16, 24, { maxW: 610, color: INK }); } });
