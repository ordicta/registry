import { define, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Height-field water run for real with the update rule of three.js examples/webgl_gpgpu_water.html (MIT): the next height
// is (sum of the four neighbours) / 2 minus the height one step ago, times a damping factor (0.995 here); drops are
// cosine-shaped dents. 320 x 180 cells, clamped edges, five drops at different times, 150 steps. Shading uses normals from
// neighbour differences, a sky gradient reflection and a sun highlight.
const GW = 320, GH = 180;
type S = { u: Float32Array };
export default define<S>({ domain: "water", seed: 8, params: { grid: "320 x 180", steps: 150, damping: 0.995, drops: 5 }, illustrative: true, animated: false,
  alt: "A top-down view of a pool of teal water covered in interlocking rings of ripples. Five drops have landed at different moments, so some ring sets are wide and faint while one near the right is small and sharp. Where rings cross they form chequered interference patterns, and rings that reached the edges bounce back inwards. Bright sun glints sit on the wave crests.",
  setup: () => { let u = new Float32Array(GW * GH), p = new Float32Array(GW * GH); const drops = [[0, 80, 60], [25, 230, 110], [60, 140, 140], [95, 270, 40], [128, 200, 70]];
    const at = (a: Float32Array, x: number, y: number) => a[Math.min(GH - 1, Math.max(0, y)) * GW + Math.min(GW - 1, Math.max(0, x))];
    for (let k = 0; k < 150; k++) { const n = new Float32Array(GW * GH); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x; let v = ((at(u, x + 1, y) + at(u, x - 1, y) + at(u, x, y + 1) + at(u, x, y - 1)) * 0.5 - p[i]) * 0.995;
      for (const [dk, dx, dy] of drops) if (dk === k) { const r = Math.hypot(x - dx, y - dy); if (r < 5) v -= (Math.cos((r * Math.PI) / 5) + 1) * 1.2; } n[i] = v; } p = u; u = n; }
    return { u }; },
  draw(g, s) { const { ctx } = g; const p = pal("water"); const im = new ImageData(GW, GH); const u = s.u;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x; const hx = u[y * GW + Math.max(0, x - 1)] - u[y * GW + Math.min(GW - 1, x + 1)], hy = u[Math.max(0, y - 1) * GW + x] - u[Math.min(GH - 1, y + 1) * GW + x];
      const nx = hx * 1.4, ny = hy * 1.4, nl = Math.hypot(nx, ny, 1); const ndl = Math.max(0, (nx * -0.45 + ny * -0.55 + 0.7) / nl); const spec = Math.pow(ndl, 60); const sky = 0.5 + 0.5 * (ny / nl);
      im.data[i * 4] = Math.min(255, 10 + 40 * sky + 255 * spec); im.data[i * 4 + 1] = Math.min(255, 70 + 90 * ndl + 30 * sky + 255 * spec); im.data[i * 4 + 2] = Math.min(255, 90 + 100 * ndl + 40 * sky + 240 * spec); im.data[i * 4 + 3] = 255; }
    const cv = new OffscreenCanvas(GW, GH); cv.getContext("2d")!.putImageData(im, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, 0, 0, 640, 360);
    vignette(g, 0.25); tag(g, "Height-field ripples: new = neighbours / 2 - previous", 16, 16, { maxW: 560, color: p.glow }); tag(g, "320 x 180 cells, 5 drops, 150 steps", 624, 344, { align: "right", size: 11 }); } });
