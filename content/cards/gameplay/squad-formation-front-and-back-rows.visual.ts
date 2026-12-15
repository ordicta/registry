import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Two squads in front and back rows; melee blocked by front row.
export default define<null>({ domain: "gameplay", seed: 11, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.45,
  alt: "Two squads face each other, each laid out on a small grid with a front row toward the middle and a back row behind. A melee attack from the left front row strikes the opposing front row and is shown blocked from reaching the back row. A ranged attack arcs over the front row to hit a back-row unit. As front-row units fall, the back row becomes reachable.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 10; const u = T % 10;
    const fallen = u > 6.5;
    function unit(x: number, y: number, c: string, dead: boolean) { ctx.globalAlpha = dead ? 0.25 : 1; ctx.fillStyle = c; rrect(ctx, x - 16, y - 14, 32, 30, 6); ctx.fill(); ctx.fillStyle = "#f1d2b0"; ctx.beginPath(); ctx.arc(x, y - 20, 9, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    [[150, 120], [150, 220]].forEach(([x, y]) => { ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.strokeRect(x - 40, 80, 80, 200); });
    [[410, 120], [410, 220]].forEach(([x, y]) => { ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.strokeRect(x - 40, 80, 80, 200); });
    unit(230, 120, "#3f6fb5", false); unit(230, 220, "#3f6fb5", false); unit(150, 120, "#3f6fb5", false); unit(150, 220, "#3f6fb5", false);
    unit(410, 120, "#b34a3f", fallen); unit(410, 220, "#b34a3f", fallen); unit(490, 120, "#b34a3f", false); unit(490, 220, "#b34a3f", false);
    tag(g, "back", 136, 70, { size: 10, color: MUTED }); tag(g, "front", 214, 70, { size: 10, color: MUTED }); tag(g, "front", 394, 70, { size: 10, color: MUTED }); tag(g, "back", 476, 70, { size: 10, color: MUTED });
    const p1 = (u % 5) / 2;
    if (u < 5) { const f = clamp(p1); ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(250, 120); ctx.lineTo(mix(250, 395, f), 120); ctx.stroke();
      if (f >= 1) tag(g, "melee hits front", 330, 105, { size: 11, color: "#f2c14e" });
      ctx.setLineDash([3, 4]); ctx.strokeStyle = "#888"; ctx.beginPath(); ctx.moveTo(425, 120); ctx.lineTo(475, 120); ctx.stroke(); ctx.setLineDash([]); tag(g, "blocked", 436, 140, { size: 10, color: "#aaa" }); }
    else { const f = clamp((u % 5) / 2); ctx.strokeStyle = "#7fcf7a"; ctx.lineWidth = 3; ctx.beginPath(); for (let k = 0; k <= 30 * f; k++) { const t = k / 30; const x = mix(160, fallen ? 470 : 485, t), y = 210 - Math.sin(t * Math.PI) * 110; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
      if (f >= 1) tag(g, "ranged reaches back", 400, 250, { size: 11, color: "#7fcf7a" }); }
    if (fallen) tag(g, "front row down: back row exposed", 200, 330, { size: 12, color: INK });
    vignette(g, 0.2); tag(g, "Squad formation: front row shields the back row", 16, 24, { maxW: 610, color: INK }); } });
