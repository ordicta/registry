import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Dialogue box typing letters, punctuation pause, press completes line.
const lines = ["The lantern in the old tower has gone dark.", "Will you climb up and light it again, traveller?"];
export default define<null>({ domain: "ui", seed: 43, params: { cps: 22 }, illustrative: true, animated: true, seconds: 12, stillAt: 2.4,
  alt: "A small scene with a speaker character on the left and a framed dialogue box at the bottom with a name plate. Letters appear one by one, pausing briefly at the comma, a small arrow blinks when the line is complete, and the next line starts. A press indicator shows the line being completed at once.",
  setup: () => null,
  draw(g) { backdrop(g, "ui", false); const { ctx } = g; const T = g.t % 12;
    // scene
    ctx.fillStyle = "#1d2a3a"; ctx.fillRect(20, 44, 600, 200); ctx.fillStyle = "#26384a"; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(20 + i * 110, 244); ctx.lineTo(80 + i * 110, 120 + (i % 2) * 30); ctx.lineTo(140 + i * 110, 244); ctx.fill(); }
    ctx.fillStyle = "#d8c39a"; ctx.beginPath(); ctx.arc(110, 170, 16, 0, 7); ctx.fill(); ctx.fillStyle = "#7a5a3a"; rrect(ctx, 92, 186, 36, 50, 8); ctx.fill();
    // typing schedule
    const speed = 24; let li = 0, shown = 0, stage = "type"; let t = T;
    const lineTime = (s: string) => { let d = 0; for (const ch of s) d += 1 / speed + (ch === "," || ch === "." || ch === "?" ? 0.35 : 0); return d; };
    const d0 = lineTime(lines[0]), d1 = lineTime(lines[1]);
    const advance = (s: string, tt: number, complete: boolean) => { let acc = 0, n = 0; for (const ch of s) { const c = 1 / speed + (ch === "," || ch === "." || ch === "?" ? 0.35 : 0); if (acc + c > tt) break; acc += c; n++; } return complete ? s.length : n; };
    let press = false;
    if (t < d0) { li = 0; shown = advance(lines[0], t, false); }
    else if (t < d0 + 1.6) { li = 0; shown = lines[0].length; stage = "wait"; }
    else if (t < d0 + 1.6 + d1 * 0.55) { li = 1; shown = advance(lines[1], t - d0 - 1.6, false); }
    else if (t < d0 + 2.6 + d1 * 0.55) { li = 1; shown = lines[1].length; stage = "wait"; press = true; }
    else { li = 1; shown = lines[1].length; stage = "wait"; }
    const bx = 40, by = 252, bw = 560, bh = 88;
    ctx.fillStyle = "rgba(16,14,30,0.95)"; rrect(ctx, bx, by, bw, bh, 8); ctx.fill(); ctx.strokeStyle = "#c9b68a"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#3a3350"; rrect(ctx, bx + 16, by - 14, 90, 24, 6); ctx.fill(); ctx.fillStyle = "#ffd25a"; ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center"; ctx.fillText("Keeper", bx + 61, by + 2);
    ctx.fillStyle = "#f1e9dc"; ctx.font = "17px sans-serif"; ctx.textAlign = "left"; ctx.fillText(lines[li].slice(0, shown), bx + 20, by + 40);
    if (stage === "wait" && Math.floor(g.t * 3) % 2 === 0) { ctx.fillStyle = "#ffd25a"; ctx.beginPath(); ctx.moveTo(bx + bw - 30, by + bh - 22); ctx.lineTo(bx + bw - 18, by + bh - 22); ctx.lineTo(bx + bw - 24, by + bh - 12); ctx.fill(); }
    tag(g, stage === "type" ? "typing letter by letter" : press ? "press: line completed, next" : "waiting for a press", 400, 70, { size: 10, color: stage === "type" ? MUTED : "#ffd25a" });
    vignette(g, 0.25); tag(g, "Dialogue box: typewriter text, pauses and paging", 16, 24, { maxW: 380, color: INK }); } });
