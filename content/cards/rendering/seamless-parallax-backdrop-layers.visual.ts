import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Parallax layers scrolling at different speeds.
export default define<null>({ domain: "rendering", seed: 8, params: { layers: 4 }, illustrative: true, animated: true, seconds: 12, stillAt: 0.5,
  alt: "A side-view scene with four generated backdrop layers: a sky with clouds, far mountains, nearer hills and a foreground strip, plus a small character running in place. As the view scrolls, the clouds drift slowly, the far mountains move a little faster, the hills faster still and the foreground fastest, and each layer repeats without a visible seam.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const { ctx } = g; const T = g.t * 12;
    const sky = ctx.createLinearGradient(0, 40, 0, 340); sky.addColorStop(0, "#6fb3e6"); sky.addColorStop(1, "#cfe8f5"); ctx.fillStyle = sky; ctx.fillRect(0, 40, 640, 300);
    const cam = T * 40;
    function layer(speed: number, base: number, amp: number, col: string, k: number, period: number) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 340);
      for (let x = 0; x <= 640; x += 4) { const px = (x + cam * speed) / period * Math.PI * 2; const h = base + Math.sin(px * k) * amp + Math.sin(px * k * 2.3 + 1.7) * amp * 0.4; ctx.lineTo(x, h); }
      ctx.lineTo(640, 340); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = "rgba(255,255,255,0.8)"; for (let i = 0; i < 6; i++) { const x = ((i * 140 - cam * 0.1) % 840 + 840) % 840 - 100; ctx.beginPath(); ctx.ellipse(x, 80 + (i % 3) * 18, 36, 12, 0, 0, 7); ctx.fill(); }
    layer(0.25, 200, 40, "#8aa6c8", 2, 320); layer(0.5, 250, 35, "#5f86a0", 3, 320); layer(0.8, 295, 18, "#4f7a48", 4, 320); layer(1.0, 325, 6, "#3b5a34", 6, 160);
    const bob = Math.abs(Math.sin(T * 8)) * 4; ctx.fillStyle = "#d9483b"; rrect(ctx, 300, 290 - bob, 18, 26, 4); ctx.fill(); ctx.fillStyle = "#f1d2b0"; ctx.beginPath(); ctx.arc(309, 284 - bob, 8, 0, 7); ctx.fill();
    [["clouds 0.1x", 60], ["far 0.25x", 185], ["hills 0.5x", 238], ["near 0.8x", 286]].forEach(([t, y]) => tag(g, t as string, 560, (y as number) + 8, { size: 10, color: "#1d2a33" }));
    vignette(g, 0.2); tag(g, "Parallax backdrop: seamless layers scroll at their own speeds", 16, 24, { maxW: 610, color: INK }); } });
