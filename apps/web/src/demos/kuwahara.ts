import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// Classic Kuwahara filter, following the idea of Blender's compositor shader (compositor_kuwahara_classic.glsl, GPL; described,
// not copied): for each pixel, four (r+1) x (r+1) windows, one toward each corner and each including the pixel; mean and mean of
// squares per window; variance summed over r, g, b; output the mean of the window with the least variance. A noisy test picture
// (sky, hills, a sun and a house) is filtered at radius 0..5; results are cached per radius. The button compares with a box blur.
const GW = 128, GH = 80;
function picture() { const r = rng(5); const img = new Float32Array(GW * GH * 3); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { let c: number[];
  const hill = 52 + Math.sin(x / 13) * 7 + Math.sin(x / 5.3) * 2; const sun = Math.hypot(x - 96, y - 20) < 10; const house = x > 22 && x < 50 && y > 38 && y < 62, roof = y <= 38 && y > 24 && Math.abs(x - 36) < (y - 24) * 1.1 + 1;
  if (house) c = (x > 31 && x < 39 && y > 48) ? [0.25, 0.15, 0.1] : [0.85, 0.75, 0.55]; else if (roof) c = [0.7, 0.2, 0.18]; else if (sun) c = [1, 0.85, 0.35]; else if (y > hill) c = [0.2, 0.5 + 0.1 * Math.sin(x / 3), 0.22]; else c = [0.45, 0.65, 0.9 - y / 200];
  const n = (r() - 0.5) * 0.28; const i = (y * GW + x) * 3; img[i] = c[0] + n; img[i + 1] = c[1] + n; img[i + 2] = c[2] + n; } return img; }
function at(img: Float32Array, x: number, y: number, ch: number) { x = Math.max(0, Math.min(GW - 1, x)); y = Math.max(0, Math.min(GH - 1, y)); return img[(y * GW + x) * 3 + ch]; }
export function kuwahara(img: Float32Array, R: number): Float32Array { const out = new Float32Array(img.length); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { let best = Infinity, bm = [0, 0, 0];
  for (let q = 0; q < 4; q++) { const sx = (q % 2) * 2 - 1, sy = Math.floor(q / 2) * 2 - 1; const s = [0, 0, 0], s2 = [0, 0, 0]; let n = 0; for (let j = 0; j <= R; j++) for (let i = 0; i <= R; i++) { n++; for (let ch = 0; ch < 3; ch++) { const v = at(img, x + i * sx, y + j * sy, ch); s[ch] += v; s2[ch] += v * v; } }
    const m = s.map((v) => v / n); const vr = s2.reduce((a, v, ch) => a + v / n - m[ch] * m[ch], 0); if (vr < best) { best = vr; bm = m; } }
  const o = (y * GW + x) * 3; out[o] = bm[0]; out[o + 1] = bm[1]; out[o + 2] = bm[2]; } return out; }
function boxBlur(img: Float32Array, R: number) { const out = new Float32Array(img.length); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) for (let ch = 0; ch < 3; ch++) { let s = 0, n = 0; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { s += at(img, x + i, y + j, ch); n++; } out[(y * GW + x) * 3 + ch] = s / n; } return out; }
export default (el: HTMLElement, animated: boolean) => {
  const src = picture(); const cache = new Map<string, ImageData>(); let blur = false; const PER = 36, N = PER * 6;
  const off = document.createElement("canvas"); off.width = GW; off.height = GH; const octx = off.getContext("2d")!;
  const get = (R: number) => { const key = (blur ? "b" : "k") + R; let im = cache.get(key); if (!im) { const f = R === 0 ? src : blur ? boxBlur(src, Math.ceil(R / 2)) : kuwahara(src, R); im = octx.createImageData(GW, GH); for (let i = 0; i < GW * GH; i++) { for (let ch = 0; ch < 3; ch++) im.data[i * 4 + ch] = Math.max(0, Math.min(255, f[i * 3 + ch] * 255)); im.data[i * 4 + 3] = 255; } cache.set(key, im); } return im; };
  const d: Demo = { frames: N, fps: 24, aspect: 0.66, caption: "A noisy test picture run through a classic Kuwahara filter, the way Blender's compositor does it. For every pixel, four square windows reach toward the four corners, each including the pixel itself. The pixel takes the average colour of the window whose colours vary least. The radius steps from 0 (the original) to 5: flat areas turn into smooth patches with a painted look, while the edges of the roof, the house and the sun stay sharp. The button swaps in a plain box blur of similar size, which smears the same edges.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const R = Math.min(5, Math.floor(k / PER)); octx.putImageData(get(R), 0, 0);
      const s = Math.min(w / GW, (h - 24) / GH), dw = GW * s, dh = GH * s; ctx.imageSmoothingEnabled = false; ctx.drawImage(off, (w - dw) / 2, 22, dw, dh);
      text(ctx, (blur ? "box blur" : "Kuwahara") + "   radius " + R + (R === 0 ? " (original)" : ""), 8, 15, c.ink, 11); },
    extra(bar, refresh) { const b = btn(bar, "Compare: Kuwahara", () => { blur = !blur; b.textContent = "Compare: " + (blur ? "box blur" : "Kuwahara"); refresh(); }); } };
  return run(el, d, animated);
};
