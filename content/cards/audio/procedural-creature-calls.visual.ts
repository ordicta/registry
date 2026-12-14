import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng, ease, smooth, camera, project, camRay, hitSphere, v3 } from "../../../packages/visuals/src/kit.ts";
import type { V3 } from "../../../packages/visuals/src/kit.ts";
// Procedural creature calls, synthesised for real at 16 kHz: a tone renderer integrates phase from a frequency function so
// sweeps stay continuous and adds harmonics under an envelope. A hooter makes a falling double hoot near 560 Hz with faint
// overtones, a chirper makes exponentially rising chirps near 1.8 kHz, and a cricket bed pulses at 4.2 kHz. The buffer is
// analysed with a short-time DFT and drawn as a spectrogram above its waveform, with a playhead.
const SR = 16000, DUR = 2.4, WIN = 256, HOP = 128, BINS = 56, FMAX = 7000;
function addTone(out: Float32Array, start: number, dur: number, freq: (u: number) => number, env: (u: number) => number, harm: [number, number][], amp: number) { const s0 = Math.floor(start * SR), n = Math.floor(dur * SR); let ph = 0; for (let i = 0; i < n && s0 + i < out.length; i++) { const u = i / n; ph += (2 * Math.PI * freq(u)) / SR; let v = 0; for (const [k, a] of harm) v += a * Math.sin(ph * k); out[s0 + i] += v * env(u) * amp; } }
function render(rand: () => number) { const o = new Float32Array(Math.floor(SR * DUR)); const env = (u: number) => Math.pow(Math.sin(Math.PI * u), 0.7);
  for (let p = 0; p < 2.4; p += 1 / 28) if (Math.floor(p * 3) % 2 === 0) addTone(o, p, 0.012, () => 4200, (u) => Math.sin(Math.PI * u), [[1, 1]], 0.12);
  const f0 = 520 + rand() * 80, nd = 0.26 + rand() * 0.05; for (let k = 0; k < 2; k++) addTone(o, 0.2 + k * (nd + 0.12), nd, (u) => f0 * (1 - 0.13 * u), env, [[1, 1], [2, 0.18], [3, 0.07]], 0.5);
  const c0 = 1700 + rand() * 300, nc = 2 + Math.floor(rand() * 2); for (let k = 0; k < nc; k++) addTone(o, 1.25 + k * 0.16, 0.07, (u) => c0 * Math.pow(1.6, u), (u) => Math.sin(Math.PI * u), [[1, 1], [2, 0.12]], 0.45);
  return o; }
function spec(o: Float32Array) { const frames = Math.floor((o.length - WIN) / HOP); const S = new Float32Array(frames * BINS); for (let f = 0; f < frames; f++) for (let b = 0; b < BINS; b++) { const fr = ((b + 0.5) / BINS) * FMAX; let re = 0, im = 0; for (let i = 0; i < WIN; i++) { const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / WIN); const v = o[f * HOP + i] * w; const a = (2 * Math.PI * fr * i) / SR; re += v * Math.cos(a); im -= v * Math.sin(a); } S[f * BINS + b] = Math.hypot(re, im); } return { S, frames }; }
export default define<{ o: Float32Array; S: Float32Array; frames: number; mx: number }>({ domain: "audio", seed: 9, params: { sampleRate: SR, seconds: DUR, species: 2, bed: "cricket" }, illustrative: false, animated: true, seconds: 8, stillAt: 0.7,
  alt: "A spectrogram over a waveform for a 2.4 second synthesised clip. Two short falling bars near the bottom with fainter copies above them are the hoots and their overtones; a few short upward-sloping strokes higher up are the chirps; a dotted line near the top is the pulsing cricket bed. A playhead line moves across both charts.",
  setup(rand) { const o = render(rand); const { S, frames } = spec(o); let mx = 0; for (const v of S) mx = Math.max(mx, v); return { o, S, frames, mx }; },
  draw(g, St) { backdrop(g, "audio", false); const { ctx } = g; const p = pal("audio");
    pixels(g, 40, 44, 560, 200, (u, v, out) => { const f = Math.min(St.frames - 1, Math.floor(u * St.frames)), b = Math.min(BINS - 1, Math.floor((1 - v) * BINS)); const l = clamp(1 + Math.log10(St.S[f * BINS + b] / St.mx + 1e-9) / 3); out[0] = l * l * 1.1; out[1] = l * 0.8; out[2] = 0.15 + l * 0.6; }, 0.6);
    ctx.strokeStyle = p.a; ctx.lineWidth = 1; ctx.beginPath(); const N = St.o.length; for (let x = 0; x < 560; x++) { let mn = 0, mx = 0; for (let i = Math.floor((x * N) / 560); i < Math.floor(((x + 1) * N) / 560); i++) { mn = Math.min(mn, St.o[i]); mx = Math.max(mx, St.o[i]); } ctx.moveTo(40 + x, 300 - mx * 45); ctx.lineTo(40 + x, 300 - mn * 45); } ctx.stroke();
    const ph = 40 + g.t * 560; ctx.fillStyle = "#ffffff"; ctx.fillRect(ph, 44, 1.5, 300);
    tag(g, "hoots: falling, with overtones", 60, 232, { size: 9, maxW: 200 }); tag(g, "chirps: exponential rise", 330, 150, { size: 9, maxW: 170 }); tag(g, "cricket bed 4.2 kHz", 480, 62, { size: 9, maxW: 150 });
    tag(g, "synthesised from seeded recipes, 0-7 kHz", 18, 22, { maxW: 320 }); } });
