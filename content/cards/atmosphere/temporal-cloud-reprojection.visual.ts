import { define, backdrop, tag, pal, glowLine, clamp, noise2, fbm, smooth } from "../../../packages/visuals/src/kit.ts";
// Temporal accumulation for noisy cloud rays, simulated for real in a toy scene. Two cloud layers (a thin near one at 380 m,
// a bright far one at 3000 m) are seen by a camera sliding sideways 4 m per frame (about 240 m per second at 60 frames a second). Each frame the "ray march" is a noisy,
// sub-pixel-jittered estimate of the true image. Three outputs are compared over 90 frames against the noise-free truth:
// the raw frame, history reprojected as if every cloud pixel sat 100 km away (what scene depth would say), and history reprojected from the
// distance the rays actually travelled before hitting cloud, with the same neighbourhood clamp and blend weight of 0.86.
const Wd = 128, Hd = 72, FOCAL = (Wd / 2) / Math.tan((35 * Math.PI) / 180), STEP = 4, FRAMES = 90, DNEAR = 380, DFAR = 3000, SIGMA = 0.2, ALPHA = 0.86;
const SUB: [number, number][] = [[1, -3], [-1, 3], [5, 1], [-3, -5], [-5, 5], [-7, -1], [3, 7], [7, -7]];
interface S { raw: Float32Array; far: Float32Array; hit: Float32Array; truth: Float32Array; err: { raw: number[]; far: number[]; hit: number[] } }
export default define<S>({ domain: "atmosphere", seed: 11, params: { frames: FRAMES, cameraStepM: STEP, nearLayerM: DNEAR, farLayerM: DFAR, noiseSigma: SIGMA, historyWeight: ALPHA }, illustrative: true, animated: false, seconds: 8, stillAt: 0.5,
  alt: "Four small grey-blue cloud images side by side and a line chart below. The first image is one raw noisy frame. The second is history blended with the camera sliding sideways when every cloud is assumed to be very far away: the noise is gone but the nearer patches are softened and blurred sideways. The third reprojects history from how far each ray travelled before hitting cloud: near and far clouds stay crisp and the noise is gone. The fourth is the noise-free truth. The chart tracks error over 90 frames: the raw error stays high, the far-assumption error settles above the hit-distance error, which settles lowest.",
  setup(rand) {
    const nA = fbm(noise2(5), 4, 2, 0.5), nB = fbm(noise2(9), 5, 2, 0.5), nLit = fbm(noise2(3), 3, 2, 0.5);
    const cover = (wx: number, wy: number) => smooth(0.02, 0.2, nA(wx / 140 + 3.1, wy / 140 + 1.3)); // near layer opacity
    const farTex = (wx: number, wy: number) => 0.35 + 0.5 * smooth(-0.35, 0.45, nB(wx / 900 + 7.7, wy / 900 + 2.2)) + 0.12 * nLit(wx / 300, wy / 300);
    const shade = (wx: number, wy: number) => 0.62 + 0.3 * nLit(wx / 60 + 1.9, wy / 60 - 4.4);
    // true image and layer depth at world point
    const sample = (px: number, py: number, camX: number) => { const dx = (px - Wd / 2) / FOCAL, dy = -(py - Hd / 2) / FOCAL; const aw = camX + dx * DNEAR, ay = dy * DNEAR; const a = cover(aw, ay); const bw = camX + dx * DFAR, by = dy * DFAR; const b = farTex(bw, by); const v = a * shade(aw, ay) + (1 - a) * b; return { v, depth: a > 0.5 ? DNEAR : DFAR, a }; };
    const N = Wd * Hd; const mk = () => new Float32Array(N);
    let farH = mk(), hitH = mk(), ready = false; let rawLast = mk(), truthLast = mk(); const err = { raw: [] as number[], far: [] as number[], hit: [] as number[] };
    const gauss = () => { let s = 0; for (let k = 0; k < 4; k++) s += rand(); return (s - 2) * 1.7; };
    for (let f = 0; f < FRAMES; f++) {
      const cam = f * STEP, prev = (f - 1) * STEP; const [jx, jy] = [SUB[f % 8][0] / 16, SUB[f % 8][1] / 16];
      const raw = mk(), depth = mk(), truth = mk();
      for (let y = 0; y < Hd; y++) for (let x = 0; x < Wd; x++) { const i = y * Wd + x; const s = sample(x + 0.5 + jx, y + 0.5 + jy, cam); raw[i] = s.v + SIGMA * gauss(); depth[i] = s.depth; truth[i] = sample(x + 0.5, y + 0.5, cam).v; }
      const resolve = (hist: Float32Array, useHit: boolean) => { const out = mk();
        for (let y = 0; y < Hd; y++) for (let x = 0; x < Wd; x++) { const i = y * Wd + x; let m1 = 0, m2 = 0, c = 0, sw = 0, sv = 0;
          for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) { const xx = clamp(x + ox, 0, Wd - 1), yy = clamp(y + oy, 0, Hd - 1), j = yy * Wd + xx; if (depth[j] !== depth[i]) continue; const w = Math.exp(-0.5 * (ox * ox + oy * oy) * 1.2); sw += w; sv += w * raw[j]; m1 += raw[j]; m2 += raw[j] * raw[j]; c++; }
          const cur = sv / sw; if (!ready || f === 0) { out[i] = cur; continue; }
          const mean = m1 / c, sd = Math.sqrt(Math.max(1e-6, m2 / c - mean * mean)); const h = useHit ? depth[i] : 100000;
          const wx = cam + ((x + 0.5 - Wd / 2) / FOCAL) * h; const px = (wx - prev) / h * FOCAL + Wd / 2 - 0.5; const py = y; // previous pixel of the same world point
          const x0 = Math.floor(px), fx = px - x0; if (x0 < 0 || x0 + 1 >= Wd) { out[i] = cur; continue; }
          const hv = hist[y * Wd + x0] * (1 - fx) + hist[y * Wd + x0 + 1] * fx; const g = 1.88; const clipped = clamp(hv, mean - g * sd, mean + g * sd);
          out[i] = cur * (1 - ALPHA) + clipped * ALPHA; }
        return out; };
      const farN = resolve(farH, false), hitN = resolve(hitH, true); ready = true; farH = farN; hitH = hitN; rawLast = raw; truthLast = truth;
      if (f >= 6) { const rm = (a: Float32Array) => { let s = 0; for (let i = 0; i < N; i++) s += (a[i] - truth[i]) ** 2; return Math.sqrt(s / N); }; err.raw.push(rm(raw)); err.far.push(rm(farN)); err.hit.push(rm(hitN)); }
    }
    return { raw: rawLast, far: farH, hit: hitH, truth: truthLast, err };
  },
  draw(g, S) {
    backdrop(g, "atmosphere", false); const { ctx } = g; const p = pal("atmosphere");
    const panel = (arr: Float32Array, x: number, y: number, w: number, h: number, label: string, color?: string) => {
      const c = new OffscreenCanvas(Wd, Hd); const cx = c.getContext("2d")!; const im = cx.createImageData(Wd, Hd);
      for (let i = 0; i < Wd * Hd; i++) { const v = clamp(arr[i]); im.data[i * 4] = 70 + v * 170; im.data[i * 4 + 1] = 90 + v * 160; im.data[i * 4 + 2] = 130 + v * 120; im.data[i * 4 + 3] = 255; }
      cx.putImageData(im, 0, 0); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, x, y, w, h); ctx.restore(); ctx.strokeStyle = "rgba(255,255,255,0.14)"; ctx.strokeRect(x + 0.5, y + 0.5, w, h); tag(g, label, x + 4, y + h + 13, { size: 9.5, maxW: w + 4, color });
    };
    const pw = 146, ph = 82, gap = 11, x0 = 14, y0 = 20;
    panel(S.raw, x0, y0, pw, ph, "one raw frame"); panel(S.far, x0 + (pw + gap), y0, pw, ph, "history, clouds assumed far", "#ff9b8f"); panel(S.hit, x0 + 2 * (pw + gap), y0, pw, ph, "history from ray hit distance", "#9cf0a8"); panel(S.truth, x0 + 3 * (pw + gap), y0, pw, ph, "noise-free truth");
    const CX = 44, CY = 160, CW = 560, CH = 150; ctx.fillStyle = "#ffffff0a"; ctx.fillRect(CX, CY, CW, CH);
    const mx = 0.22; const px = (i: number, n: number) => CX + (i / (n - 1)) * CW, py = (e: number) => CY + CH - (e / mx) * CH;
    const series: [number[], string][] = [[S.err.raw, "#c8d4e4"], [S.err.far, "#ff9b8f"], [S.err.hit, "#9cf0a8"]];
    for (const [a, col] of series) glowLine(ctx, a.map((e, i) => [px(i, a.length), py(e)] as [number, number]), col, 1.8, 4);
    const last = (a: number[]) => a[a.length - 1].toFixed(3);
    tag(g, "error against the truth, frames 6 to 90", CX, CY - 8, { size: 10, maxW: 280 });
    tag(g, "raw " + last(S.err.raw), CX + CW - 4, py(S.err.raw[S.err.raw.length - 1]) - 12, { size: 9.5, align: "right", color: "#c8d4e4", maxW: 120 });
    tag(g, "far assumption " + last(S.err.far), CX + CW - 4, py(S.err.far[S.err.far.length - 1]) - 14, { size: 9.5, align: "right", color: "#ff9b8f", maxW: 160 });
    tag(g, "hit distance " + last(S.err.hit), CX + CW - 4, py(S.err.hit[S.err.hit.length - 1]) + 16, { size: 9.5, align: "right", color: "#9cf0a8", maxW: 150 });
    tag(g, "0", CX - 8, CY + CH, { size: 9, align: "right" }); tag(g, "0.22", CX - 8, CY + 6, { size: 9, align: "right" });
  } });
