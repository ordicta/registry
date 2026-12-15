import { run, C, text, slider, btn, type Demo } from "./kit.ts";
// Easing functions in the form tween.js ships them (src/Easing.ts, MIT; Robert Penner's equations): each family maps
// progress t in 0..1 to an amount with 0 -> 0 and 1 -> 1, in In, Out and InOut forms. The graph shows the chosen curve
// with the current progress; below, a linear dot and an eased dot cover the same distance in the same time.
type Fn = (t: number) => number;
const back = 1.70158;
const bounceOut: Fn = (t) => t < 1 / 2.75 ? 7.5625 * t * t : t < 2 / 2.75 ? 7.5625 * (t -= 1.5 / 2.75) * t + 0.75 : t < 2.5 / 2.75 ? 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375 : 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
export const FAM: [string, Fn, Fn, Fn][] = [
  ["Quadratic", (t) => t * t, (t) => t * (2 - t), (t) => ((t *= 2) < 1 ? 0.5 * t * t : -0.5 * (--t * (t - 2) - 1))],
  ["Cubic", (t) => t * t * t, (t) => --t * t * t + 1, (t) => ((t *= 2) < 1 ? 0.5 * t * t * t : 0.5 * ((t -= 2) * t * t + 2))],
  ["Quintic", (t) => t ** 5, (t) => --t * t * t * t * t + 1, (t) => ((t *= 2) < 1 ? 0.5 * t ** 5 : 0.5 * ((t -= 2) * t * t * t * t + 2))],
  ["Sinusoidal", (t) => 1 - Math.sin(((1 - t) * Math.PI) / 2), (t) => Math.sin((t * Math.PI) / 2), (t) => 0.5 * (1 - Math.sin(Math.PI * (0.5 - t)))],
  ["Exponential", (t) => (t === 0 ? 0 : Math.pow(1024, t - 1)), (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)), (t) => (t === 0 ? 0 : t === 1 ? 1 : (t *= 2) < 1 ? 0.5 * Math.pow(1024, t - 1) : 0.5 * (-Math.pow(2, -10 * (t - 1)) + 2))],
  ["Circular", (t) => 1 - Math.sqrt(1 - t * t), (t) => Math.sqrt(1 - --t * t), (t) => ((t *= 2) < 1 ? -0.5 * (Math.sqrt(1 - t * t) - 1) : 0.5 * (Math.sqrt(1 - (t -= 2) * t) + 1))],
  ["Back", (t) => (t === 1 ? 1 : t * t * ((back + 1) * t - back)), (t) => (t === 0 ? 0 : --t * t * ((back + 1) * t + back) + 1), (t) => { const s = back * 1.525; return (t *= 2) < 1 ? 0.5 * (t * t * ((s + 1) * t - s)) : 0.5 * ((t -= 2) * t * ((s + 1) * t + s) + 2); }],
  ["Elastic", (t) => (t === 0 ? 0 : t === 1 ? 1 : -Math.pow(2, 10 * (t - 1)) * Math.sin((t - 1.1) * 5 * Math.PI)), (t) => (t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t - 0.1) * 5 * Math.PI) + 1), (t) => (t === 0 ? 0 : t === 1 ? 1 : (t *= 2) < 1 ? -0.5 * Math.pow(2, 10 * (t - 1)) * Math.sin((t - 1.1) * 5 * Math.PI) : 0.5 * Math.pow(2, -10 * (t - 1)) * Math.sin((t - 1.1) * 5 * Math.PI) + 1)],
  ["Bounce", (t) => 1 - bounceOut(1 - t), bounceOut, (t) => (t < 0.5 ? (1 - bounceOut(1 - t * 2)) * 0.5 : bounceOut(t * 2 - 1) * 0.5 + 0.5)],
];
const MODES = ["In", "Out", "InOut"];
export default (el: HTMLElement, animated: boolean) => {
  let fam = 6, mode = 1; const N = 90, HOLD = 30;
  const d: Demo = { frames: N + HOLD, fps: 60, aspect: 0.8, caption: "Easing functions: the chosen curve with the current progress, and a linear dot beside an eased dot travelling the same distance in the same time",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const t = Math.min(1, k / N); const f = FAM[fam][1 + mode] as Fn;
      const gx = 36, gy = 34, gw = Math.min(w - 60, h * 1.1), gh = h * 0.5; const Y = (v: number) => gy + gh - v * gh * 0.8 - gh * 0.1;
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh); ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(gx, Y(0)); ctx.lineTo(gx + gw, Y(0)); ctx.moveTo(gx, Y(1)); ctx.lineTo(gx + gw, Y(1)); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = c.mut; ctx.beginPath(); ctx.moveTo(gx, Y(0)); ctx.lineTo(gx + gw, Y(1)); ctx.stroke();
      ctx.strokeStyle = c.a1; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const u = i / 120, x = gx + u * gw, y = Y(f(u)); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke();
      ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(gx + t * gw, Y(f(t)), 5, 0, 7); ctx.fill();
      text(ctx, "0", gx - 6, Y(0) + 4, c.mut, 10, "right"); text(ctx, "1", gx - 6, Y(1) + 4, c.mut, 10, "right");
      const tw = (w - 48) / 1.5, tx = 24 + 0.25 * tw, ly = gy + gh + 30, ey = ly + 26; /* room for overshoot: elastic reaches -0.25 and 1.25 */ ctx.strokeStyle = c.mut; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.moveTo(tx, ly); ctx.lineTo(tx + tw, ly); ctx.moveTo(tx, ey); ctx.lineTo(tx + tw, ey); ctx.stroke(); ctx.fillStyle = c.mut; for (const e of [tx, tx + tw]) ctx.fillRect(e - 0.5, ly - 6, 1, ey - ly + 12); ctx.globalAlpha = 1; text(ctx, "0", tx, ey + 20, c.mut, 10, "center"); text(ctx, "1", tx + tw, ey + 20, c.mut, 10, "center");
      ctx.fillStyle = c.mut; ctx.beginPath(); ctx.arc(tx + t * tw, ly, 6, 0, 7); ctx.fill(); ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(tx + f(t) * tw, ey, 7, 0, 7); ctx.fill();
      text(ctx, "linear", 8, ly + 4, c.mut, 10); text(ctx, "eased", 8, ey + 4, c.a2, 10);
      text(ctx, FAM[fam][0] + "." + MODES[mode] + "(" + t.toFixed(2) + ") = " + f(t).toFixed(3), 8, 18, c.ink, 12); },
    extra(bar, refresh) { const sl = slider(bar, "family", 0, FAM.length - 1, 1, fam, (x) => { fam = x; name(); refresh(); }); const name = () => { (sl.previousSibling as HTMLElement).textContent = "family: " + FAM[fam][0]; }; name(); const b = btn(bar, "Mode: Out", () => { mode = (mode + 1) % 3; b.textContent = "Mode: " + MODES[mode]; refresh(); }); } };
  return run(el, d, animated);
};
