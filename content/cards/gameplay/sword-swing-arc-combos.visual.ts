import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "gameplay", seed: 21, params: {}, illustrative: true, animated: true, seconds: 9, stillAt: 0.45,
  alt: "A top-down hero in the centre swings a sword. The swing starts with a short wind-up labelled anticipation, then the blade sweeps across an arc and the swept part of the arc is shaded; an enemy is struck on the frame the blade reaches it and flashes. The phase label changes to recovery, and a second swing follows when the next press was buffered, forming a combo.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 9; const u = T % 9;
    ctx.fillStyle = "#4f7a48"; ctx.fillRect(0, 40, 640, 300);
    const cx = 300, cy = 200, R = 90;
    const cyc = u % 3; const step = Math.floor(u / 3) + 1;
    const antic = 0.6, active = 1.2;
    const phase = cyc < antic ? "anticipation" : cyc < antic + active ? "active" : "recovery";
    const frac = clamp((cyc - antic) / active); const dir = step % 2 ? 1 : -1;
    const a0 = dir > 0 ? -2.2 : 0.6, span = 2.4;
    if (phase !== "anticipation") { ctx.fillStyle = "rgba(255,240,180,0.35)"; ctx.beginPath(); ctx.moveTo(cx, cy); const a1 = a0 + dir * span * frac; ctx.arc(cx, cy, R, Math.min(a0, a1), Math.max(a0, a1)); ctx.closePath(); ctx.fill(); }
    const ba = phase === "anticipation" ? a0 - dir * 0.4 : a0 + dir * span * frac;
    ctx.strokeStyle = "#e8ecf2"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx + Math.cos(ba) * 16, cy + Math.sin(ba) * 16); ctx.lineTo(cx + Math.cos(ba) * R, cy + Math.sin(ba) * R); ctx.stroke();
    ctx.fillStyle = "#3f6fb5"; rrect(ctx, cx - 12, cy - 12, 24, 28, 6); ctx.fill(); ctx.fillStyle = "#f1d2b0"; ctx.beginPath(); ctx.arc(cx, cy - 20, 9, 0, 7); ctx.fill();
    const ea = a0 + dir * span * 0.6; const ex = cx + Math.cos(ea) * 70, ey = cy + Math.sin(ea) * 70; const hit = phase !== "anticipation" && frac >= 0.6;
    ctx.fillStyle = hit && cyc < antic + active + 0.3 ? "#ffffff" : "#b34a3f"; rrect(ctx, ex - 12, ey - 12, 24, 26, 6); ctx.fill();
    if (hit) tag(g, "-12", ex + 14, ey - 16, { size: 13, color: "#fff" });
    tag(g, "swing " + step + ": " + phase, 30, 320, { size: 14, color: "#fff" });
    if (phase === "recovery" && cyc > 1.9 && step < 3) tag(g, "press buffered: next swing", 380, 320, { size: 12, color: "#f2c14e" });
    vignette(g, 0.2); tag(g, "Sword swing: anticipation, sweeping arc, recovery, combo", 16, 24, { maxW: 610, color: INK }); } });
