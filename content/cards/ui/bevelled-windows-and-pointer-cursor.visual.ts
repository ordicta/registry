import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Bevelled gradient window opening from centre with bobbing hand cursor.
export default define<null>({ domain: "ui", seed: 15, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.6,
  alt: "A role-playing game menu drawn as a bevelled window with a blue gradient fill and a light and dark edge. The window grows outward from its centre when it opens. A pointing hand bobs beside the selected row, a highlighted band marks that row, and the selection moves down the list of commands. A more-text arrow blinks at the bottom of a dialogue box beside it.",
  setup: () => null,
  draw(g) { backdrop(g, "ui", false); const { ctx } = g; const T = g.t * 10; const u = T % 10;
    ctx.fillStyle = "#3b6b3b"; ctx.fillRect(0, 40, 640, 300);
    const open = clamp(u / 1.2); const e = 1 - Math.pow(1 - open, 3);
    const rows = ["Item", "Magic", "Equip", "Status", "Save"];
    const W = 220 * e, Hh = 230 * e, cx = 190, cy = 180;
    if (e > 0.05) { const gr = ctx.createLinearGradient(0, cy - Hh / 2, 0, cy + Hh / 2); gr.addColorStop(0, "#2a4fa8"); gr.addColorStop(1, "#101c50");
      ctx.fillStyle = gr; rrect(ctx, cx - W / 2, cy - Hh / 2, W, Hh, 8 * e); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = "#c8d8ff"; ctx.beginPath(); ctx.moveTo(cx - W / 2, cy + Hh / 2 - 6); ctx.lineTo(cx - W / 2, cy - Hh / 2 + 6); ctx.lineTo(cx + W / 2 - 6, cy - Hh / 2); ctx.stroke();
      ctx.strokeStyle = "#0a1030"; ctx.beginPath(); ctx.moveTo(cx + W / 2, cy - Hh / 2 + 6); ctx.lineTo(cx + W / 2, cy + Hh / 2 - 6); ctx.lineTo(cx - W / 2 + 6, cy + Hh / 2); ctx.stroke();
      if (e > 0.95) { const sel = Math.floor(u / 1.6) % rows.length;
        ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fillRect(cx - W / 2 + 12, cy - 92 + sel * 38, W - 24, 30);
        rows.forEach((r, i) => { ctx.fillStyle = "#fff"; ctx.font = "16px serif"; ctx.fillText(r, cx - 50, cy - 70 + i * 38); });
        const bob = Math.sin(T * 6) * 3; const hy = cy - 78 + sel * 38;
        ctx.fillStyle = "#f4f0e0"; ctx.beginPath(); ctx.moveTo(cx - 84 + bob, hy); ctx.lineTo(cx - 66 + bob, hy + 6); ctx.lineTo(cx - 72 + bob, hy + 10); ctx.lineTo(cx - 78 + bob, hy + 18); ctx.lineTo(cx - 84 + bob, hy + 14); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#222"; ctx.stroke(); } }
    // dialogue box
    const gr2 = ctx.createLinearGradient(0, 200, 0, 310); gr2.addColorStop(0, "#2a4fa8"); gr2.addColorStop(1, "#101c50"); ctx.fillStyle = gr2; rrect(ctx, 340, 210, 280, 110, 8); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#c8d8ff"; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "14px serif"; ctx.fillText("The road ahead is long,", 356, 245); ctx.fillText("traveller.", 356, 270);
    if (Math.floor(T * 2) % 2 === 0) { ctx.fillStyle = "#f2c14e"; ctx.beginPath(); ctx.moveTo(590, 296); ctx.lineTo(606, 296); ctx.lineTo(598, 306); ctx.fill(); }
    vignette(g, 0.2); tag(g, "Bevelled windows that grow open, with a bobbing pointer", 16, 24, { maxW: 610, color: INK }); } });
