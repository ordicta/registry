import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
const R0 = rng(4);
const foes = Array.from({ length: 40 }, () => ({ a: R0() * Math.PI * 2, d: 0.6 + R0() * 0.4, s: 0.5 + R0() * 0.5 }));
export default define<null>({ domain: "gameplay", seed: 22, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.5,
  alt: "A top-down view of a hero in the middle of a field, surrounded by many small enemies closing in. Two blades orbit the hero and cut enemies they touch, and bolts fly by themselves at the nearest enemy. A dashed ring just outside the visible area marks where new enemies appear, and an experience bar at the bottom fills toward the next level.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 10;
    ctx.fillStyle = "#5f8a4a"; ctx.fillRect(0, 40, 640, 300);
    const hx = 320 + Math.sin(T * 0.5) * 30, hy = 190 + Math.cos(T * 0.4) * 15;
    ctx.setLineDash([6, 6]); ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.strokeRect(20, 50, 600, 270); ctx.setLineDash([]);
    tag(g, "spawn ring outside the view", 30, 64, { size: 10, color: "#fff" });
    foes.forEach((f, i) => { const k = ((T * 0.08 * f.s + f.d) % 1); const rr = 300 * (1 - k) + 20; const x = hx + Math.cos(f.a + T * 0.05) * rr * 1.05, y = hy + Math.sin(f.a + T * 0.05) * rr * 0.6;
      ctx.fillStyle = i % 5 ? "#8a3f6a" : "#6a3f8a"; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); });
    for (let b = 0; b < 2; b++) { const a = T * 3 + b * Math.PI; const x = hx + Math.cos(a) * 48, y = hy + Math.sin(a) * 48; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = "#dfe6ee"; ctx.fillRect(-3, -12, 6, 24); ctx.restore(); }
    for (let s = 0; s < 3; s++) { const p = ((T * 0.9 + s / 3) % 1); const a = -0.6 + s * 0.9; ctx.fillStyle = "#f2c14e"; ctx.beginPath(); ctx.arc(hx + Math.cos(a) * 220 * p, hy + Math.sin(a) * 130 * p, 3.5, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#3f6fb5"; rrect(ctx, hx - 10, hy - 10, 20, 24, 5); ctx.fill(); ctx.fillStyle = "#f1d2b0"; ctx.beginPath(); ctx.arc(hx, hy - 16, 8, 0, 7); ctx.fill();
    ctx.fillStyle = "#222"; ctx.fillRect(120, 330, 400, 8); ctx.fillStyle = "#5fb3e0"; ctx.fillRect(120, 330, 400 * ((T / 10) % 1), 8); tag(g, "XP", 96, 338, { size: 10, color: "#fff" });
    vignette(g, 0.2); tag(g, "Horde survival: weapons fire on their own timers", 16, 24, { maxW: 610, color: INK }); } });
