import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Side view pool: columns of springs, a rock drops in, waves travel, droplets, a floater bobs.
const N = 64;
export default define<null>({ domain: "water", seed: 3, params: { columns: N }, illustrative: true, animated: true, seconds: 9, stillAt: 0.3,
  alt: "A side view of a stone-lined pool. A rock falls in and pushes the surface down, throwing a crown of droplets from both sides. Waves run along the surface toward the walls and bounce back. A small wooden float bobs and tilts with the waves, and the surface slowly calms.",
  setup: () => null,
  draw(g) { backdrop(g, "water", false); const { ctx } = g; const T = g.t * 9; const t = T % 9;
    const x0 = 60, x1 = 580, sy = 170, bottom = 320; const dx = (x1 - x0) / (N - 1);
    // simulate springs deterministically from t=0
    const d = new Float32Array(N), v = new Float32Array(N); const dt = 1 / 120; const steps = Math.floor(t / dt);
    const impact = 1.2;
    for (let s = 0; s < steps; s++) { const tt = s * dt;
      if (Math.abs(tt - impact) < dt / 2) { for (let i = 0; i < N; i++) { const x = x0 + i * dx; const q = (x - 250) / 30; v[i] += 260 * Math.exp(-q * q) - 90 * Math.exp(-Math.pow((x - 200) / 20, 2)) - 90 * Math.exp(-Math.pow((x - 300) / 20, 2)); } }
      for (let i = 0; i < N; i++) { const l = i > 0 ? d[i - 1] : d[i], r = i < N - 1 ? d[i + 1] : d[i]; v[i] += (0.25 * (l + r - 2 * d[i]) * 40 - 6 * d[i] - 0.6 * v[i]) * dt * 6; }
      for (let i = 0; i < N; i++) d[i] += v[i] * dt; }
    for (let i = 0; i < N; i++) d[i] += Math.sin(i * 0.3 + t * 1.5) * 0.8;
    // pool walls
    ctx.fillStyle = "#4a4658"; ctx.fillRect(30, 120, 30, 220); ctx.fillRect(580, 120, 30, 220); ctx.fillRect(30, 320, 580, 20);
    ctx.fillStyle = "#1d4f7a"; ctx.beginPath(); ctx.moveTo(x0, bottom); for (let i = 0; i < N; i++) ctx.lineTo(x0 + i * dx, sy + d[i]); ctx.lineTo(x1, bottom); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#8fd3ff"; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i < N; i++) { const y = sy + d[i]; i ? ctx.lineTo(x0 + i * dx, y) : ctx.moveTo(x0, y); } ctx.stroke();
    // rock
    if (t < impact) { const f = t / impact; const ry = -20 + (sy + 20) * f * f; ctx.fillStyle = "#8a8f99"; ctx.beginPath(); ctx.ellipse(250, ry, 14, 11, 0.4, 0, 7); ctx.fill(); }
    else if (t < impact + 1.5) { const f = (t - impact) / 1.5; ctx.fillStyle = "rgba(138,143,153," + (1 - f) + ")"; ctx.beginPath(); ctx.ellipse(250, sy + 20 + f * 100, 14, 11, 0.4, 0, 7); ctx.fill(); }
    // droplets
    if (t > impact && t < impact + 1.4) { const f = t - impact; const r = rng(7); for (let k = 0; k < 18; k++) { const side = k % 2 ? 1 : -1; const vx = side * (40 + r() * 90), vy = -(120 + r() * 120); const x = 250 + side * 22 + vx * f, y = sy + vy * f + 300 * f * f; if (y < sy + 10) { ctx.fillStyle = "#bfe6ff"; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 7); ctx.fill(); } } }
    // floater
    const fi = Math.round((450 - x0) / dx); const fy = sy + d[fi]; const slope = (d[fi + 2] - d[fi - 2]) / (4 * dx);
    ctx.save(); ctx.translate(450, fy - 5); ctx.rotate(Math.atan(slope)); ctx.fillStyle = "#b07a3c"; rrect(ctx, -18, -7, 36, 12, 3); ctx.fill(); ctx.restore();
    tag(g, "spring columns joined to neighbours", 200, 345, { size: 10, color: MUTED });
    vignette(g, 0.25); tag(g, "Spring water surface: splashes, travelling waves, bobbing float", 16, 24, { maxW: 610, color: INK }); } });
