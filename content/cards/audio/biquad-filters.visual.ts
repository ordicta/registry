import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Biquad filters from the Audio EQ Cookbook as miniaudio computes them (miniaudio.h; public domain or MIT-0), run for real
// at 48 kHz: a spectrogram-style picture of seeded white noise passed through a low-pass whose cutoff sweeps from 100 Hz to
// 12 kHz and back (Q 4, so the resonance shows as a bright ridge). Each column is 512 output samples; band energies come
// from Goertzel filters on a log frequency axis. The swept cutoff is traced on top.
type S = { cols: Float32Array[]; fc: number[] };
const FS = 48000, COLS = 160, HOP = 512, BANDS = 90;
export default define<S>({ domain: "audio", seed: 2, params: { sampleRate: FS, q: 4, columns: COLS, hop: HOP, bands: BANDS }, illustrative: true, animated: false,
  alt: "A spectrogram of noise passed through a sweeping low-pass filter, time running left to right and frequency upwards on a log scale. The coloured area rises like a hill from low frequencies to the top of the image and falls back again as the cutoff sweeps up and down. A thin bright ridge runs along the top edge of the hill where the filter's resonance boosts the frequencies right at the cutoff, and the dark region above the ridge shows everything the filter removed.",
  setup: (rand) => { const cols: Float32Array[] = [], fc: number[] = []; let r1 = 0, r2 = 0; const freqs = Array.from({ length: BANDS }, (_, i) => 60 * Math.pow(16000 / 60, i / (BANDS - 1)));
    for (let c = 0; c < COLS; c++) { const u = 0.5 - 0.5 * Math.cos((c / COLS) * Math.PI * 2); const f0 = 100 * Math.pow(120, u); fc.push(f0);
      const w = (2 * Math.PI * f0) / FS, s = Math.sin(w), co = Math.cos(w), a = s / 8, a0 = 1 + a; const b0 = (1 - co) / 2 / a0, b1 = (1 - co) / a0, b2 = b0, a1 = (-2 * co) / a0, a2 = (1 - a) / a0;
      const y = new Float32Array(HOP); for (let i = 0; i < HOP; i++) { const x = rand() * 2 - 1; const o = b0 * x + r1; r1 = b1 * x - a1 * o + r2; r2 = b2 * x - a2 * o; y[i] = o; }
      const e = new Float32Array(BANDS); freqs.forEach((f, b) => { const k = 2 * Math.cos((2 * Math.PI * f) / FS); let s1 = 0, s2 = 0; for (let i = 0; i < HOP; i++) { const s0 = y[i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (HOP - 1))) + k * s1 - s2; s2 = s1; s1 = s0; } e[b] = 10 * Math.log10(1e-12 + s1 * s1 + s2 * s2 - k * s1 * s2); }); cols.push(e); }
    return { cols, fc }; },
  draw(g, s) { backdrop(g, "audio", false); const p = pal("audio"); const { ctx } = g; const x0 = 40, y0 = 40, wd = 580, ht = 290, cw = wd / COLS, bh = ht / BANDS;
    let mx = -1e9; for (const c of s.cols) for (const v of c) mx = Math.max(mx, v);
    s.cols.forEach((c, i) => c.forEach((v, b) => { const t = Math.max(0, Math.min(1, (v - (mx - 60)) / 60)); ctx.fillStyle = "rgba(" + Math.round(30 + 225 * t * t) + "," + Math.round(40 + 170 * t) + "," + Math.round(90 + 140 * Math.sqrt(t)) + "," + (0.15 + 0.85 * t) + ")"; ctx.fillRect(x0 + i * cw, y0 + ht - (b + 1) * bh, cw + 0.5, bh + 0.5); }));
    const fy = (f: number) => y0 + ht - (Math.log(f / 60) / Math.log(16000 / 60)) * ht; ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); s.fc.forEach((f, i) => (i ? ctx.lineTo(x0 + (i + 0.5) * cw, fy(f)) : ctx.moveTo(x0 + 0.5 * cw, fy(f)))); ctx.stroke(); ctx.setLineDash([]);
    for (const f of [100, 1000, 10000]) tag(g, f >= 1000 ? f / 1000 + " kHz" : f + " Hz", 6, fy(f), { size: 8 });
    vignette(g, 0.15); tag(g, "Biquad low-pass (Audio EQ Cookbook), cutoff swept 100 Hz to 12 kHz, Q 4", 16, 18, { maxW: 610, color: p.glow }); tag(g, "dashed: cutoff", 624, 344, { align: "right", size: 10 }); } });
