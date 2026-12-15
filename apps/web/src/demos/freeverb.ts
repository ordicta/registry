import { run, C, text, slider, type Demo } from "./kit.ts";
// Freeverb as SoLoud's port of Jezar's public-domain code does it (src/filter/soloud_freeverbfilter.cpp, Zlib): the input
// (left + right) x 0.015 feeds 8 parallel combs (delays 1116 to 1617 samples at 44.1 kHz, feedback = room x 0.28 + 0.7, a
// one-pole low-pass with weight damp x 0.4 in the loop), then 4 series all-passes (556, 441, 341, 225; feedback 0.5), then
// wet x 3. Here a single click goes in and the left output is recorded for 1.5 s; the playhead reveals it over time, and the
// lower graph is the remaining energy in dB (backward integration), from which a reverb time is estimated.
const FS = 44100, LEN = Math.round(FS * 1.5), BINS = 300, COMBS = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], APS = [556, 441, 341, 225];
export function impulse(room: number, damp: number) { const fb = room * 0.28 + 0.7, d1 = damp * 0.4, d2 = 1 - d1;
  const cb = COMBS.map((n) => ({ b: new Float32Array(n), i: 0, s: 0 })), ab = APS.map((n) => ({ b: new Float32Array(n), i: 0 })); const out = new Float32Array(LEN);
  for (let t = 0; t < LEN; t++) { const x = t === 0 ? 2 * 0.015 : 0; let y = 0;
    for (const c of cb) { const o = c.b[c.i]; c.s = o * d2 + c.s * d1; c.b[c.i] = x + c.s * fb; if (++c.i >= c.b.length) c.i = 0; y += o; }
    for (const a of ab) { const bo = a.b[a.i]; const o = -y + bo; a.b[a.i] = y + bo * 0.5; if (++a.i >= a.b.length) a.i = 0; y = o; }
    out[t] = y * 3; }
  return out; }
function analyse(h: Float32Array) { const peak = new Float32Array(BINS), per = LEN / BINS; for (let i = 0; i < LEN; i++) { const b = Math.min(BINS - 1, Math.floor(i / per)); peak[b] = Math.max(peak[b], Math.abs(h[i])); }
  const E = new Float64Array(LEN); let acc = 0; for (let i = LEN - 1; i >= 0; i--) { acc += h[i] * h[i]; E[i] = acc; } const db = new Float32Array(BINS); for (let b = 0; b < BINS; b++) db[b] = 10 * Math.log10(E[Math.floor(b * per)] / E[0] + 1e-12);
  const at = (lvl: number) => { for (let i = 0; i < LEN; i++) if (10 * Math.log10(E[i] / E[0] + 1e-12) <= lvl) return i / FS; return NaN; };
  return { peak, db, rt: (at(-35) - at(-5)) * 2 }; }
export default (el: HTMLElement, animated: boolean) => {
  let room = 0.5, damp = 0.5, A = analyse(impulse(room, damp)); const N = 150;
  const d: Demo = { frames: N, fps: 30, aspect: 0.72, caption: "Freeverb hearing a single click. Eight feedback comb filters with a low-pass in each loop, followed by four all-pass filters, turn the click into a reverb tail. The top graph is the output over 1.5 seconds, revealed as the playhead moves: a gap until the first comb echo at 25 milliseconds, then echoes that thicken and fade. The lower graph is the energy still to come, in decibels; the reverb time estimate is how long it takes to fall by 60 dB. Raise room size for a longer tail; raise damping to make high frequencies die sooner.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const tNow = ((k + 1) / N) * 1.5, shown = Math.floor((tNow / 1.5) * BINS);
      const top = 22, th = h * 0.5, x = (b: number) => 8 + (b / (BINS - 1)) * (w - 16); let mx = 0; for (let b = 0; b < BINS; b++) mx = Math.max(mx, A.peak[b]);
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(8, top + th / 2); ctx.lineTo(w - 8, top + th / 2); ctx.stroke();
      ctx.strokeStyle = c.a1; ctx.lineWidth = Math.max(1, (w - 16) / BINS); ctx.beginPath(); for (let b = 0; b < shown; b++) { const a = (A.peak[b] / (mx || 1)) * (th / 2 - 2); ctx.moveTo(x(b), top + th / 2 - a); ctx.lineTo(x(b), top + th / 2 + a); } ctx.stroke();
      ctx.strokeStyle = c.a2; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x(shown), top); ctx.lineTo(x(shown), top + th); ctx.stroke();
      text(ctx, "room " + room.toFixed(2) + " (feedback " + (room * 0.28 + 0.7).toFixed(3) + "), damping " + damp.toFixed(2) + ", t " + tNow.toFixed(2) + " s", 8, 14, c.ink, 11);
      const y0 = top + th + 18, bh = h - y0 - 20, y = (v: number) => y0 + (Math.min(0, Math.max(-60, v)) / -60) * bh;
      ctx.strokeStyle = c.line; ctx.beginPath(); for (const v of [0, -30, -60]) { ctx.moveTo(8, y(v)); ctx.lineTo(w - 8, y(v)); } ctx.stroke();
      text(ctx, "0 dB", w - 8, y(0) - 3, c.mut, 10, "right"); text(ctx, "-60 dB", w - 8, y(-60) - 3, c.mut, 10, "right");
      ctx.strokeStyle = c.a3; ctx.lineWidth = 2; ctx.beginPath(); for (let b = 0; b < shown; b++) { if (b) ctx.lineTo(x(b), y(A.db[b])); else ctx.moveTo(x(b), y(A.db[b])); } ctx.stroke();
      text(ctx, "energy still to come; reverb time about " + (isFinite(A.rt) ? A.rt.toFixed(2) + " s" : "n/a"), 8, h - 6, c.mut, 11); },
    extra(bar, refresh) { slider(bar, "room size", 0, 1, 0.05, room, (v) => { room = v; A = analyse(impulse(room, damp)); refresh(); }); slider(bar, "damping", 0, 1, 0.05, damp, (v) => { damp = v; A = analyse(impulse(room, damp)); refresh(); }); } };
  return run(el, d, animated);
};
