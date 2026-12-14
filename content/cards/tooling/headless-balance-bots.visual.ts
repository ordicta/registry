import { define, backdrop, tag, pal, dot, glowLine, rrect, clamp, mix, rng } from "../../../packages/visuals/src/kit.ts";
// Headless balance runs, simulated for real: a small tower-defence wave model stepped at 1/60 s with no rendering. Enemies
// walk a path of length 1; towers add damage to the leading enemy. Three bots (idle, basic, good) play 8 waves over 5 seeds;
// a bot thinks every 0.5 s and buys or upgrades with its gold. Pressure per wave = mean progress of the furthest fifth.
const WAVES = 8, SEEDS = 5, DT = 1 / 60;
function play(style: number, seed: number) { const r = rng(seed * 31 + style); let gold = 60, towers = 0, think = 0; const press: number[] = [], leaks: number[] = [];
  for (let w = 0; w < WAVES; w++) { const n = 6 + w * 2, hp = 10 + w * 7; const en = Array.from({ length: n }, (_, i) => ({ d: -i * 0.06 - r() * 0.02, hp, sp: 0.09 + r() * 0.02 })); let far = en.map(() => 0); let leak = 0, t = 0;
    while (en.some((e) => e.hp > 0 && e.d < 1) && t < 120) { t += DT; think -= DT; if (think <= 0) { think = 0.5; const price = style === 2 ? 25 : 40; if (style > 0 && gold >= price) { gold -= price; towers += style === 2 ? 1.3 : 1; } }
      let dmg = towers * 9 * DT; for (const e of en) { if (e.hp <= 0 || e.d >= 1) continue; e.d += e.sp * DT; if (e.d > 0 && dmg > 0) { const k = Math.min(dmg, e.hp); e.hp -= k; dmg -= k; if (e.hp <= 0) gold += 3; } if (e.d >= 1) leak++; }
      en.forEach((e, i) => (far[i] = Math.max(far[i], clamp(e.d)))); }
    far.sort((a, b) => b - a); const top = far.slice(0, Math.max(1, Math.ceil(n / 5))); press.push(top.reduce((a, b) => a + b, 0) / top.length); leaks.push(leak); gold += 20; }
  return { press, leaks }; }
export default define<{ res: { press: number[]; leaks: number[] }[][] }>({ domain: "tooling", seed: 4, params: { waves: WAVES, seeds: SEEDS, step: "1/60 s", think: "0.5 s" }, illustrative: false, animated: true, seconds: 9, stillAt: 0.99,
  alt: "A grid of pressure values for eight waves (columns) and three bot styles (rows: idle, basic, good), each cell coloured from green (enemies barely got anywhere) to red (enemies reached the gate), filled in seed by seed as headless runs finish. The idle row is red from the first wave, the basic row turns red in later waves, and the good row stays mostly green, with lives lost per wave printed in each cell.",
  setup() { return { res: [0, 1, 2].map((s) => Array.from({ length: SEEDS }, (_, k) => play(s, k + 1))) }; },
  draw(g, S) { backdrop(g, "tooling", false); const { ctx } = g; const done = Math.min(SEEDS, 1 + Math.floor(g.t * SEEDS * 1.1)); const names = ["idle bot", "basic bot", "good bot"]; const x0 = 120, y0 = 80, cw = 58, ch = 60;
    for (let s = 0; s < 3; s++) { tag(g, names[s], 24, y0 + s * ch + 26, { size: 11 }); for (let w = 0; w < WAVES; w++) { let pr = 0, lk = 0; for (let k = 0; k < done; k++) { pr += S.res[s][k].press[w]; lk += S.res[s][k].leaks[w]; } pr /= done; lk /= done;
        ctx.fillStyle = "hsl(" + Math.round(120 * (1 - pr)) + ",70%," + (30 + 12 * pr) + "%)"; rrect(ctx, x0 + w * cw, y0 + s * ch, cw - 6, ch - 8, 6); ctx.fill();
        tag(g, pr.toFixed(2), x0 + w * cw + (cw - 6) / 2, y0 + s * ch + 16, { size: 10, align: "center", color: "#ffffff" }); tag(g, lk.toFixed(1) + " lost", x0 + w * cw + (cw - 6) / 2, y0 + s * ch + 34, { size: 8, align: "center", color: "#ffffffc0" }); } }
    for (let w = 0; w < WAVES; w++) tag(g, "wave " + (w + 1), x0 + w * cw + (cw - 6) / 2, y0 - 12, { size: 9, align: "center" });
    tag(g, "pressure: mean progress of the furthest fifth, averaged over " + done + " of " + SEEDS + " seeds", 18, 22, { maxW: 600, size: 11 }); tag(g, "no rendering, fixed 1/60 s steps, same seed gives the same table", 320, 340, { align: "center", size: 10, maxW: 560 }); } });
