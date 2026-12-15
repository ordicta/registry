import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Falling notes on lanes, a judgement line with perfect/good windows, and popups.
const notes = [[0.3,0],[1.1,1],[1.9,2],[2.6,3],[3.4,1],[4.2,0],[4.9,2],[5.7,3],[6.4,1],[7.2,0]];
const offs = [0.01, -0.04, 0.07, 0.0, 0.12, -0.02, 0.05, -0.09, 0.2, 0.01];
const LANES = ["#ff7a9a", "#7fd4ff", "#b6f27c", "#ffd25a"];
export default define<null>({ domain: "gameplay", seed: 11, params: { perfect: 0.045, good: 0.1 }, illustrative: true, animated: true, seconds: 8,
  alt: "Four vertical lanes with notes falling toward a judgement line near the bottom. Around the line are bands for the perfect and good timing windows. When a note reaches the line it is hit and a popup says Perfect, Good or Miss depending on how far the press was from the beat, and a combo counter rises on hits.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const p = pal("gameplay");
    const T = g.t % 8, lx = 150, lw = 60, top = 44, hitY = 290, speed = 150;
    const px = (dt: number) => Math.abs(dt) * speed;
    ctx.fillStyle = "rgba(255,210,90,0.10)"; ctx.fillRect(lx, hitY - px(0.1), lw * 4, 2 * px(0.1));
    ctx.fillStyle = "rgba(182,242,124,0.22)"; ctx.fillRect(lx, hitY - px(0.045), lw * 4, 2 * px(0.045));
    for (let l = 0; l <= 4; l++) { ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.beginPath(); ctx.moveTo(lx + l * lw, top); ctx.lineTo(lx + l * lw, 320); ctx.stroke(); }
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lx - 6, hitY); ctx.lineTo(lx + 4 * lw + 6, hitY); ctx.stroke();
    let combo = 0;
    notes.forEach(([tn, lane], i) => { const press = tn + offs[i]; const verdict = Math.abs(offs[i]) <= 0.045 ? "Perfect" : Math.abs(offs[i]) <= 0.1 ? "Good" : "Miss";
      if (T > press && verdict !== "Miss") combo++; if (T > press && verdict === "Miss") combo = 0;
      const y = hitY - (tn - T) * speed;
      if (T < press && y > top - 20) { ctx.fillStyle = LANES[lane]; rrect(ctx, lx + lane * lw + 6, y - 7, lw - 12, 14, 6); ctx.fill(); }
      const dt = T - press; if (dt >= 0 && dt < 0.6) { ctx.globalAlpha = 1 - dt / 0.6; const col = verdict === "Perfect" ? "#b6f27c" : verdict === "Good" ? "#ffd25a" : "#ff6a6a";
        dot(ctx, lx + lane * lw + lw / 2, hitY, 16 * (1 - dt), col); ctx.globalAlpha = 1 - dt / 0.6;
        ctx.fillStyle = col; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center"; ctx.fillText(verdict + (verdict === "Miss" ? "" : " " + (offs[i] >= 0 ? "+" : "") + Math.round(offs[i] * 1000) + " ms"), lx + lane * lw + lw / 2, hitY - 30 - dt * 30); ctx.globalAlpha = 1; } });
    // windows legend
    const kx = 430;
    ctx.fillStyle = "rgba(182,242,124,0.5)"; ctx.fillRect(kx, 120, 18, 14); tag(g, "perfect ±45 ms", kx + 26, 132, { size: 10, color: MUTED });
    ctx.fillStyle = "rgba(255,210,90,0.35)"; ctx.fillRect(kx, 146, 18, 14); tag(g, "good ±100 ms", kx + 26, 158, { size: 10, color: MUTED });
    tag(g, "combo " + combo, kx, 210, { size: 16, color: INK });
    tag(g, "judgement line", kx, 296, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Rhythm timing: hits judged by distance from the beat", 16, 24, { maxW: 610, color: INK }); } });
