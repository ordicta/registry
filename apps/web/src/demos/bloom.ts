import { run, C, text, slider, type Demo } from "./kit.ts";
// Bloom on a 1D brightness profile: three HDR lights; a threshold keeps the bright part; five levels each blurred wider (sigma doubling) are weighted 1.0..0.2 with the radius mix, summed and added back. A light pulses over time.
export default (el: HTMLElement, animated: boolean) => {
  let thr = 1, strength = 0.6, radius = 0.4; const N = 256, F = [1, 0.8, 0.6, 0.4, 0.2];
  const blur = (a: number[], s: number) => { const r = Math.ceil(s * 3), out = new Array(N).fill(0); let ws = 0; const wt: number[] = []; for (let j = -r; j <= r; j++) { const q = Math.exp(-(j * j) / (2 * s * s)); wt.push(q); ws += q; } for (let i = 0; i < N; i++) { let v = 0; for (let j = -r; j <= r; j++) { const ii = Math.min(N - 1, Math.max(0, i + j)); v += a[ii] * wt[j + r]; } out[i] = v / ws; } return out; };
  const d: Demo = { frames: 300, fps: 30, aspect: 0.62, caption: "Bright parts are blurred at five widths and added back as a glow", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const pulse = 4 + 12 * (0.5 - 0.5 * Math.cos((k / 300) * Math.PI * 2));
    const L = Array.from({ length: N }, (_, i) => 0.25 + 0.15 * Math.sin(i / 20) + (Math.abs(i - 50) < 3 ? pulse : 0) + (Math.abs(i - 140) < 2 ? 6 : 0) + (Math.abs(i - 210) < 6 ? 1.6 : 0));
    const bright = L.map((v) => Math.max(0, v - thr)); let lvl = bright, sum = new Array(N).fill(0);
    for (let m = 0; m < 5; m++) { lvl = blur(lvl, 2 * 2 ** m); const f = F[m] + (1.2 - 2 * F[m]) * radius; for (let i = 0; i < N; i++) sum[i] += f * lvl[i]; }
    const out = L.map((v, i) => v + 3 * strength * sum[i] / 5); const tm = (x: number) => x / (1 + x); const H = h - 40;
    for (let i = 0; i < N; i++) { const g = Math.round(255 * tm(out[i])); ctx.fillStyle = "rgb(" + g + "," + Math.round(g * 0.9) + "," + Math.round(g * 0.7) + ")"; ctx.fillRect((i / N) * w, 0, w / N + 1, H * 0.35); }
    const y = (v: number) => H - tm(v) * H * 0.6; ctx.lineWidth = 1.5; for (const [arr, col] of [[L, c.line], [out, c.a2]] as [number[], string][]) { ctx.strokeStyle = col; ctx.beginPath(); arr.forEach((v, i) => ctx.lineTo((i / N) * w, y(v))); ctx.stroke(); }
    ctx.strokeStyle = c.a1; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(0, y(thr)); ctx.lineTo(w, y(thr)); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 1;
    text(ctx, "grey: scene, orange: with bloom, blue dashes: threshold " + thr.toFixed(1), 10, h - 12, c.mut, 12); },
    extra(bar, refresh) { slider(bar, "threshold", 0.2, 4, 0.1, thr, (v) => { thr = v; refresh(); }); slider(bar, "strength", 0, 1.5, 0.05, strength, (v) => { strength = v; refresh(); }); slider(bar, "radius", 0, 1, 0.05, radius, (v) => { radius = v; refresh(); }); } };
  return run(el, d, animated);
};
