import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Rhythm grade: timing windows with barely tier, counts and letter grade.
const tiers = [["Perfect", 0.06, "#f2c14e"], ["Great", 0.12, "#7fcf7a"], ["Good", 0.2, "#5fb3e0"], ["Barely", 0.3, "#c08ae0"]] as const;
export default define<null>({ domain: "gameplay", seed: 9, params: {}, illustrative: true, animated: true, seconds: 12, stillAt: 0.8,
  alt: "A horizontal timing bar centred on the beat, with nested windows labelled Perfect, Great, Good and a wider Barely tier at the edge. Notes arrive and are judged where they land, and the tier name flashes at each hit. Counters for each tier increase, the score rises by each tier's weight, and at the end the score is turned into a letter grade with a per-section result.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 12; const u = T % 12;
    const cx = 320, y = 150, sc = 700;
    [...tiers].reverse().forEach(([n, w, c]) => { ctx.fillStyle = c; ctx.globalAlpha = 0.35; ctx.fillRect(cx - w * sc, y - 22, w * 2 * sc, 44); ctx.globalAlpha = 1; });
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, y - 30); ctx.lineTo(cx, y + 30); ctx.stroke();
    [...tiers].reverse().forEach(([n, w, c], i) => tag(g, n, cx + w * sc - 40, y + 50 + (3 - i) * 0, { size: 10, color: c }));
    const offs = [0.01, 0.08, 0.17, 0.26, -0.03, 0.1, -0.22, 0.02, 0.28, -0.09];
    const counts = [0, 0, 0, 0]; let score = 0; let last = -1;
    offs.forEach((o, i) => { const th = 0.6 + i * 0.9; if (u < th) { const x = cx + o * sc + (th - u) * 260; if (x < 620) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); } return; }
      const a = Math.abs(o); const k = a <= 0.06 ? 0 : a <= 0.12 ? 1 : a <= 0.2 ? 2 : 3; counts[k]++; score += [100, 75, 40, 15][k]; last = k;
      ctx.fillStyle = tiers[k][2]; ctx.beginPath(); ctx.arc(cx + o * sc, y, 5, 0, 7); ctx.fill(); });
    if (last >= 0 && u < 10) tag(g, tiers[last][0] + "!", cx - 30, y - 44, { size: 18, color: tiers[last][2] });
    tiers.forEach(([n, , c], i) => { tag(g, n + " " + counts[i], 40 + i * 110, 270, { size: 12, color: c }); });
    tag(g, "score " + score, 500, 270, { size: 13, color: INK });
    if (u > 10) { const pct = score / (offs.length * 100); const grade = pct > 0.9 ? "S" : pct > 0.75 ? "A" : pct > 0.55 ? "B" : "C"; tag(g, "Grade " + grade + "   section 2: B", 220, 320, { size: 20, color: "#f2c14e" }); }
    vignette(g, 0.2); tag(g, "Rhythm grading with a barely tier and a letter grade", 16, 24, { maxW: 610, color: INK }); } });
