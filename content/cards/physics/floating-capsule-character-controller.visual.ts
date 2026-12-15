import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "physics", seed: 52, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.5,
  alt: "A side view of ground with a small step and a gentle slope. A capsule character moves right, held a short distance above the ground. A dashed ray goes down from the capsule to the ground, the floating distance is marked, and a spring symbol between the capsule and the ground compresses as the capsule passes over the step, so the capsule rises smoothly instead of catching on the edge.",
  setup: () => null,
  draw(g) { backdrop(g, "physics", false); const { ctx } = g; const T = g.t * 10; const u = T % 10;
    const ground = (x: number) => x < 220 ? 280 : x < 330 ? 260 : x < 470 ? 260 : 260 - (x - 470) * 0.35;
    ctx.fillStyle = "#5a6a4a"; ctx.beginPath(); ctx.moveTo(0, 340); for (let x = 0; x <= 640; x += 4) ctx.lineTo(x, ground(x)); ctx.lineTo(640, 340); ctx.fill();
    const cx = 40 + (u / 10) * 560; const float = 50; const bob = Math.sin(T * 9) * 2 * (cx > 210 && cx < 235 ? 2 : 1);
    const cy = ground(cx) - float + bob - 30;
    ctx.setLineDash([4, 4]); ctx.strokeStyle = "#f2c14e"; ctx.beginPath(); ctx.moveTo(cx, cy + 30); ctx.lineTo(cx, ground(cx)); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = "#9ad"; ctx.lineWidth = 2; ctx.beginPath(); const top = cy + 30, bot = ground(cx); for (let i = 0; i <= 8; i++) { const y = mix(top, bot, i / 8); ctx.lineTo(cx + 14 + (i % 2 ? 6 : -6), y); } ctx.stroke();
    ctx.fillStyle = "#3f6fb5"; rrect(ctx, cx - 16, cy - 30, 32, 60, 16); ctx.fill(); ctx.strokeStyle = "#cfe"; ctx.stroke();
    tag(g, "floating distance", cx + 24, (cy + 30 + ground(cx)) / 2, { size: 11, color: "#f2c14e" });
    tag(g, "step", 250, 250, { size: 11, color: "#fff" }); tag(g, "slope", 520, 230, { size: 11, color: "#fff" });
    vignette(g, 0.2); tag(g, "Floating capsule: ground ray and spring hold the character", 16, 24, { maxW: 610, color: INK }); } });
