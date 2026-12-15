import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Caller shows a rhythm, player answers later; timeline of beats below.
const CALL = [0, 1, 1.5, 2.5];
const BEAT = 0.5, GAP = 4;
export default define<null>({ domain: "gameplay", seed: 5, params: { notes: 4 }, illustrative: true, animated: true, seconds: 8, stillAt: 0.62,
  alt: "A drummer on the left plays a four-note rhythm, each note lighting a drum and a marker on a beat timeline. After a gap of one bar, a player on the right repeats the same rhythm; each press is marked perfect or good on the timeline under the answer beats. A moving playhead crosses the timeline.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 8; const t = T % 8; const b = t / BEAT; // beats
    // characters
    const callHit = CALL.some(c => Math.abs(b - (1 + c)) < 0.25); const ansHit = CALL.some(c => Math.abs(b - (1 + GAP + c)) < 0.25);
    ctx.fillStyle = "#d98b3a"; ctx.beginPath(); ctx.arc(150, 120, 22, 0, 7); ctx.fill(); ctx.fillStyle = "#b5651d"; rrect(ctx, 124, 142, 52, 60, 10); ctx.fill();
    ctx.fillStyle = callHit ? "#ffd27a" : "#8a5a2b"; ctx.beginPath(); ctx.ellipse(150, 220, 40, 14, 0, 0, 7); ctx.fill(); ctx.fillRect(110, 220, 80, 30); 
    ctx.fillStyle = "#5aa0ff"; ctx.beginPath(); ctx.arc(490, 120, 22, 0, 7); ctx.fill(); ctx.fillStyle = "#3b6fb5"; rrect(ctx, 464, 142, 52, 60, 10); ctx.fill();
    ctx.fillStyle = ansHit ? "#9be28a" : "#44506a"; rrect(ctx, 460, 210, 60, 36, 8); ctx.fill();
    tag(g, "caller", 128, 275, { size: 11, color: MUTED }); tag(g, "player", 470, 275, { size: 11, color: MUTED });
    if (b > 1 && b < 4) tag(g, "listen!", 200, 90, { size: 13, color: "#ffd27a" }); if (b >= 5 && b < 8.5) tag(g, "repeat!", 400, 90, { size: 13, color: "#9be28a" });
    // timeline
    const x0 = 50, w = 540, y = 310; ctx.strokeStyle = "#3a4664"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke();
    const bx = (beat: number) => x0 + beat / 12 * w;
    for (let k = 0; k <= 12; k++) { ctx.strokeStyle = k % 4 === 0 ? "#6b7c99" : "#3a4664"; ctx.beginPath(); ctx.moveTo(bx(k), y - 6); ctx.lineTo(bx(k), y + 6); ctx.stroke(); }
    CALL.forEach((c, i) => { const x = bx(1 + c); ctx.fillStyle = b >= 1 + c ? "#ffd27a" : "#6b5a30"; ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill();
      const xa = bx(1 + GAP + c); const passed = b >= 1 + GAP + c; ctx.fillStyle = passed ? (i === 2 ? "#7fd1ff" : "#9be28a") : "#2f4a3a"; ctx.beginPath(); ctx.arc(xa, y, 8, 0, 7); ctx.fill();
      if (passed) { ctx.fillStyle = i === 2 ? "#7fd1ff" : "#9be28a"; ctx.font = "10px sans-serif"; ctx.textAlign = "center"; ctx.fillText(i === 2 ? "good" : "perfect", xa, y + 24); ctx.textAlign = "left"; } });
    tag(g, "call", bx(1.2), y - 16, { size: 10, color: "#ffd27a" }); tag(g, "answer, one bar later", bx(6), y - 16, { size: 10, color: "#9be28a" });
    const px = bx(Math.min(12, b)); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, y - 26); ctx.lineTo(px, y + 14); ctx.stroke();
    vignette(g, 0.25); tag(g, "Call and response: hear the rhythm, repeat it on the beat", 16, 24, { maxW: 610, color: INK }); } });
