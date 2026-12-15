import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "physics", seed: 24, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.5,
  alt: "A top-down mini-golf hole with green grass, wooden walls and a round bumper. A dotted aim line shows the pull-back shot, the ball rolls, bounces off a wall with the reflection angle marked, glances off the bumper, slows with friction and drops into the hole with a flag. A small label shows the fixed step split into substeps.",
  setup: () => null,
  draw(g) { backdrop(g, "physics", false); const { ctx } = g; const T = g.t * 10; const u = T % 10;
    ctx.fillStyle = "#4f9a4a"; rrect(ctx, 40, 50, 560, 280, 10); ctx.fill(); ctx.strokeStyle = "#8a5a30"; ctx.lineWidth = 10; ctx.strokeRect(40, 50, 560, 280);
    ctx.fillStyle = "#8a5a30"; ctx.fillRect(300, 50, 12, 150);
    ctx.fillStyle = "#c8ccd4"; ctx.beginPath(); ctx.arc(430, 250, 22, 0, 7); ctx.fill();
    ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(520, 110, 10, 0, 7); ctx.fill(); ctx.strokeStyle = "#ddd"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(520, 110); ctx.lineTo(520, 70); ctx.stroke(); ctx.fillStyle = "#d9534f"; ctx.beginPath(); ctx.moveTo(520, 70); ctx.lineTo(540, 77); ctx.lineTo(520, 84); ctx.fill();
    const path: [number, number][] = [[100, 260], [295, 130], [420, 232], [515, 112]];
    const seg = [0, 0.35, 0.65, 1]; const p = clamp((u - 1) / 7);
    let x = path[0][0], y = path[0][1];
    for (let i = 0; i < 3; i++) { if (p >= seg[i + 1]) { x = path[i + 1][0]; y = path[i + 1][1]; } else if (p > seg[i]) { const f = (p - seg[i]) / (seg[i + 1] - seg[i]); x = mix(path[i][0], path[i + 1][0], f); y = mix(path[i][1], path[i + 1][1], f); break; } }
    if (u < 1) { ctx.setLineDash([4, 4]); ctx.strokeStyle = "#fff"; ctx.beginPath(); ctx.moveTo(100, 260); ctx.lineTo(100 - 40, 260 + 27); ctx.stroke(); ctx.setLineDash([]); tag(g, "pull back", 40, 320, { size: 11, color: "#fff" }); }
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill();
    if (p > 0.35) tag(g, "bounce", 250, 110, { size: 11, color: "#fff" });
    tag(g, "60 Hz step, " + (p > 0.3 ? 4 : 2) + " substeps", 420, 320, { size: 11, color: "#fff" });
    if (p >= 1) tag(g, "holed in 2", 480, 150, { size: 12, color: "#f2c14e" });
    vignette(g, 0.2); tag(g, "Mini golf: ball against walls and bumpers in fixed substeps", 16, 24, { maxW: 610, color: INK }); } });
