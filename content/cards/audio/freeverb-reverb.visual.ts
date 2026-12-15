import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Freeverb run for real with SoLoud's port of Jezar's public-domain model (src/filter/soloud_freeverbfilter.cpp, Zlib) at
// 44.1 kHz: 8 damped feedback combs (1116 to 1617 samples) in parallel, then 4 all-passes (556, 441, 341, 225). A single
// click goes in; the picture is the left output's envelope over 2 s (mirrored), for room 0.9 (outer, long tail) and room 0.3
// (inner, short tail), both with damping 0.5. Each column is the peak over its slice of samples.
type S = { long: Float32Array; short: Float32Array };
const FS = 44100, LEN = FS * 2, COLS = 290, COMBS = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], APS = [556, 441, 341, 225];
function ir(room: number, damp: number) { const fb = room * 0.28 + 0.7, d1 = damp * 0.4; const cb = COMBS.map((n) => ({ b: new Float32Array(n), i: 0, s: 0 })), ab = APS.map((n) => ({ b: new Float32Array(n), i: 0 })); const col = new Float32Array(COLS);
  for (let t = 0; t < LEN; t++) { const x = t === 0 ? 0.03 : 0; let y = 0; for (const c of cb) { const o = c.b[c.i]; c.s = o * (1 - d1) + c.s * d1; c.b[c.i] = x + c.s * fb; if (++c.i >= c.b.length) c.i = 0; y += o; }
    for (const a of ab) { const bo = a.b[a.i]; const o = -y + bo; a.b[a.i] = y + bo * 0.5; if (++a.i >= a.b.length) a.i = 0; y = o; } const k = Math.floor((t / LEN) * COLS); col[k] = Math.max(col[k], Math.abs(y * 3)); }
  return col; }
export default define<S>({ domain: "audio", seed: 1, params: { sampleRate: FS, seconds: 2, roomLong: 0.9, roomShort: 0.3, damping: 0.5 }, illustrative: true, animated: false,
  alt: "Two mirrored waveforms of a reverb tail after a single click, time running left to right over two seconds. Both start with a short silent gap, then a burst of separate spikes that quickly merges into a dense band. The outer, darker gold shape for a large room fades slowly and is still visible at the right edge; the inner, pink shape for a small room dies away within about the first third of the image.",
  setup: () => ({ long: ir(0.9, 0.5), short: ir(0.3, 0.5) }),
  draw(g, s) { backdrop(g, "audio", true); const p = pal("audio"); const { ctx } = g; const x0 = 30, wd = 590, cy = 196; let mx = 0; for (const v of s.long) mx = Math.max(mx, v);
    const shape = (a: Float32Array, col: string, alpha: number) => { ctx.fillStyle = col; ctx.globalAlpha = alpha; ctx.beginPath(); ctx.moveTo(x0, cy); a.forEach((v, i) => ctx.lineTo(x0 + (i / (COLS - 1)) * wd, cy - Math.pow(v / mx, 0.6) * 130)); for (let i = COLS - 1; i >= 0; i--) ctx.lineTo(x0 + (i / (COLS - 1)) * wd, cy + Math.pow(a[i] / mx, 0.6) * 130); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; };
    shape(s.long, p.b, 0.55); shape(s.short, p.glow, 0.95);
    ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x0 + wd, cy); ctx.stroke();
    vignette(g, 0.2); tag(g, "Freeverb impulse response: 8 damped combs + 4 all-passes", 16, 18, { maxW: 470, color: p.glow }); tag(g, "room 0.9", 600, 120, { align: "right", size: 10 }); tag(g, "room 0.3", 150, 70, { size: 10, color: p.glow }); tag(g, "0 to 2 s", 624, 344, { align: "right", size: 10 }); } });
