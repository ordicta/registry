import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
const R0 = rng(2);
export default define<null>({ domain: "lighting", seed: 43, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.85,
  alt: "A ground plane seen at an angle with a box and a sphere standing on it, lit by a small area light above. At first the shadows are made of a few sharp, offset copies and look noisy. As more jittered samples accumulate, the shadows become smooth and soft, darker near the objects and fading outward, and a sample counter rises.",
  setup: () => null,
  draw(g) { backdrop(g, "lighting", false); const { ctx } = g; const T = g.t * 10; const u = T % 10; const n = Math.max(1, Math.floor(u * 6));
    ctx.fillStyle = "#c9c4b8"; ctx.fillRect(0, 40, 640, 300);
    const samples = Math.min(n, 60);
    for (let i = 0; i < samples; i++) { const jx = (R0() - 0.5) * 70, jy = (R0() - 0.5) * 24; ctx.fillStyle = "rgba(30,30,40," + (0.5 / samples * 3).toFixed(3) + ")";
      ctx.beginPath(); ctx.ellipse(300 + jx * 0.6, 250 + jy * 0.5, 70 + Math.abs(jx) * 0.3, 22, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(440 + jx * 0.6, 270 + jy * 0.5, 50, 18, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#b5654a"; ctx.fillRect(250, 150, 70, 90); ctx.fillStyle = "#8a4a36"; ctx.beginPath(); ctx.moveTo(320, 150); ctx.lineTo(345, 135); ctx.lineTo(345, 225); ctx.lineTo(320, 240); ctx.fill(); ctx.fillStyle = "#d0805a"; ctx.beginPath(); ctx.moveTo(250, 150); ctx.lineTo(275, 135); ctx.lineTo(345, 135); ctx.lineTo(320, 150); ctx.fill();
    ctx.fillStyle = "#5f7fb5"; ctx.beginPath(); ctx.arc(430, 215, 36, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff6c8"; ctx.beginPath(); ctx.arc(330 + Math.sin(T) * 4, 70, 14, 0, 7); ctx.fill();
    tag(g, "samples " + samples, 30, 320, { size: 13, color: "#222" });
    vignette(g, 0.2); tag(g, "Accumulated soft shadows: jittered samples blend over frames", 16, 24, { maxW: 610, color: INK }); } });
