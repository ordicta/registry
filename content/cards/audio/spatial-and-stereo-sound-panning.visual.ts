import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "audio", seed: 45, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.4,
  alt: "A listener shown as a head between a left and right speaker. A sound source, a small speaker icon, moves in a circle around the listener. Meters under the left and right channels grow and shrink as the source moves to each side, and a line from the listener to the source shows its direction. A label shows the pan value from -1 to 1.",
  setup: () => null,
  draw(g) { backdrop(g, "audio", false); const { ctx } = g; const T = g.t * 10; const a = T / 10 * Math.PI * 2;
    const cx = 320, cy = 190; const sx = cx + Math.cos(a) * 170, sy = cy + Math.sin(a) * 100;
    ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.beginPath(); ctx.ellipse(cx, cy, 170, 100, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = "#f2c14e"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(sx, sy); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#cfd6e6"; ctx.beginPath(); ctx.arc(cx, cy, 22, 0, 7); ctx.fill(); ctx.fillStyle = "#222"; ctx.fillRect(cx - 34, cy - 8, 12, 18); ctx.fillRect(cx + 22, cy - 8, 12, 18);
    ctx.fillStyle = "#e07a5f"; rrect(ctx, sx - 14, sy - 12, 28, 24, 5); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(sx, sy, 6, 0, 7); ctx.fill();
    const pan = Math.cos(a); const L = (1 - pan) / 2, Rr = (1 + pan) / 2;
    [["L", 60, L], ["R", 540, Rr]].forEach(([n, x, v]) => { ctx.fillStyle = "#333"; ctx.fillRect(x as number, 80, 40, 220); ctx.fillStyle = "#5fb3e0"; ctx.fillRect(x as number, 300 - 220 * (v as number), 40, 220 * (v as number)); tag(g, n as string, (x as number) + 15, 320, { size: 14, color: INK }); });
    tag(g, "pan " + pan.toFixed(2), cx - 30, 330, { size: 13, color: INK });
    vignette(g, 0.2); tag(g, "Spatial audio: source position drives left and right levels", 16, 24, { maxW: 610, color: INK }); } });
