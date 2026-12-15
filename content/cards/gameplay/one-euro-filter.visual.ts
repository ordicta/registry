import { define, backdrop, tag, vignette, pal, rng } from "../../../packages/visuals/src/kit.ts";
// The One Euro filter run for real with the update of casiez/OneEuroFilter's TypeScript version (BSD-3-Clause): speed =
// (value - last output) x rate, smoothed at 1 Hz; cutoff = 1 Hz + 0.05 x |speed|; alpha = 1 / (1 + rate / (2 pi cutoff)).
// A 60 Hz signal holds at 0, ramps to 100 over 0.25 s and holds, with seeded noise of plus or minus 1.6. Drawn against a
// fixed 1 Hz exponential smoother; the strip below is the cutoff the One Euro filter chose per sample.
type S = { raw: number[]; oe: number[]; ema: number[]; fc: number[] };
const alpha = (fc: number, rate: number) => 1 / (1 + rate / (2 * Math.PI * fc));
export default define<S>({ domain: "gameplay", seed: 7, params: { rate: 60, mincutoff: 1, beta: 0.05, noise: 1.6, samples: 180 }, illustrative: true, animated: false,
  alt: "A graph of a noisy signal that sits still, rises steeply, then sits still again. Grey dots are the raw jittery samples. A purple line, a fixed smoother, is calm but bends lazily behind the rise and only catches up late. A bright line, the One Euro filter, is just as calm where the signal is still yet follows the rise almost at once. Below, an orange strip shows the cutoff frequency spiking during the rise and resting low elsewhere.",
  setup: (rand) => { void rand; const r = rng(7); const raw: number[] = [], oe: number[] = [], ema: number[] = [], fc: number[] = []; let x = 0, dx = 0, e = 0, init = false;
    for (let i = 0; i < 180; i++) { const t = i / 60, s = t < 1 ? 0 : t < 1.25 ? (100 * (t - 1)) / 0.25 : 100; const v = s + (r() * 2 - 1) * 1.6; raw.push(v);
      const d = init ? (v - x) * 60 : 0; dx = init ? alpha(1, 60) * d + (1 - alpha(1, 60)) * dx : d; const c = 1 + 0.05 * Math.abs(dx); x = init ? alpha(c, 60) * v + (1 - alpha(c, 60)) * x : v; e = init ? alpha(1, 60) * v + (1 - alpha(1, 60)) * e : v; init = true; oe.push(x); ema.push(e); fc.push(c); }
    return { raw, oe, ema, fc }; },
  draw(g, s) { backdrop(g, "gameplay", true); const p = pal("gameplay"); const { ctx } = g; const X = (i: number) => 40 + (i / 179) * 570, Y = (v: number) => 250 - v * 1.7;
    ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(40, Y(0)); ctx.lineTo(610, Y(0)); ctx.moveTo(40, Y(100)); ctx.lineTo(610, Y(100)); ctx.stroke();
    ctx.fillStyle = "rgba(200,210,225,0.55)"; s.raw.forEach((v, i) => ctx.fillRect(X(i) - 1.5, Y(v) - 1.5, 3, 3));
    const line = (a: number[], col: string, lw: number, glow: number) => { ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = glow; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); a.forEach((v, i) => (i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v)))); ctx.stroke(); ctx.restore(); };
    line(s.ema, "#b48cff", 2.5, 0); line(s.oe, p.glow, 3, 10);
    ctx.strokeStyle = "#ffb454"; ctx.lineWidth = 2; ctx.beginPath(); s.fc.forEach((c, i) => { const y = 340 - Math.min(1, c / 20) * 50; if (i) ctx.lineTo(X(i), y); else ctx.moveTo(X(i), y); }); ctx.stroke();
    vignette(g, 0.2); tag(g, "One Euro filter: cutoff = 1 Hz + beta x |speed|", 16, 18, { maxW: 470, color: p.glow }); tag(g, "fixed 1 Hz smoother", 300, 120, { color: "#c9b0ff", size: 10 }); tag(g, "One Euro output", 150, 60, { color: p.glow, size: 10 });
    tag(g, "cutoff per sample", 624, 300, { align: "right", size: 10, color: "#ffb454" }); } });
