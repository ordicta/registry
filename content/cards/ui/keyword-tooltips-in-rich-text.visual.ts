import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Rich text with highlighted keywords; cursor hovers, tooltip opens, nested keyword opens a second tooltip.
export default define<null>({ domain: "ui", seed: 3, params: { keywords: 3 }, illustrative: true, animated: true, seconds: 12, stillAt: 0.55,
  alt: "A parchment text panel with a sentence in which the words Burning, armour and Frost are drawn in highlight colours. A pointer moves to Burning and a tooltip opens beside it explaining the status, and that tooltip contains the word fire in a highlight colour. The pointer then moves onto fire and a second, nested tooltip explains fire damage.",
  setup: () => null,
  draw(g) { const T = g.t * 12.0; backdrop(g, "ui", false); const { ctx } = g; const t = T % 12;
    ctx.fillStyle = "#efe6cf"; rrect(ctx, 40, 60, 560, 260, 10); ctx.fill(); ctx.strokeStyle = "#b9a57c"; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = "16px serif"; ctx.textBaseline = "alphabetic";
    const parts: [string, string | null][] = [["The torch leaves enemies ", null], ["Burning", "#c2410c"], [" for 3 turns.", null], ["  Shields add ", null], ["armour", "#1d4ed8"], [", and ", null], ["Frost", "#0e7490"], [" slows."]];
    let x = 64; const y = 110; const anchors: Record<string, [number, number]> = {};
    for (const [s, c] of parts) { ctx.fillStyle = c ?? "#2b2418"; ctx.fillText(s, x, y); const w = ctx.measureText(s).width; if (c) { anchors[s] = [x, w]; ctx.fillRect(x, y + 3, w, 1.5); } x += w; }
    ctx.fillStyle = "#4a4030"; ctx.font = "14px serif"; ctx.fillText("Hover a highlighted word to read what it does.", 64, 290);
    // cursor path
    const bx = anchors["Burning"]; const target: [number, number] = [bx[0] + bx[1] / 2, y - 4];
    let cx: number, cy: number; let tip = 0, nest = 0;
    if (t < 2) { const f = t / 2; cx = mix(500, target[0], f); cy = mix(250, target[1] + 6, f); }
    else if (t < 6) { cx = target[0]; cy = target[1] + 6; tip = clamp((t - 2.2) / 0.3); }
    else if (t < 7) { const f = t - 6; cx = mix(target[0], target[0] + 60, f); cy = mix(target[1] + 6, y + 52, f); tip = 1; }
    else { cx = target[0] + 60; cy = y + 52; tip = 1; nest = clamp((t - 7.2) / 0.3); if (t > 11) { tip = 12 - t; nest = 12 - t; } }
    if (tip > 0) { const tx = bx[0] - 10, ty = y + 16, tw = 230, th = 74; ctx.globalAlpha = tip; ctx.fillStyle = "#1d2433"; rrect(ctx, tx, ty, tw, th, 7); ctx.fill(); ctx.strokeStyle = "#c2410c"; ctx.stroke();
      ctx.fillStyle = "#ffb27a"; ctx.font = "bold 14px sans-serif"; ctx.fillText("Burning", tx + 12, ty + 22);
      ctx.fillStyle = "#e6ebf3"; ctx.font = "13px sans-serif"; ctx.fillText("Takes 2 damage each turn from", tx + 12, ty + 44);
      const fw = ctx.measureText("fire").width; ctx.fillStyle = "#ff8a4f"; ctx.fillText("fire", tx + 12, ty + 62); ctx.fillRect(tx + 12, ty + 65, fw, 1.2); ctx.fillStyle = "#e6ebf3"; ctx.fillText(".", tx + 12 + fw, ty + 62);
      if (nest > 0) { const nx = tx + 30, ny = ty + th + 8; ctx.globalAlpha = tip * nest; ctx.fillStyle = "#26203a"; rrect(ctx, nx, ny, 200, 56, 7); ctx.fill(); ctx.strokeStyle = "#ff8a4f"; ctx.stroke();
        ctx.fillStyle = "#ffb27a"; ctx.font = "bold 13px sans-serif"; ctx.fillText("Fire", nx + 12, ny + 20); ctx.fillStyle = "#e6ebf3"; ctx.font = "12px sans-serif"; ctx.fillText("Weak to water and frost.", nx + 12, ny + 40); }
      ctx.globalAlpha = 1; }
    // pointer
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#111"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + 16); ctx.lineTo(cx + 4, cy + 12); ctx.lineTo(cx + 8, cy + 18); ctx.lineTo(cx + 11, cy + 16); ctx.lineTo(cx + 7, cy + 10); ctx.lineTo(cx + 12, cy + 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    vignette(g, 0.25); tag(g, "Keyword tooltips: highlighted words open explanations, even nested", 16, 24, { maxW: 610, color: INK }); } });
