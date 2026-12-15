import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Two rank lines facing each other; a skill highlights usable ranks and hit ranks; a death closes the gap.
type U = { n: string; c: string };
const A: U[] = [{ n: "Knight", c: "#5aa0ff" }, { n: "Archer", c: "#5aa0ff" }, { n: "Mage", c: "#5aa0ff" }, { n: "Healer", c: "#5aa0ff" }];
export default define<null>({ domain: "gameplay", seed: 3, params: { ranks: 4 }, illustrative: true, animated: true, seconds: 12, stillAt: 0.3,
  alt: "Two rows of four characters facing each other, numbered by rank with rank 1 at the front in the middle. The archer in rank 2 is highlighted as able to use a skill, and enemy ranks 1 and 2 glow as targets it can hit, while enemy ranks 3 and 4 stay dim. Later a skill from the back rank is shown, then an enemy in front dies and the enemies behind slide forward to close the gap.",
  setup: () => null,
  draw(g) { const T = g.t * 12.0; backdrop(g, "gameplay", false); const { ctx } = g; const t = T % 12; const phase = t < 4 ? 0 : t < 8 ? 1 : 2;
    const slot = 62, mid = 320;
    const deadF = phase === 2 ? clamp((t - 8.6) / 0.6) : 0; const slide = phase === 2 ? clamp((t - 9.4) / 0.8) : 0;
    const actor = phase === 1 ? 3 : 1; const usable = phase === 1 ? [3, 4] : [2, 3]; const hits = phase === 1 ? [3, 4] : [1, 2];
    const enemies = ["Brute", "Goblin", "Shaman", "Hexer"];
    for (let r = 1; r <= 4; r++) {
      const ax = mid - 40 - (r - 1) * slot; const canUse = usable.includes(r);
      ctx.fillStyle = r === actor + 1 - 0 ? "#000" : "#000";
      const isActor = r === (phase === 1 ? 4 : 2);
      ctx.save(); if (isActor) { ctx.shadowColor = "#ffe08a"; ctx.shadowBlur = 16; } ctx.fillStyle = A[r - 1].c; rrect(ctx, ax - 22, 170, 44, 70, 8); ctx.fill(); ctx.restore();
      ctx.fillStyle = "#f1d2b0"; ctx.beginPath(); ctx.arc(ax, 156, 14, 0, 7); ctx.fill();
      ctx.fillStyle = INK; ctx.font = "11px sans-serif"; ctx.textAlign = "center"; ctx.fillText(A[r - 1].n, ax, 258); ctx.fillStyle = isActor ? "#ffe08a" : MUTED; ctx.fillText("rank " + r, ax, 274);
      if (isActor) { ctx.strokeStyle = "#ffe08a"; ctx.lineWidth = 2; rrect(ctx, ax - 26, 138, 52, 106, 10); ctx.stroke(); }
      // enemy
      let er = r; let ex = mid + 40 + (r - 1) * slot; const dying = phase === 2 && r === 1;
      if (phase === 2 && r > 1) ex -= slide * slot;
      const target = hits.includes(r) && !(phase === 2 && t > 8.6 && r === 1);
      ctx.globalAlpha = dying ? 1 - deadF : target ? 1 : 0.45;
      ctx.save(); if (target) { ctx.shadowColor = "#ff6b6b"; ctx.shadowBlur = 16; } ctx.fillStyle = dying ? "#777" : "#e0605a"; rrect(ctx, ex - 22, 170, 44, 70, 8); ctx.fill(); ctx.restore();
      ctx.fillStyle = "#e8c9a8"; ctx.beginPath(); ctx.arc(ex, 156, 14, 0, 7); ctx.fill();
      ctx.fillStyle = INK; ctx.fillText(enemies[r - 1], ex, 258); ctx.fillStyle = target ? "#ff9a8a" : MUTED; ctx.fillText("rank " + (phase === 2 && r > 1 && slide > 0.5 ? r - 1 : r), ex, 274);
      ctx.textAlign = "left"; ctx.globalAlpha = 1; }
    ctx.strokeStyle = "#44506a"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(mid, 120); ctx.lineTo(mid, 290); ctx.stroke(); ctx.setLineDash([]);
    const label = phase === 0 ? "Archer, rank 2: bow shot reaches enemy ranks 1-2" : phase === 1 ? "Healer, rank 4: staff bolt reaches enemy ranks 3-4" : t < 8.6 ? "Enemy rank 1 is hit" : "Enemy rank 1 dies; ranks behind slide forward";
    tag(g, label, 120, 90, { size: 13, color: INK });
    tag(g, "gold outline: actor    red glow: reachable targets", 170, 320, { size: 11, color: MUTED });
    vignette(g, 0.25); tag(g, "Rank lines: skills usable from some ranks, hitting others", 16, 24, { maxW: 610, color: INK }); } });
