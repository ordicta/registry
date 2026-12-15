import { define, backdrop, tag, vignette, pal, pixels, clamp, W, H } from "../../../packages/visuals/src/kit.ts";
// Screen-space god rays as in three.js's GodRaysShader example: an occlusion mask (1 where geometry blocks the sky, 0 for
// open sky) at quarter resolution is blurred towards the sun's screen position in three passes of 6 taps with step
// sizes 1/6, 1/36 and 1/216 of the screen, skipping taps past the sun and dividing by 6; the composite adds intensity x
// (1 - blurred) to the colour. The scene is a forest edge: tree trunks and canopies against a hazy sky with the sun low
// behind them. Left of the split line: the plain render. Right: with the god rays added.
const RW = 160, RH = 90;
export function radialPass(src: Float32Array, sun: [number, number], step: number) { const out = new Float32Array(RW * RH);
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const u = (x + 0.5) / RW, v = (y + 0.5) / RH; const dx = sun[0] - u, dy = sun[1] - v, dist = Math.hypot(dx, dy) || 1e-6; const sx = (step * dx) / dist, sy = (step * dy) / dist, iters = dist / step; let cu = u, cv = v, col = 0;
    for (let i = 0; i < 6; i++) { if (i <= iters && cv < 1) { const px = clamp(Math.floor(cu * RW), 0, RW - 1), py = clamp(Math.floor(cv * RH), 0, RH - 1); col += src[py * RW + px]; } cu += sx; cv += sy; }
    out[y * RW + x] = col / 6; }
  return out; }
export default define<{ occ: (u: number, v: number) => number; rays: Float32Array; sun: [number, number] }>({ domain: "rendering", seed: 5, params: { passes: 3, taps: 6, steps: "1/6, 1/36, 1/216", maskSize: "160x90", intensity: 0.7 }, illustrative: true, animated: false,
  alt: "A forest edge at sunset: dark tree trunks and leafy canopies stand against a hazy orange sky with the sun low behind them. On the left side of a thin vertical split the image is plain; on the right, pale shafts of light fan out from the sun through the gaps between the trees, with darker wedges behind each trunk and canopy, produced by blurring a mask of the trees towards the sun's screen position in three passes and adding the result.",
  setup: (rand) => { const trees = Array.from({ length: 11 }, (_, i) => ({ x: 0.04 + i * 0.093 + (rand() - 0.5) * 0.05, w: 0.012 + rand() * 0.014, top: 0.22 + rand() * 0.25, r: 0.05 + rand() * 0.05, blobs: Array.from({ length: 6 }, () => [(rand() - 0.5) * 0.09, (rand() - 0.5) * 0.09, 0.025 + rand() * 0.03]) }));
    const occ = (u: number, v: number) => { if (v > 0.86) return 1; for (const t of trees) { if (Math.abs(u - t.x) < t.w && v > t.top) return 1; for (const [bx, by, br] of t.blobs) { const dx = (u - t.x - bx) * (W / H), dy = v - t.top - by; if (dx * dx + dy * dy < br * br * 1.6) return 1; } } return 0; };
    const mask = new Float32Array(RW * RH); for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) mask[y * RW + x] = occ((x + 0.5) / RW, (y + 0.5) / RH);
    const sun: [number, number] = [0.56, 0.36]; let r = radialPass(mask, sun, 1 / 6); r = radialPass(r, sun, 1 / 36); r = radialPass(r, sun, 1 / 216); return { occ, rays: r, sun }; },
  draw(g, s) { backdrop(g, "rendering", false); const p = pal("rendering"); void p;
    const samp = (u: number, v: number) => { const x = u * RW - 0.5, y = v * RH - 0.5, x0 = clamp(Math.floor(x), 0, RW - 2), y0 = clamp(Math.floor(y), 0, RH - 2), fx = clamp(x - x0), fy = clamp(y - y0); const a = s.rays[y0 * RW + x0], b = s.rays[y0 * RW + x0 + 1], c = s.rays[(y0 + 1) * RW + x0], d = s.rays[(y0 + 1) * RW + x0 + 1]; return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy; };
    pixels(g, 0, 0, W, H, (u, v, o) => { const sd = Math.hypot((u - s.sun[0]) * (W / H), v - s.sun[1]); const glow = Math.exp(-sd * 9) * 0.9 + Math.exp(-sd * 2.2) * 0.25; const sky: [number, number, number] = [0.32 + 0.5 * v + glow, 0.2 + 0.25 * v + glow * 0.8, 0.22 + 0.05 * v + glow * 0.45];
      let c: [number, number, number] = s.occ(u, v) ? [0.05 + 0.04 * (1 - v), 0.04, 0.05] : sky; if (u > 0.5) { const add = 0.7 * (1 - samp(u, v)) * 0.55; c = [c[0] + add * 1.0, c[1] + add * 0.82, c[2] + add * 0.55]; } o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; }, 0.75);
    g.ctx.fillStyle = "rgba(255,255,255,0.5)"; g.ctx.fillRect(W / 2 - 0.5, 40, 1, H - 80);
    tag(g, "plain", W / 2 - 12, 340, { align: "right", size: 10 }); tag(g, "+ god rays (3 passes x 6 taps)", W / 2 + 12, 340, { size: 10 });
    vignette(g, 0.3); tag(g, "God rays: an occlusion mask blurred towards the sun, then added", 16, 16, { maxW: W - 32 }); } });
