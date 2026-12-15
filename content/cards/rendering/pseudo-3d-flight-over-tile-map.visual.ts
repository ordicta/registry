import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "rendering", seed: 28, params: {}, illustrative: true, animated: true, seconds: 12, stillAt: 0.6,
  alt: "A flight view with a horizon across the middle, a blue sky above that slides sideways as the heading changes, and the ground below drawn in perspective: a grid of green and brown tiles that shrink toward the horizon and scroll toward the viewer. A winged mount seen from behind sits in the lower centre and banks left and right, and its shadow on the ground shows its height.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const { ctx } = g; const T = g.t * 12; const head = Math.sin(T / 12 * Math.PI * 2);
    const hz = 150;
    const sky = ctx.createLinearGradient(0, 40, 0, hz); sky.addColorStop(0, "#3f7fd0"); sky.addColorStop(1, "#b8dcf5"); ctx.fillStyle = sky; ctx.fillRect(0, 40, 640, hz - 40);
    ctx.fillStyle = "rgba(255,255,255,0.85)"; for (let i = 0; i < 5; i++) { const x = ((i * 150 - head * 200 + T * 4) % 800 + 800) % 800 - 80; ctx.beginPath(); ctx.ellipse(x, 70 + (i % 3) * 20, 40, 12, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#5f9a4a"; ctx.fillRect(0, hz, 640, 190);
    for (let r = 0; r < 16; r++) { const z = r + 1 - ((T * 1.5) % 1); const yTop = hz + 180 / (z + 1) * 1.0 * (z + 1) / (z + 1); const ya = hz + 200 / z, yb = hz + 200 / (z + 1); if (ya > 340) continue;
      const scale = 260 / z; for (let c = -12; c <= 12; c++) { const xa = 320 + (c - head * 3) * scale, xb = xa + scale; if (xb < 0 || xa > 640) continue; const k = ((c + r) % 3 + 3) % 3; ctx.fillStyle = k === 0 ? "#6aa552" : k === 1 ? "#5d9448" : "#9a8a55"; ctx.fillRect(Math.max(0, xa), Math.min(ya, yb), Math.min(640, xb) - Math.max(0, xa), Math.abs(ya - yb) + 0.5); } }
    void 0;
    const bank = head; const mx = 320, my = 250;
    ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(mx, 320, 30, 7, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(mx, my); ctx.rotate(bank * 0.4);
    ctx.fillStyle = "#c8a060"; ctx.beginPath(); ctx.moveTo(-70, 0 - Math.sin(T * 6) * 12); ctx.lineTo(-10, -6); ctx.lineTo(-10, 8); ctx.lineTo(-60, 12); ctx.fill(); ctx.beginPath(); ctx.moveTo(70, 0 - Math.sin(T * 6) * 12); ctx.lineTo(10, -6); ctx.lineTo(10, 8); ctx.lineTo(60, 12); ctx.fill();
    ctx.fillStyle = "#8a5a30"; ctx.beginPath(); ctx.ellipse(0, 4, 12, 22, 0, 0, 7); ctx.fill(); ctx.restore();
    vignette(g, 0.2); tag(g, "Pseudo-3D flight: tile map as perspective ground", 16, 24, { maxW: 610, color: INK }); } });
