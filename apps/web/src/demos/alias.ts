import { run, C, text, slider, type Demo } from "./kit.ts";
// Alias method following rand_distr's WeightedAliasIndex (src/weighted/weighted_alias.rs, MIT OR Apache-2.0): weights
// are scaled by n and compared with their sum; Vose's pairing with two stacks gives each column a kept share and an
// alias. Each frame rolls a column and a coin, and the tally of picks is compared with the target probabilities.
export function build(w: number[]) { const n = w.length, S = w.reduce((a, b) => a + b, 0); const odds = w.map((v) => v * n); const alias = new Array(n).fill(-1); const sm: number[] = [], bg: number[] = [];
  odds.forEach((v, i) => (v < S ? sm : bg).push(i)); while (sm.length && bg.length) { const s = sm.pop()!, b = bg.pop()!; alias[s] = b; odds[b] = odds[b] - S + odds[s]; (odds[b] < S ? sm : bg).push(b); }
  for (const i of [...sm, ...bg]) odds[i] = S; return { S, odds, alias }; }
export const sample = (t: ReturnType<typeof build>, r1: number, r2: number) => { const i = Math.min(t.odds.length - 1, Math.floor(r1 * t.odds.length)); return r2 * t.S < t.odds[i] ? i : t.alias[i]; };
export default (el: HTMLElement, animated: boolean) => {
  let skew = 2; const N = 360, PER = 4; const names = ["common", "uncommon", "rare", "epic", "legend", "junk"];
  const weights = () => names.map((_, i) => Math.max(0.05, Math.pow(1 / (i + 1), skew) * (i === 5 ? 3 : 1)));
  const d: Demo = { frames: N, fps: 30, aspect: 0.66, caption: "Alias method: a loot table of six weighted items is rearranged into six equal columns, each holding its own item and at most one alias; every frame rolls a column and a coin, and the tally of picks converges on the target weights",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const wt = weights(); const t = build(wt); const n = wt.length; const cols = [c.a1, c.a2, c.a3, "#5fd39a", "#ff7a9a", c.mut];
      let s = 17; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; const tally = new Array(n).fill(0); let last = { col: 0, coin: 0, pick: 0 };
      for (let i = 0; i <= k * PER; i++) { const r1 = r(), r2 = r(); const p = sample(t, r1, r2); tally[p]++; last = { col: Math.min(n - 1, Math.floor(r1 * n)), coin: r2, pick: p }; }
      const half = w / 2, top = 30, TH = h * 0.5, cw = (half - 24) / n;
      text(ctx, "alias table (each column = 1/" + n + ")", 8, 16, c.ink, 11);
      for (let i = 0; i < n; i++) { const x = 8 + i * cw, keep = t.odds[i] / t.S; ctx.fillStyle = cols[i]; ctx.fillRect(x + 2, top + TH * (1 - keep), cw - 4, TH * keep); if (keep < 1) { ctx.fillStyle = cols[t.alias[i]]; ctx.globalAlpha = 0.75; ctx.fillRect(x + 2, top, cw - 4, TH * (1 - keep)); ctx.globalAlpha = 1; } }
      const lx = 8 + last.col * cw, ly = top + TH * (1 - last.coin); ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.strokeRect(lx + 1, top - 1, cw - 2, TH + 2); ctx.beginPath(); ctx.moveTo(lx - 2, ly); ctx.lineTo(lx + cw + 2, ly); ctx.stroke();
      text(ctx, "roll: column " + last.col + ", coin " + last.coin.toFixed(2) + " -> " + names[last.pick], 8, top + TH + 18, c.ink, 11);
      const total = (k * PER + 1); const S = wt.reduce((a, b) => a + b, 0); const gx = half + 8, gw = half - 16, rowH = Math.min(24, (h - 40) / n);
      text(ctx, total + " picks: bar = share picked, line = target", gx, 16, c.ink, 11);
      for (let i = 0; i < n; i++) { const y = top + i * rowH; const share = tally[i] / total, target = wt[i] / S; ctx.fillStyle = cols[i]; ctx.fillRect(gx + 52, y + 3, gw * 0.62 * share / Math.max(...wt.map((v) => v / S)), rowH - 8);
        ctx.strokeStyle = c.ink; ctx.beginPath(); const tx = gx + 52 + gw * 0.62 * target / Math.max(...wt.map((v) => v / S)); ctx.moveTo(tx, y + 1); ctx.lineTo(tx, y + rowH - 3); ctx.stroke(); text(ctx, names[i], gx, y + rowH - 8, c.mut, 10); text(ctx, (share * 100).toFixed(1) + "%", gx + gw, y + rowH - 8, c.mut, 10, "right"); } },
    extra(bar, refresh) { slider(bar, "skew", 0, 3, 0.1, skew, (x) => { skew = x; refresh(); }); } };
  return run(el, d, animated);
};
