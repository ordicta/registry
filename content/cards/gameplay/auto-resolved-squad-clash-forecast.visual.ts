import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "gameplay", seed: 66, params: {}, illustrative: true, animated: true, seconds: 12, stillAt: 0.35,
  alt: "Two squads on small grids face each other, each with a front row and a back row. Before the fight, a forecast panel shows each unit's predicted health afterwards. The clash then resolves automatically: units attack in turn following row rules, health bars drop, and the result matches the forecast, ending with one side winning.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 12; const u = T % 12;
    const fight = u > 4; const prog = clamp((u - 4) / 6);
    function unit(x: number, y: number, c: string, hp: number) { ctx.fillStyle = hp <= 0 ? "#444" : c; rrect(ctx, x - 16, y - 14, 32, 30, 5); ctx.fill(); ctx.fillStyle = "#333"; ctx.fillRect(x - 18, y + 20, 36, 5); ctx.fillStyle = "#7fcf7a"; ctx.fillRect(x - 18, y + 20, 36 * Math.max(0, hp), 5); }
    const endA = [0.8, 0.5, 0.9, 0.6, 0.7, 1], endB = [0, 0.2, 0, 0.3, 0.4, 0];
    for (let i = 0; i < 6; i++) { const r = Math.floor(i / 3), c = i % 3; const y = 110 + c * 70;
      unit(230 - r * 60, y, "#3f6fb5", fight ? mix(1, endA[i], prog) : 1); unit(410 + r * 60, y, "#b34a3f", fight ? mix(1, endB[i], prog) : 1); }
    if (!fight) { ctx.fillStyle = "#1f2740"; rrect(ctx, 200, 270, 240, 60, 6); ctx.fill(); tag(g, "forecast: win, 2 units lost", 215, 295, { size: 12, color: "#f2c14e" }); tag(g, "predicted HP shown per unit", 215, 318, { size: 11, color: "#cfd6e6" }); }
    else { const ax = 250 + Math.sin(T * 8) * 10; if (prog < 1) { ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(260, 180); ctx.lineTo(395, 180); ctx.stroke(); } tag(g, prog < 1 ? "auto-resolving from seed" : "result matches forecast", 220, 310, { size: 13, color: INK }); }
    tag(g, "front", 215, 70, { size: 10, color: MUTED }); tag(g, "back", 155, 70, { size: 10, color: MUTED });
    vignette(g, 0.2); tag(g, "Squad clash: forecast first, then automatic resolution", 16, 24, { maxW: 610, color: INK }); } });
