import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Three upgrade cards dealt from a weighted rarity roll; reroll changes the hand; one is picked.
const pool = [["Swift Step", 0], ["Iron Skin", 0], ["Sharp Edge", 0], ["Lucky Coin", 0], ["Quick Hands", 1], ["Frost Touch", 1], ["Vampiric", 1], ["Storm Call", 2], ["Phoenix", 2]] as [string, number][];
const rn = ["common", "rare", "epic"], rc = ["#b9c2cf", "#5aa8ff", "#c79bff"];
function mul(a: number) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hand(draft: number, reroll: number) { const r = mul(1234 + draft * 7919 + reroll * 104729); const out: [string, number][] = []; let guard = 0;
  while (out.length < 3 && guard++ < 50) { const w = r(); const rar = w < 0.6 ? 0 : w < 0.9 ? 1 : 2; const c = pool.filter(p => p[1] === rar && !out.some(o => o[0] === p[0])); const pick = c.length ? c[Math.floor(r() * c.length)] : pool.filter(p => !out.some(o => o[0] === p[0]))[0]; if (pick) out.push(pick); }
  return out; }
export default define<null>({ domain: "gameplay", seed: 23, params: { hand: 3, weights: [0.6, 0.3, 0.1] }, illustrative: true, animated: true, seconds: 12, stillAt: 6.9,
  alt: "Three upgrade cards dealt face up side by side, each with a rarity colour band: common grey, rare blue or epic purple. The rarity weights are shown as a bar on the right. One card lifts as it is chosen, then a new draft deals three new cards; sometimes a reroll replaces the hand before the choice.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g;
    const T = g.t % 12, phase = Math.floor(T / 4), f = (T % 4) / 4; const reroll = phase === 2 ? 1 : 0; const h = hand(phase + 1, reroll);
    const pickIdx = [1, 0, 2][phase];
    h.forEach(([name, rar], i) => { const deal = Math.max(0, Math.min(1, (f - 0.05 - i * 0.06) / 0.2)); const e = 1 - Math.pow(1 - deal, 3);
      const chosen = f > 0.6 && i === pickIdx; const lift = chosen ? Math.min(1, (f - 0.6) / 0.15) * 18 : 0;
      const x = 40 + i * 140, y = 90 + (1 - e) * 200 - lift, w = 124, hh = 170;
      ctx.save(); ctx.globalAlpha = e * (f > 0.8 && i !== pickIdx ? 1 - (f - 0.8) * 3 : 1);
      ctx.fillStyle = "#1c1830"; rrect(ctx, x, y, w, hh, 10); ctx.fill(); ctx.strokeStyle = chosen ? "#ffd25a" : rc[rar]; ctx.lineWidth = chosen ? 4 : 2.5; ctx.stroke();
      ctx.fillStyle = rc[rar]; rrect(ctx, x + 10, y + 12, w - 20, 10, 5); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.08)"; rrect(ctx, x + 22, y + 36, w - 44, 64, 8); ctx.fill();
      dot(ctx, x + w / 2, y + 68, 18, rc[rar]);
      ctx.fillStyle = "#f1e9dc"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center"; ctx.fillText(name, x + w / 2, y + 124);
      ctx.fillStyle = rc[rar]; ctx.font = "11px sans-serif"; ctx.fillText(rn[rar], x + w / 2, y + 146);
      if (chosen) { ctx.fillStyle = "#ffd25a"; ctx.font = "bold 11px sans-serif"; ctx.fillText("picked", x + w / 2, y + 164); }
      ctx.restore(); });
    const kx = 470; tag(g, "rarity weights", kx, 80, { size: 10, color: MUTED });
    const ws = [0.6, 0.3, 0.1]; let yy = 100; ws.forEach((w, i) => { ctx.fillStyle = rc[i]; ctx.fillRect(kx, yy, 150 * w, 16); tag(g, Math.round(w * 100) + "% " + rn[i], kx + 4, yy + 34, { size: 9, color: MUTED }); yy += 52; });
    tag(g, "draft " + (phase + 1) + (reroll ? ", reroll 1" : ""), kx, 280, { size: 10, color: pal("gameplay").a });
    tag(g, "same seed, same hand", kx, 310, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Upgrade draft: seeded pick-one-of-three", 16, 24, { maxW: 610, color: INK }); } });
