import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Units on a map with stamina pips, marching and resting.
export default define<null>({ domain: "gameplay", seed: 12, params: {}, illustrative: true, animated: true, seconds: 12, stillAt: 0.5,
  alt: "A small campaign map with a unit and an outpost marked by a flag. The unit marches along a path and its row of stamina pips above it drains with each step. When the pips reach zero the unit turns grey and is labelled exhausted, and an attack it tries is refused. It then reaches the outpost, rests, and the pips refill one by one.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t * 12; const u = T % 12;
    ctx.fillStyle = "#6f9a55"; ctx.fillRect(0, 40, 640, 300);
    ctx.strokeStyle = "#c9b27a"; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(60, 260); ctx.quadraticCurveTo(300, 120, 540, 220); ctx.stroke();
    ctx.fillStyle = "#7a5a3a"; ctx.fillRect(520, 170, 50, 40); ctx.fillStyle = "#c0392b"; ctx.beginPath(); ctx.moveTo(545, 170); ctx.lineTo(545, 140); ctx.lineTo(575, 150); ctx.lineTo(545, 160); ctx.fill();
    tag(g, "outpost", 512, 228, { size: 11, color: "#1d2a1a" });
    const t = clamp(u / 7); const x = mix(60, 530, t), y = 260 - Math.sin(t * Math.PI) * 120 * (1 - t * 0.3) - 0;
    let stam = u < 7 ? Math.max(0, 6 - Math.floor(u / 1.15)) : Math.min(6, Math.floor((u - 7.5) / 0.6));
    const tired = stam === 0;
    ctx.fillStyle = tired ? "#777" : "#3f6fb5"; rrect(ctx, x - 12, y - 14, 24, 26, 5); ctx.fill(); ctx.fillStyle = "#f1d2b0"; ctx.beginPath(); ctx.arc(x, y - 20, 8, 0, 7); ctx.fill();
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i < stam ? "#f2c14e" : "#3a3a3a"; ctx.fillRect(x - 24 + i * 8, y - 46, 6, 10); }
    if (tired && u < 7.5) tag(g, "exhausted: attack refused", x - 60, y + 34, { size: 11, color: "#fff" });
    if (u >= 7) tag(g, "resting at the outpost", 400, 300, { size: 12, color: "#fff" });
    vignette(g, 0.2); tag(g, "Stamina drains on the march and refills by resting", 16, 24, { maxW: 610, color: INK }); } });
