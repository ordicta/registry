import { run, C, text, slider, type Demo } from "./kit.ts";
// Output dithering with Filament's triangle noise (inline_dithering.fs, Apache-2.0): noise in [-1, 1) from a hash of the
// pixel's normalised position plus 0.07 x a per-frame value, added as noise / levels before rounding. The demo rounds a
// slowly drifting dusk gradient to a small number of bits so the bands are easy to see (8 bits behaves the same way with
// smaller steps). Rows: plain rounding, uniform noise of half a level either way, triangular noise of one level either way.
// The plot shows, for each column, the true value and the average of each row after rounding.
const fract = (x: number) => x - Math.floor(x);
export function triangleNoise(x: number, y: number) { let nx = fract(x * 5.3987), ny = fract(y * 5.4421); const dd = ny * (nx + 21.5351) + nx * (ny + 14.3137); nx += dd; ny += dd; const xy = nx * ny; return fract(xy * 95.4307) + fract(xy * 75.04961) - 1; }
export default (el: HTMLElement, animated: boolean) => {
  const F = 600, RW = 200, SH = 22; let bits = 4;
  const off = document.createElement("canvas"); off.width = RW; off.height = SH * 3; const octx = off.getContext("2d")!; const img = octx.createImageData(RW, SH * 3);
  const d: Demo = { frames: F, fps: 30, aspect: 0.8, caption: "Dithering a dusk sky gradient before rounding it to a few bits. The top row rounds directly and shows hard bands. The middle row adds uniform noise first, the bottom row adds triangular noise as Filament does by default; both turn the bands into grain, and the noise changes every frame. The plot underneath shows that the dithered rows' column averages follow the true gradient, while plain rounding follows a staircase", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const levels = 2 ** bits - 1, t01 = fract(k * 0.618034), drift = 0.04 * Math.sin((k / F) * Math.PI * 2);
      const truth = (x: number) => Math.min(1, Math.max(0, 0.18 + 0.32 * (x / (RW - 1)) + drift)); const D = img.data; const avg = [new Float32Array(RW), new Float32Array(RW), new Float32Array(RW)];
      for (let row = 0; row < 3; row++) for (let y = 0; y < SH; y++) for (let x = 0; x < RW; x++) { const v = truth(x), py = row * SH + y; let n = 0;
        if (row === 1) n = fract(Math.sin((x * 12.9898 + py * 78.233 + k * 3.17)) * 43758.5453) - 0.5; else if (row === 2) n = triangleNoise((x + 0.5) / RW + 0.07 * t01, (py + 0.5) / (SH * 3) + 0.07 * t01);
        const q = Math.round(Math.min(1, Math.max(0, v + n / levels)) * levels) / levels; avg[row][x] += q / SH; const o = (py * RW + x) * 4; D[o] = Math.min(255, q * 255 * 1.25); D[o + 1] = Math.min(255, q * 255 * 0.85); D[o + 2] = Math.min(255, q * 255 * 0.7 + 60); D[o + 3] = 255; }
      octx.putImageData(img, 0, 0); const sw = w - 16, sh = Math.min(h * 0.5, sw * ((SH * 3) / RW)); ctx.imageSmoothingEnabled = false; ctx.drawImage(off, 8, 22, sw, sh);
      const names = ["plain rounding", "uniform noise, half a level", "triangular noise, one level (Filament)"]; names.forEach((s, i) => text(ctx, s, 12, 22 + (i + 0.5) * (sh / 3) + 4, "#ffffff", 10));
      const gy = 22 + sh + 16, gh = h - gy - 22; ctx.strokeStyle = c.line; ctx.strokeRect(8.5, gy + 0.5, sw, gh); const lo = 0.1, hi = 0.6, Y = (v: number) => gy + gh - ((v - lo) / (hi - lo)) * gh, X = (x: number) => 8 + (x / (RW - 1)) * sw;
      const plot = (f: (x: number) => number, col: string, lw: number) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let x = 0; x < RW; x++) { const yy = Y(f(x)); x ? ctx.lineTo(X(x), yy) : ctx.moveTo(X(x), yy); } ctx.stroke(); };
      plot((x) => avg[0][x], c.mut, 1.5); plot((x) => avg[1][x], c.a1, 1); plot((x) => avg[2][x], c.a2, 1.5); plot(truth, c.ink, 1);
      text(ctx, bits + " bits: white true, grey plain, blue uniform, orange triangular", 8, gy - 4, c.mut, 10);
      text(ctx, "column averages after rounding", 8, h - 6, c.mut, 10);
    }, extra(bar, refresh) { slider(bar, "bits", 3, 8, 1, bits, (v) => { bits = v; refresh(); }); } };
  return run(el, d, animated);
};
