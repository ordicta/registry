import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "rendering", seed: 65, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.5,
  alt: "A diagram of a 2D game canvas with a transparent WebGL overlay canvas stacked exactly on top of it, drawn slightly offset to show the layers. The game canvas is uploaded as a texture, passes for bloom, colour grading and vignette run in order, and the result appears on the overlay with a glow and graded colours. A pointer passes through the overlay to the game.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const { ctx } = g; const T = g.t * 10; const u = T % 10;
    ctx.fillStyle = "#243050"; ctx.fillRect(30, 110, 200, 150); ctx.fillStyle = "#4f8a4a"; ctx.fillRect(30, 220, 200, 40); ctx.fillStyle = "#d9534f"; ctx.fillRect(110, 190, 24, 30); tag(g, "2D game canvas", 70, 285, { size: 12, color: INK });
    ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 2; ctx.strokeRect(50, 90, 200, 150); tag(g, "WebGL overlay", 150, 80, { size: 12, color: "#f2c14e" });
    const passes = ["upload", "bloom", "grade", "vignette"]; const k = Math.floor(u / 2.5);
    passes.forEach((s, i) => { const x = 290 + i * 80; ctx.fillStyle = i <= k ? "#33406a" : "#1f2433"; rrect(ctx, x, 160, 66, 44, 6); ctx.fill(); ctx.strokeStyle = i === k ? "#f2c14e" : "#555"; ctx.stroke(); tag(g, s, x + 10, 186, { size: 12, color: "#fff" }); if (i < 3) { ctx.strokeStyle = "#888"; ctx.beginPath(); ctx.moveTo(x + 66, 182); ctx.lineTo(x + 80, 182); ctx.stroke(); } });
    ctx.strokeStyle = "#888"; ctx.beginPath(); ctx.moveTo(250, 170); ctx.lineTo(290, 180); ctx.stroke();
    const glow = k >= 1 ? 1 : 0; ctx.fillStyle = "#243050"; ctx.fillRect(400, 240, 200, 90); if (glow) { ctx.fillStyle = "rgba(255,220,120,0.35)"; ctx.beginPath(); ctx.arc(522, 290, 30, 0, 7); ctx.fill(); } ctx.fillStyle = k >= 2 ? "#e0703f" : "#d9534f"; ctx.fillRect(510, 275, 24, 30); ctx.fillStyle = "#4f8a4a"; ctx.fillRect(400, 310, 200, 20);
    tag(g, "result on overlay", 440, 232, { size: 11, color: INK });
    vignette(g, 0.2); tag(g, "WebGL post-processing overlay over a 2D canvas", 16, 24, { maxW: 610, color: INK }); } });
