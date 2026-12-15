import { run, C, text, slider, type Demo } from "./kit.ts";
// Screen-space god rays as in three.js's GodRaysShader example (r170, MIT): render an occlusion mask (sky 0, anything
// blocking it 1) at low resolution, blur it towards the sun's screen position in up to three passes of 6 taps with step
// lengths 1/6, 1/36 and 1/216 of the screen (taps past the sun are skipped), then add intensity x (1 - blurred) on top
// of the scene. Here the mask is 120 x 68 and drawn scaled up, which keeps each frame cheap on phones.
const RW = 120, RH = 68;
export function radialPass(src: Float32Array, sun: [number, number], step: number) { const out = new Float32Array(RW * RH);
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const u = (x + 0.5) / RW, v = (y + 0.5) / RH, dx = sun[0] - u, dy = sun[1] - v, dist = Math.hypot(dx, dy) || 1e-6, sx = (step * dx) / dist, sy = (step * dy) / dist, iters = dist / step; let cu = u, cv = v, col = 0;
    for (let i = 0; i < 6; i++) { if (i <= iters && cv < 1 && cv >= 0 && cu >= 0 && cu < 1) col += src[Math.floor(cv * RH) * RW + Math.floor(cu * RW)]; cu += sx; cv += sy; } out[y * RW + x] = col / 6; }
  return out; }
export default (el: HTMLElement, animated: boolean) => {
  let passes = 3, inten = 0.7; const cv = document.createElement("canvas"); cv.width = RW; cv.height = RH; const g = cv.getContext("2d")!; const img = g.createImageData(RW, RH);
  const occ = (u: number, v: number, t: number) => { if (v > 0.84 + 0.03 * Math.sin(u * 9)) return 1; for (let i = 0; i < 7; i++) { const x = 0.08 + i * 0.14 + 0.01 * Math.sin(t + i), top = 0.3 + 0.08 * Math.sin(i * 2.3); if (Math.abs(u - x) < 0.012 && v > top) return 1; const dx = (u - x) * 1.77, dy = v - top + 0.02, sw = 0.012 * Math.sin(t * 1.3 + i * 1.7); if ((dx - sw) ** 2 + dy * dy < 0.0042 || (dx + 0.05 - sw) ** 2 + (dy - 0.04) ** 2 < 0.0018) return 1; } return 0; };
  const d: Demo = { frames: 600, fps: 30, aspect: 0.5625, caption: "God rays: the sun moves behind swaying trees; a low-resolution mask of the trees is blurred towards the sun and added to the image",
    render(ctx, w, h, k) { const c = C(); const t = (k / 600) * Math.PI * 2; const sun: [number, number] = [0.5 + 0.32 * Math.cos(t), 0.36 + 0.12 * Math.sin(t)];
      const m = new Float32Array(RW * RH); for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) m[y * RW + x] = occ((x + 0.5) / RW, (y + 0.5) / RH, t);
      let b = m; const steps = [1 / 6, 1 / 36, 1 / 216]; for (let p = 0; p < passes; p++) b = radialPass(b, sun, steps[p]);
      for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const u = (x + 0.5) / RW, v = (y + 0.5) / RH, i = y * RW + x, sd = Math.hypot((u - sun[0]) * 1.77, v - sun[1]); const glow = Math.exp(-sd * 10) * 0.9 + Math.exp(-sd * 2.5) * 0.2;
        let r = 0.3 + 0.45 * v + glow, gg = 0.2 + 0.22 * v + glow * 0.8, bb = 0.28 + glow * 0.4; if (m[i]) { r = 0.06; gg = 0.05; bb = 0.07; } const a = passes ? inten * (1 - b[i]) * 0.55 : 0; r += a; gg += a * 0.82; bb += a * 0.55;
        img.data[i * 4] = Math.min(255, r * 255); img.data[i * 4 + 1] = Math.min(255, gg * 255); img.data[i * 4 + 2] = Math.min(255, bb * 255); img.data[i * 4 + 3] = 255; }
      g.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, 0, 0, w, h); text(ctx, passes ? passes + " pass" + (passes > 1 ? "es" : "") + " x 6 taps on a " + RW + " x " + RH + " mask" : "god rays off", 8, 16, c.ink, 11); },
    extra(bar, refresh) { slider(bar, "passes", 0, 3, 1, passes, (x) => { passes = x; refresh(); }); slider(bar, "intensity", 0, 1.5, 0.05, inten, (x) => { inten = x; refresh(); }); } };
  return run(el, d, animated);
};
