import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
// Flat sprite vs normal-mapped sprite lit by a moving lamp.
function sprite(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, lit: boolean, lx: number, ly: number) {
  const G = 16;
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
    const nx = (i + 0.5) / G * 2 - 1, ny = (j + 0.5) / G * 2 - 1; const d = nx * nx + ny * ny; if (d > 0.92) continue;
    const nz = Math.sqrt(1 - d);
    let v = 0.55;
    if (lit) { const dx = lx - (x + (i + 0.5) * s), dy = ly - (y + (j + 0.5) * s); const L = Math.hypot(dx, dy, 40); const diff = Math.max(0, (nx * dx + ny * dy + nz * 40) / L); v = 0.18 + 0.85 * diff; }
    const eye = (i === 5 || i === 10) && (j === 6 || j === 7);
    ctx.fillStyle = eye ? "#1a1a22" : css([clamp(0.35 * v + 0.1, 0, 1), clamp(0.75 * v, 0, 1), clamp(0.45 * v, 0, 1)]);
    ctx.fillRect(x + i * s, y + j * s, s, s); } }
export default define<null>({ domain: "rendering", seed: 2, params: {}, illustrative: true, animated: true, seconds: 8, stillAt: 0.3,
  alt: "Two copies of the same round green sprite character. The left copy is flat and keeps the same colour as a glowing lamp moves around it. The right copy has relief from a normal map derived from its shape: its surface brightens on the side facing the lamp and darkens on the far side, with a rim of light, so it looks rounded.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const { ctx } = g; const T = g.t * 8; const a = T / 8 * Math.PI * 2;
    const lx = 320 + Math.cos(a) * 250, ly = 190 + Math.sin(a) * 110;
    sprite(ctx, 90, 90, 11, false, lx, ly); sprite(ctx, 370, 90, 11, true, lx, ly);
    const grd = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26); grd.addColorStop(0, "rgba(255,240,180,1)"); grd.addColorStop(1, "rgba(255,220,120,0)"); ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(lx, ly, 26, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff4c8"; ctx.beginPath(); ctx.arc(lx, ly, 5, 0, 7); ctx.fill();
    tag(g, "flat sprite", 130, 300, { size: 13, color: INK }); tag(g, "with normal map", 400, 300, { size: 13, color: INK });
    vignette(g, 0.2); tag(g, "Normal-mapped sprite lighting from a moving lamp", 16, 24, { maxW: 610, color: INK }); } });
