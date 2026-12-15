import { run, C, text, slider, btn, type Demo } from "./kit.ts";
// Biquad filters with the Audio EQ Cookbook formulas as miniaudio implements them (miniaudio.h; public domain or MIT-0):
// w = 2 pi f / fs, alpha = sin w / (2Q); low-pass b = ((1 - cos w) / 2, 1 - cos w, (1 - cos w) / 2), high-pass
// b = ((1 + cos w) / 2, -(1 + cos w), (1 + cos w) / 2), a = (1 + alpha, -2 cos w, 1 - alpha); peaking uses A = 10^(dB / 40).
// Coefficients are divided by a0, then each sample runs transposed direct form II with two state values. The input is a
// 220 Hz tone plus a 3.5 kHz tone plus seeded noise; the animation sweeps the cutoff from 100 Hz to 10 kHz and back.
export type Kind = "low-pass" | "high-pass" | "peak";
export function coeffs(kind: Kind, fs: number, f0: number, q: number, db = 9) { const w = (2 * Math.PI * f0) / fs, s = Math.sin(w), c = Math.cos(w), a = s / (2 * q), A = Math.pow(10, db / 40);
  const k = kind === "low-pass" ? [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + a, -2 * c, 1 - a] : kind === "high-pass" ? [(1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + a, -2 * c, 1 - a] : [1 + a * A, -2 * c, 1 - a * A, 1 + a / A, -2 * c, 1 - a / A];
  return { b0: k[0] / k[3], b1: k[1] / k[3], b2: k[2] / k[3], a1: k[4] / k[3], a2: k[5] / k[3] }; }
export function db(k: ReturnType<typeof coeffs>, fs: number, f: number) { const w = (2 * Math.PI * f) / fs; const nr = k.b0 + k.b1 * Math.cos(w) + k.b2 * Math.cos(2 * w), ni = -k.b1 * Math.sin(w) - k.b2 * Math.sin(2 * w), dr = 1 + k.a1 * Math.cos(w) + k.a2 * Math.cos(2 * w), di = -k.a1 * Math.sin(w) - k.a2 * Math.sin(2 * w); return 20 * Math.log10(Math.hypot(nr, ni) / Math.hypot(dr, di)); }
export function filter(k: ReturnType<typeof coeffs>, x: Float32Array) { let r1 = 0, r2 = 0; const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) { const v = x[i], o = k.b0 * v + r1; r1 = k.b1 * v - k.a1 * o + r2; r2 = k.b2 * v - k.a2 * o; y[i] = o; } return y; }
const FS = 48000, LEN = 2400, SHOW = 960;
export default (el: HTMLElement, animated: boolean) => {
  let kind: Kind = "low-pass", q = 0.7071; const N = 240; let seed = 3; const X = new Float32Array(LEN); for (let i = 0; i < LEN; i++) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; X[i] = 0.45 * Math.sin((2 * Math.PI * 220 * i) / FS) + 0.3 * Math.sin((2 * Math.PI * 3500 * i) / FS) + 0.12 * (seed / 0x7fffffff - 0.5); }
  const cutoff = (k: number) => { const u = 0.5 - 0.5 * Math.cos((k / N) * Math.PI * 2); return 100 * Math.pow(100, u); };
  const d: Demo = { frames: N, fps: 30, aspect: 0.8, caption: "A biquad filter built with the Audio EQ Cookbook formulas. The top graph is the filter's frequency response from 20 Hz to 20 kHz; the marker is the cutoff or centre frequency, which the animation sweeps from 100 Hz to 10 kHz and back. The bottom traces are 20 milliseconds of a 220 Hz tone plus a 3.5 kHz tone plus noise (grey) and the filtered result (blue). As a low-pass sweeps down, the fast wiggle of the 3.5 kHz tone and the noise disappear; a high-pass removes the slow tone instead; the peak setting boosts a band by 9 dB. Raise Q to see the resonant bump at the cutoff.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const f0 = cutoff(k); const K = coeffs(kind, FS, f0, q);
      const gh = h * 0.42, gx = (f: number) => 8 + ((Math.log10(f) - Math.log10(20)) / 3) * (w - 16), gy = (v: number) => 22 + ((12 - Math.max(-36, Math.min(24, v))) / 48) * (gh - 22) ;
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); for (const f of [100, 1000, 10000]) { ctx.moveTo(gx(f), 22); ctx.lineTo(gx(f), gh); } ctx.moveTo(8, gy(0)); ctx.lineTo(w - 8, gy(0)); ctx.stroke();
      text(ctx, "100", gx(100) + 2, gh - 2, c.mut, 10); text(ctx, "1k", gx(1000) + 2, gh - 2, c.mut, 10); text(ctx, "10k Hz", gx(10000) + 2, gh - 2, c.mut, 10); text(ctx, "0 dB", w - 8, gy(0) - 3, c.mut, 10, "right");
      ctx.strokeStyle = c.a1; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const f = 20 * Math.pow(1000, i / 120); const y = gy(db(K, FS, f)); if (i) ctx.lineTo(gx(f), y); else ctx.moveTo(gx(f), y); } ctx.stroke();
      ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(gx(f0), gy(db(K, FS, f0)), 4.5, 0, Math.PI * 2); ctx.fill();
      text(ctx, kind + "  " + Math.round(f0) + " Hz  Q " + q.toFixed(2) + "  gain there " + db(K, FS, f0).toFixed(1) + " dB", 8, 14, c.ink, 11);
      const Y = filter(K, X); const y0 = gh + 14, th = h - y0 - 8, mid = y0 + th / 2, sx = (i: number) => 8 + (i / (SHOW - 1)) * (w - 16), off = LEN - SHOW;
      const trace = (a: Float32Array, col: string, lw: number) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i < SHOW; i++) { const y = mid - Math.max(-1.2, Math.min(1.2, a[off + i])) * th * 0.4; if (i) ctx.lineTo(sx(i), y); else ctx.moveTo(sx(i), y); } ctx.stroke(); };
      trace(X, c.mut, 1); trace(Y, c.a1, 1.8); text(ctx, "input (grey) and output (blue), 20 ms", 8, y0 + 4, c.mut, 10); },
    extra(bar, refresh) { for (const kk of ["low-pass", "high-pass", "peak"] as Kind[]) btn(bar, kk, () => { kind = kk; refresh(); }); slider(bar, "Q", 0.5, 8, 0.05, q, (v) => { q = v; refresh(); }); } };
  return run(el, d, animated);
};
