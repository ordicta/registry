import { run, C, text, slider, rng, type Demo } from "./kit.ts";
// The One Euro filter as casiez/OneEuroFilter's TypeScript version does it (BSD-3-Clause): a low-pass filter whose
// alpha = 1 / (1 + tau / te) with tau = 1 / (2 pi cutoff); the speed (value - last output) x rate is smoothed with a fixed
// 1 Hz cutoff, and cutoff = mincutoff + beta x |speed|. A target holds still, darts, drifts slowly and darts again; the
// raw samples add seeded jitter. Each axis has its own filter. A fixed exponential smoother (1 Hz) is shown for contrast.
const N = 300, HZ = 30;
class LP { s = 0; init = false; f(v: number, a: number) { this.s = this.init ? a * v + (1 - a) * this.s : v; this.init = true; return this.s; } }
const alpha = (fc: number, rate: number) => 1 / (1 + rate / (2 * Math.PI * fc));
export class OneEuro { x = new LP(); dx = new LP(); constructor(public minc: number, public beta: number, public dc = 1) {}
  filter(v: number, rate: number) { const d = this.x.init ? (v - this.x.s) * rate : 0; const ed = this.dx.f(d, alpha(this.dc, rate)); const fc = this.minc + this.beta * Math.abs(ed); return { y: this.x.f(v, alpha(fc, rate)), fc }; } }
function target(k: number): [number, number] { const t = k / HZ; // seconds
  const keys: [number, number, number][] = [[0, 25, 50], [2, 25, 50], [2.4, 75, 30], [4.2, 75, 30], [7.2, 60, 70], [8, 60, 70], [8.3, 25, 50], [10, 25, 50]];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, x0, y0] = keys[i - 1], [t1, x1, y1] = keys[i]; const u = (t - t0) / (t1 - t0 || 1), e = u * u * (3 - 2 * u); return [x0 + (x1 - x0) * e, y0 + (y1 - y0) * e]; }
  return [25, 50]; }
export function simulate(minc: number, beta: number) { const r = rng(5); const fx = new OneEuro(minc, beta), fy = new OneEuro(minc, beta); const ex = new LP(), ey = new LP();
  const out: { raw: [number, number]; oe: [number, number]; ema: [number, number]; tgt: [number, number]; fc: number }[] = [];
  for (let k = 0; k < N; k++) { const tg = target(k); const raw: [number, number] = [tg[0] + (r() * 2 - 1) * 1.6, tg[1] + (r() * 2 - 1) * 1.6]; const a = fx.filter(raw[0], HZ), b = fy.filter(raw[1], HZ);
    out.push({ raw, tgt: tg, oe: [a.y, b.y], ema: [ex.f(raw[0], alpha(1, HZ)), ey.f(raw[1], alpha(1, HZ))], fc: Math.max(a.fc, b.fc) }); }
  return out; }
export default (el: HTMLElement, animated: boolean) => {
  let minc = 1, beta = 0.05, F = simulate(minc, beta);
  const d: Demo = { frames: N, fps: HZ, aspect: 0.72, caption: "One Euro filter on a jittery 2D input sampled 30 times a second. A target holds still, darts to the right, drifts slowly, then darts back. Grey dots are the raw noisy samples, purple is a fixed 1 Hz exponential smoother, blue is the One Euro output. The strip at the bottom shows the cutoff the One Euro filter used at each sample: low while the input is still, so the jitter is smoothed away, and high during fast moves, so the output keeps up. Lower min cutoff for calmer stillness; raise beta for less lag.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const ph = h * 0.74, sx = (v: number) => 8 + (v / 100) * (w - 16), sy = (v: number) => 22 + (v / 100) * (ph - 30);
      const from = Math.max(0, k - 45);
      for (let i = from; i <= k; i++) { const a = 0.15 + 0.6 * ((i - from) / 45); ctx.globalAlpha = a; ctx.fillStyle = c.mut; ctx.fillRect(sx(F[i].raw[0]) - 1.5, sy(F[i].raw[1]) - 1.5, 3, 3); }
      ctx.globalAlpha = 1; const trail = (key: "oe" | "ema", col: string, lw: number) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let i = from; i <= k; i++) { const p = F[i][key]; if (i === from) ctx.moveTo(sx(p[0]), sy(p[1])); else ctx.lineTo(sx(p[0]), sy(p[1])); } ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(sx(F[k][key][0]), sy(F[k][key][1]), 5, 0, Math.PI * 2); ctx.fill(); };
      trail("ema", c.a3, 2); trail("oe", c.a1, 2.5);
      ctx.strokeStyle = c.a2; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx(F[k].tgt[0]), sy(F[k].tgt[1]), 8, 0, Math.PI * 2); ctx.stroke();
      const e = (key: "oe" | "ema") => Math.hypot(F[k][key][0] - F[k].tgt[0], F[k][key][1] - F[k].tgt[1]).toFixed(1);
      text(ctx, "t " + (k / HZ).toFixed(1) + " s   error: One Euro " + e("oe") + ", fixed " + e("ema"), 8, 14, c.mut, 11);
      // cutoff strip
      const y0 = h - 6, sh = h - ph - 18; ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(8, y0); ctx.lineTo(w - 8, y0); ctx.stroke();
      ctx.strokeStyle = c.a2; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i <= k; i++) { const x = 8 + (i / (N - 1)) * (w - 16), y = y0 - Math.min(1, F[i].fc / 15) * sh; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke();
      text(ctx, "cutoff " + F[k].fc.toFixed(1) + " Hz", 8, ph + 8, c.a2, 11); },
    extra(bar, refresh) { slider(bar, "min cutoff", 0.1, 5, 0.1, minc, (v) => { minc = v; F = simulate(minc, beta); refresh(); }); slider(bar, "beta", 0, 0.3, 0.005, beta, (v) => { beta = v; F = simulate(minc, beta); refresh(); }); } };
  return run(el, d, animated);
};
