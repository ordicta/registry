import { define, backdrop, tag, vignette, pal, glowLine, dot } from "../../../packages/visuals/src/kit.ts";
// Easing functions as tween.js ships them (src/Easing.ts, Robert Penner's equations), ported to TypeScript: the Out form
// of ten families plotted from t = 0 to 1, each with dots at equal time steps along the curve so the spacing shows the
// speed (dots bunch up where the motion is slow). Back and elastic overshoot past 1, bounce touches 1 four times.
type Fn = (t: number) => number;
const bounce: Fn = (t) => t < 1 / 2.75 ? 7.5625 * t * t : t < 2 / 2.75 ? 7.5625 * (t -= 1.5 / 2.75) * t + 0.75 : t < 2.5 / 2.75 ? 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375 : 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
export const OUT: [string, Fn][] = [["Linear", (t) => t], ["Quadratic", (t) => t * (2 - t)], ["Cubic", (t) => --t * t * t + 1], ["Quintic", (t) => --t * t * t * t * t + 1], ["Sinusoidal", (t) => Math.sin((t * Math.PI) / 2)],
  ["Exponential", (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t))], ["Circular", (t) => Math.sqrt(1 - --t * t)], ["Back", (t) => { const s = 1.70158; return t === 0 ? 0 : --t * t * ((s + 1) * t + s) + 1; }],
  ["Elastic", (t) => (t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t - 0.1) * 5 * Math.PI) + 1)], ["Bounce", bounce]];
export default define<{ curves: { name: string; pts: [number, number][] }[] }>({ domain: "animation", seed: 1, params: { families: 10, form: "Out", dots: 13 }, illustrative: false, animated: false,
  alt: "A grid of ten small graphs, two rows of five, each plotting an easing curve from 0 to 1 in its Out form: linear, quadratic, cubic, quintic, sinusoidal, exponential, circular, back, elastic and bounce. Each curve is a glowing line with dots at equal time steps along it. The dots are evenly spaced on the linear curve, bunch up towards the end on the steep polynomial and exponential curves, and on back and elastic the line rises above the dashed line at 1 before settling, while bounce hits the top line four times in shrinking hops.",
  setup: () => ({ curves: OUT.map(([name, f]) => ({ name, pts: Array.from({ length: 121 }, (_, i) => [i / 120, f(i / 120)] as [number, number]) })) }),
  draw(g, s) { backdrop(g, "animation"); const p = pal("animation"); const { ctx } = g; const f = Object.fromEntries(OUT);
    s.curves.forEach((c, i) => { const gx = 28 + (i % 5) * 120, gy = 58 + Math.floor(i / 5) * 146, w = 100, h = 92; const X = (t: number) => gx + t * w, Y = (v: number) => gy + h - v * h * 0.78 - h * 0.08;
      ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, w, h); ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(gx, Y(1)); ctx.lineTo(gx + w, Y(1)); ctx.stroke(); ctx.setLineDash([]);
      glowLine(ctx, c.pts.map(([t, v]) => [X(t), Y(v)] as [number, number]), i % 2 ? p.a : p.b, 2, 6);
      for (let k = 0; k <= 12; k++) { const t = k / 12; dot(ctx, X(t), Y(f[c.name](t)), 2.2, "#ffb454"); }
      tag(g, c.name + ".Out", gx + w / 2, gy + h + 14, { size: 10, align: "center", maxW: 118 }); });
    vignette(g, 0.2); tag(g, "Easing functions: progress in, eased amount out; dots at equal time steps", 16, 16, { maxW: 600, color: p.glow }); } });
