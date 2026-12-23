import { define, backdrop, tag, vignette, pal, glowLine } from "../../../packages/visuals/src/kit.ts";
// Sidechain ducking run for real at 8 kHz on made-up signals: seeded bursts stand in for speech, a pulsed chord for music.
// The speech level above the threshold, in decibels, goes through an attack/release follower and lowers the music.
// Two releases are run on the same speech: 80 ms pumps between words, 600 ms rides over the pauses.
type S = { sp: Float32Array; dry: Float32Array; wet: Float32Array; slow: Float32Array; fast: Float32Array };
const FS = 8000, SECS = 8, COLS = 600, THR = -30, RATIO = 4, ATK = 0.02;
function duck(key: Float32Array, rel: number) { const a = Math.exp(-1 / (ATK * FS)), r = Math.exp(-1 / (rel * FS)); let e = 0; return key.map((x) => { const o = Math.max(0, 20 * Math.log10(Math.abs(x) + 1e-9) - THR); const c = o > e ? a : r; e = o + c * (e - o); return -e * (1 - 1 / RATIO); }); }
export default define<S>({ domain: "audio", seed: 11, params: { sampleRate: FS, seconds: SECS, thresholdDb: THR, ratio: RATIO, attackMs: 20, slowReleaseMs: 600, fastReleaseMs: 80 }, illustrative: true, animated: false,
  alt: "Three stacked strips sharing one time axis. The top strip shows two spoken phrases as clusters of short bursts with silence before, between and after. The middle strip shows a music waveform: a faint outline marks its original size, and the solid shape inside shrinks during each phrase and swells back afterwards. The bottom strip plots how far the music is turned down. A slow-release curve drops once per phrase and recovers gently, while a fast-release curve jumps up and down between words.",
  setup: (rand) => { const n = FS * SECS, sp = new Float32Array(n), dry = new Float32Array(n);
    for (const [from, to] of [[1.1, 3.1], [4.6, 6.2]]) { let t = from; while (t < to) { const d = 0.13 + rand() * 0.17, amp = 0.28 + rand() * 0.4, f = 105 + rand() * 45; const i0 = Math.floor(t * FS), m = Math.floor(d * FS);
      for (let i = 0; i < m && i0 + i < n; i++) { const env = Math.pow(Math.sin((Math.PI * i) / m), 0.6), p = (2 * Math.PI * f * i) / FS; sp[i0 + i] = amp * env * (0.55 * Math.sin(p) + 0.3 * Math.sin(2 * p) + 0.15 * (rand() * 2 - 1)); } t += d + 0.05 + rand() * 0.13; } }
    for (let i = 0; i < n; i++) { const t = i / FS, b = (t * 2) % 1; const env = 0.62 + 0.38 * Math.exp(-b * 5); dry[i] = env * (0.4 * Math.sin(2 * Math.PI * 110 * t) + 0.3 * Math.sin(2 * Math.PI * 164.8 * t) + 0.3 * Math.sin(2 * Math.PI * 277.2 * t)); }
    const slow = duck(sp, 0.6), fast = duck(sp, 0.08); return { sp, dry, slow, fast, wet: dry.map((x, i) => x * Math.pow(10, slow[i] / 20)) }; },
  draw(g, s) { backdrop(g, "audio", false); const p = pal("audio"), { ctx } = g; const x0 = 20, n = s.sp.length, per = Math.floor(n / COLS);
    const wave = (a: Float32Array, yc: number, h: number, col: string) => { ctx.fillStyle = col; ctx.beginPath(); const lo: number[] = []; for (let c = 0; c < COLS; c++) { let mn = 0, mx = 0; for (let i = c * per; i < (c + 1) * per; i++) { mn = Math.min(mn, a[i]); mx = Math.max(mx, a[i]); } lo.push(mn); const y = yc - mx * h - 0.5; c ? ctx.lineTo(x0 + c, y) : ctx.moveTo(x0, y); } for (let c = COLS - 1; c >= 0; c--) ctx.lineTo(x0 + c, yc - lo[c] * h + 0.5); ctx.closePath(); ctx.fill(); };
    ctx.fillStyle = "rgba(255,255,255,0.03)"; for (const [y, h] of [[36, 76], [120, 98], [226, 122]]) ctx.fillRect(x0, y, COLS, h);
    wave(s.sp, 78, 52, p.b); wave(s.dry, 173, 42, "rgba(255,255,255,0.17)"); wave(s.wet, 173, 42, p.a);
    const gy = (d: number) => 236 - d * 4.9; ctx.font = "600 9px ui-sans-serif, system-ui, sans-serif";
    for (const d of [0, -6, -12, -18]) { ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0 + 42, gy(d)); ctx.lineTo(x0 + COLS, gy(d)); ctx.stroke(); ctx.fillStyle = "#8b9bb0"; ctx.fillText(d + " dB", x0 + 4, gy(d) + 3); }
    const line = (a: Float32Array) => Array.from({ length: COLS - 42 }, (_, c) => [x0 + 42 + c, gy(a[(c + 42) * per])] as [number, number]);
    ctx.globalAlpha = 0.75; glowLine(ctx, line(s.fast), p.b, 1.1, 0); ctx.globalAlpha = 1; glowLine(ctx, line(s.slow), p.glow, 2.2, 6);
    vignette(g, 0.12); tag(g, "Sidechain ducking: speech turns the music down", 16, 18, { maxW: 420, color: p.glow });
    tag(g, "speech (the key)", 26, 48, { size: 9 }); tag(g, "music: outline before, solid after", 26, 131, { size: 9 });
    tag(g, "thick: 600 ms release   thin: 80 ms release, pumps between words", 614, 337, { size: 9, align: "right", maxW: 400 }); } });
