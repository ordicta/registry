import { define, backdrop, tag, vignette, pal, rrect } from "../../../packages/visuals/src/kit.ts";
// Alias method following rand_distr's WeightedAliasIndex (src/weighted/weighted_alias.rs, MIT OR Apache-2.0), ported:
// an eight-item loot table is turned into eight equal columns by Vose's pairing (weights scaled by n against the sum,
// small and big stacks), and 20,000 picks are drawn with one column roll and one coin each. Left: the alias table.
// Right: the share of picks per item against the target share.
const ITEMS = ["copper", "iron", "herb", "potion", "silver", "gem", "relic", "crown"]; const W8 = [30, 22, 18, 12, 8, 5, 3, 2];
const COL = ["#c98a4b", "#9aa7b4", "#5fd39a", "#ff7a9a", "#d8dee6", "#5cc8ff", "#b48cff", "#ffd166"];
export function table(w: number[]) { const n = w.length, S = w.reduce((a, b) => a + b, 0); const odds = w.map((v) => v * n); const alias = new Array(n).fill(-1); const sm: number[] = [], bg: number[] = [];
  odds.forEach((v, i) => (v < S ? sm : bg).push(i)); while (sm.length && bg.length) { const s = sm.pop()!, b = bg.pop()!; alias[s] = b; odds[b] = odds[b] - S + odds[s]; (odds[b] < S ? sm : bg).push(b); } for (const i of [...sm, ...bg]) odds[i] = S; return { S, odds, alias }; }
export default define<{ t: ReturnType<typeof table>; tally: number[] }>({ domain: "procedural", seed: 21, params: { items: 8, picks: 20000 }, illustrative: false, animated: false,
  alt: "Left, eight equal-height columns labelled with loot items from copper to crown. Each column is split into a lower part in its own item's colour and, for most columns, an upper part in another item's colour, its alias; the common items copper and iron fill the top parts of many rare columns. Right, horizontal bars for the eight items showing the share of 20,000 picks, each ending right at a thin white tick for its target share, from 30 percent for copper down to 2 percent for crown.",
  setup: (rand) => { const t = table(W8); const tally = new Array(8).fill(0); for (let i = 0; i < 20000; i++) { const c = Math.min(7, Math.floor(rand() * 8)); tally[rand() * t.S < t.odds[c] ? c : t.alias[c]]++; } return { t, tally }; },
  draw(g, s) { backdrop(g, "procedural", false); const p = pal("procedural"); const ctx = g.ctx; const S = W8.reduce((a, b) => a + b, 0);
    const x0 = 24, y0 = 60, cw = 34, TH = 220;
    for (let i = 0; i < 8; i++) { const keep = s.t.odds[i] / s.t.S, x = x0 + i * cw; ctx.fillStyle = COL[i]; rrect(ctx, x + 3, y0 + TH * (1 - keep), cw - 6, TH * keep, 3); ctx.fill();
      if (keep < 0.999) { ctx.fillStyle = COL[s.t.alias[i]]; ctx.globalAlpha = 0.8; rrect(ctx, x + 3, y0, cw - 6, TH * (1 - keep) - 2, 3); ctx.fill(); ctx.globalAlpha = 1; }
      ctx.save(); ctx.translate(x + cw / 2 + 4, y0 + TH + 8); ctx.rotate(Math.PI / 2.6); ctx.fillStyle = "#eaf1f8"; ctx.font = "600 10px ui-sans-serif, system-ui, sans-serif"; ctx.fillText(ITEMS[i], 0, 0); ctx.restore(); }
    tag(g, "alias table: 8 equal columns, own item below, alias above", x0 + 4 * cw, 46, { align: "center", size: 10, maxW: 280 });
    const gx = 318, gy = 62, rowH = 28, bw = 170; const maxShare = W8[0] / S;
    for (let i = 0; i < 8; i++) { const y = gy + i * rowH, share = s.tally[i] / 20000, target = W8[i] / S; ctx.fillStyle = COL[i]; rrect(ctx, gx + 52, y, Math.max(2, (share / maxShare) * bw), rowH - 10, 3); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx + 52 + (target / maxShare) * bw, y - 3); ctx.lineTo(gx + 52 + (target / maxShare) * bw, y + rowH - 7); ctx.stroke();
      ctx.fillStyle = "#eaf1f8"; ctx.font = "600 10px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "right"; ctx.fillText(ITEMS[i], gx + 46, y + 12); ctx.textAlign = "left"; ctx.fillText((share * 100).toFixed(1) + "% / " + (target * 100).toFixed(0) + "%", gx + 60 + bw, y + 12); }
    tag(g, "20,000 picks: bar = share picked, tick = target", gx + 140, 46, { align: "center", size: 10, maxW: 280 });
    vignette(g, 0.12); tag(g, "Alias method: a weighted loot table as equal two-item columns, and 20,000 constant-time picks", 16, 16, { maxW: 600, color: p.glow }); } });
