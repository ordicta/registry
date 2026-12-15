import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Shop list beside a stacked bag.
export default define<null>({ domain: "gameplay", seed: 10, params: {}, illustrative: true, animated: true, seconds: 12, stillAt: 0.55,
  alt: "A shop window on the left lists items with icons and prices and an amount picker; the cursor moves down the list and a tooltip compares a sword with the equipped one using up and down arrows. On the right the bag shows stacked items with counts and a capacity meter. Buying adds items to a stack, raises its count and lowers the gold total, and a purchase that exceeds gold is refused.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 12; const u = T % 12;
    const items = [["Potion", 30, "#d9534f"], ["Ether", 60, "#5f8fd9"], ["Iron sword", 220, "#c8ccd4"], ["Shield", 180, "#b08a4a"], ["Elixir", 400, "#c08ae0"]] as const;
    ctx.fillStyle = "#1f2740"; rrect(ctx, 24, 44, 300, 300, 8); ctx.fill(); ctx.fillStyle = "#1f2740"; rrect(ctx, 340, 44, 280, 300, 8); ctx.fill();
    tag(g, "SHOP", 40, 66, { size: 13, color: "#f2c14e" }); tag(g, "BAG", 356, 66, { size: 13, color: "#f2c14e" });
    const sel = Math.min(4, Math.floor(u / 2.2));
    items.forEach(([n, p, c], i) => { const y = 80 + i * 44; if (i === sel) { ctx.fillStyle = "#33406a"; ctx.fillRect(32, y, 284, 38); }
      ctx.fillStyle = c; rrect(ctx, 42, y + 8, 22, 22, 4); ctx.fill(); ctx.fillStyle = "#eee"; ctx.font = "13px sans-serif"; ctx.fillText(n, 74, y + 24); ctx.fillStyle = "#f2c14e"; ctx.fillText(p + " G", 250, y + 24); });
    const bought = [0, 0, 0, 0, 0]; let gold = 900; let refused = false;
    for (let i = 0; i < sel; i++) { if (i === 4) { refused = true; continue; } bought[i] += i === 0 ? 3 : 1; gold -= items[i][1] * (i === 0 ? 3 : 1); }
    items.forEach(([n, , c], i) => { const x = 356 + (i % 3) * 86, y = 84 + Math.floor(i / 3) * 80; ctx.fillStyle = "#2a3350"; rrect(ctx, x, y, 76, 68, 5); ctx.fill();
      if (bought[i]) { ctx.fillStyle = c; rrect(ctx, x + 22, y + 10, 30, 30, 4); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "bold 12px sans-serif"; ctx.fillText("x" + bought[i], x + 48, y + 62); }
      ctx.fillStyle = MUTED; ctx.font = "10px sans-serif"; ctx.fillText(n.slice(0, 9), x + 4, y + 60); });
    const used = bought.reduce((a, b) => a + b, 0);
    tag(g, "slots " + used + "/20", 356, 262, { size: 11, color: MUTED }); ctx.fillStyle = "#333"; ctx.fillRect(356, 270, 240, 8); ctx.fillStyle = "#7fcf7a"; ctx.fillRect(356, 270, 240 * used / 20, 8);
    tag(g, "Gold " + gold, 470, 310, { size: 13, color: "#f2c14e" });
    if (sel === 2) { ctx.fillStyle = "#f4f0e0"; rrect(ctx, 150, 180, 160, 60, 6); ctx.fill(); ctx.fillStyle = "#222"; ctx.font = "11px sans-serif"; ctx.fillText("Iron sword", 160, 198); ctx.fillStyle = "#2a8a3a"; ctx.fillText("ATK +6 up", 160, 216); ctx.fillStyle = "#b3352b"; ctx.fillText("SPD -1 down", 160, 232); }
    if (sel === 0) tag(g, "amount x3", 200, 320, { size: 12, color: INK });
    if (refused) tag(g, "not enough gold", 40, 330, { size: 12, color: "#d9534f" });
    vignette(g, 0.2); tag(g, "Shop and stacked bag: buy, sell, compare, check gold", 16, 24, { maxW: 610, color: INK }); } });
