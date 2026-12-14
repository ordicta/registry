import { define, backdrop, vignette, tag, pal, css, glowLine, dot, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// Crafting: recipe book with learned and unknown recipes, a bench matched by item counts regardless of slot order.
export default define<null>({ domain: "gameplay", seed: 2, params: { slots: 3 }, illustrative: false, animated: true, seconds: 10,
  alt: "Left, a recipe book: learned recipes in colour, one marked as craftable now, and unknown recipes as dark silhouettes with a question mark and a hint about how to learn them. Right, a bench with three slots holding ingredients in any order, a plus signs, an arrow and a result slot; a work bar fills the result slot, then the result pops and the recipe is marked discovered.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const p = pal("gameplay"); const t = g.t;
    ctx.fillStyle = "#1b1610"; rrect(ctx, 24, 48, 270, 280, 10); ctx.fill(); ctx.strokeStyle = "#6b5430"; ctx.stroke();
    tag(g, "recipe book", 40, 72, { size: 11, color: "#e8c98a" });
    const book: [string, string][] = [["iron sword", "known"], ["torch", "known"], ["?", "have"], ["?", "mix"], ["salve", "known"], ["?", "crafted"]];
    book.forEach(([n, k], i) => { const x = 40 + (i % 3) * 84, y = 88 + Math.floor(i / 3) * 110; const known = k === "known";
      ctx.fillStyle = known ? "#3a2e1c" : "#14110c"; rrect(ctx, x, y, 72, 92, 6); ctx.fill(); ctx.strokeStyle = known ? "#8a6a34" : "#2a241a"; ctx.stroke();
      ctx.fillStyle = known ? css(p.A, 0.9) : "#2c2a26"; ctx.fillRect(x + 20, y + 14, 32, 32);
      if (!known) tag(g, "?", x + 36, y + 38, { size: 16, align: "center", color: MUTED });
      tag(g, known ? n : "unknown", x + 36, y + 66, { size: 9, align: "center", color: known ? INK : MUTED });
      if (!known) tag(g, k === "have" ? "hold items" : k === "mix" ? "try a mix" : "craft other", x + 36, y + 82, { size: 8, align: "center", color: "#c9a86a" });
      if (i === 0) dot(ctx, x + 64, y + 8, 4, "#5fd38a"); });
    // bench
    ctx.fillStyle = "#1b1610"; rrect(ctx, 312, 48, 304, 280, 10); ctx.fill(); ctx.strokeStyle = "#6b5430"; ctx.stroke();
    tag(g, "bench: hand mix", 328, 72, { size: 11, color: "#e8c98a" });
    const prog = (t * 1.5) % 1; const placed = Math.min(3, Math.floor(prog * 6));
    const items = ["coal", "ore", "ore"]; const cols = ["#55505e", "#c08060", "#c08060"];
    for (let i = 0; i < 3; i++) { const x = 330 + i * 62, y = 130; ctx.fillStyle = "#2a2218"; rrect(ctx, x, y, 48, 48, 6); ctx.fill(); ctx.strokeStyle = "#8a6a34"; ctx.stroke();
      if (i < placed) { ctx.fillStyle = cols[i]; ctx.fillRect(x + 12, y + 12, 24, 24); tag(g, items[i], x + 24, y + 64, { size: 8, align: "center", color: MUTED }); }
      if (i < 2) tag(g, "+", x + 55, y + 30, { size: 14, align: "center", color: "#e8c98a" }); }
    tag(g, ">", 512, 160, { size: 16, align: "center", color: "#e8c98a" });
    const rx = 530, ry = 130; ctx.fillStyle = "#2a2218"; rrect(ctx, rx, ry, 60, 48, 6); ctx.fill();
    const work = Math.max(0, Math.min(1, (prog - 0.55) / 0.3)); if (prog >= 0.55) { ctx.fillStyle = css(p.B, 0.7); ctx.fillRect(rx + 2, ry + 46 - 44 * work, 56, 44 * work); }
    if (work >= 1) { ctx.fillStyle = "#d8dde8"; ctx.fillRect(rx + 16, ry + 12, 28, 24); }
    ctx.strokeStyle = "#e8c98a"; ctx.strokeRect(rx, ry, 60, 48);
    tag(g, work >= 1 ? "ingot: discovered" : prog >= 0.55 ? "working" : "match by counts, any order", 464, 240, { size: 10, align: "center", color: work >= 1 ? "#b8f0c8" : MUTED });
    ctx.fillStyle = "#0c131b"; ctx.fillRect(340, 270, 250, 12); ctx.fillStyle = css(p.A); ctx.fillRect(340, 270, 250 * work, 12);
    vignette(g, 0.25); tag(g, "Crafting: learned recipes, unlock rules, and discovery by mixing", 16, 24, { maxW: 610, color: INK }); } });
