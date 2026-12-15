import { run, C, text, slider, type Demo } from "./kit.ts";
// Distance attenuation, a source cone and Doppler pitch as computed by miniaudio's spatializer (public domain or MIT-0),
// which follows OpenAL's clamped distance models and Doppler formula. A car drives past a listener on a straight road,
// facing the way it drives, with a horn cone (inner 90 degrees, outer 240 degrees, outer gain 0.3). Each 1/30 s "buffer" the
// demo evaluates the chosen model with min distance 4, max distance 120, rolloff 1, the cone gain, and the Doppler ratio
// (c - f vls) / (c - f vss) with c = 343.3 and f = 1. The plots show gain and pitch over the pass. No audio is played.
type V = [number, number];
export const models = ["inverse", "linear", "exponential"];
export function atten(model: number, d: number, mn: number, mx: number, roll: number) { if (mn >= mx) return 1; const dc = Math.min(mx, Math.max(mn, d)); if (model === 0) return mn / (mn + roll * (dc - mn)); if (model === 1) return 1 - (roll * (dc - mn)) / (mx - mn); return Math.pow(dc / mn, -roll); }
export function cone(facing: V, toListener: V, inner: number, outer: number, outerGain: number) { if (inner >= Math.PI * 2) return 1; const ci = Math.cos(inner / 2), co = Math.cos(outer / 2), dd = facing[0] * toListener[0] + facing[1] * toListener[1]; if (dd > ci) return 1; if (dd > co) return outerGain + (1 - outerGain) * ((dd - co) / (ci - co)); return outerGain; }
export function doppler(sl: V, vSrc: V, vLis: V, c: number, f: number) { const len = Math.hypot(sl[0], sl[1]); if (len === 0) return 1; let vls = (sl[0] * vLis[0] + sl[1] * vLis[1]) / len, vss = (sl[0] * vSrc[0] + sl[1] * vSrc[1]) / len; vls = Math.min(vls, c / f); vss = Math.min(vss, c / f); return (c - f * vls) / (c - f * vss); }
export default (el: HTMLElement, animated: boolean) => {
  const F = 360; let speed = 30, model = 0; const ROAD = 260, LIS: V = [0, -14];
  const d: Demo = { frames: F, fps: 30, aspect: 0.78, caption: "A car sounding its horn drives past a listener. Its volume follows the chosen distance model and drops further once the listener is behind the horn's cone; its pitch is raised while it approaches and lowered once it has passed, by the Doppler ratio. The plots trace gain and pitch over the pass; the speed slider changes how strong the pitch shift is", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const dur = ROAD / speed; const T = (i: number) => -ROAD / 2 + (i / (F - 1)) * ROAD;
      const at = (i: number) => { const x = T(i); const src: V = [x, 0], rel: V = [src[0] - LIS[0], src[1] - LIS[1]], dist = Math.hypot(rel[0], rel[1]); const g = atten(model, dist, 4, 120, 1) * cone([1, 0], [-rel[0] / dist, -rel[1] / dist], Math.PI / 2, (240 * Math.PI) / 180, 0.3); const p = doppler([LIS[0] - src[0], LIS[1] - src[1]], [speed, 0], [0, 0], 343.3, 1); return { x, g: Math.max(0, g), p, dist }; };
      const cur = at(k); const mh = h * 0.36, sx = (x: number) => w / 2 + (x / ROAD) * (w - 30), sy = (y: number) => mh * 0.55 - y * 2.2;
      ctx.fillStyle = c.line; ctx.fillRect(10, sy(0) - 7, w - 20, 14); ctx.strokeStyle = c.mut; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(10, sy(0)); ctx.lineTo(w - 10, sy(0)); ctx.stroke(); ctx.setLineDash([]);
      const cx = sx(cur.x), cy = sy(0); ctx.fillStyle = "rgba(255,180,84,0.13)"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 70, -Math.PI / 4, Math.PI / 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,180,84,0.06)"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 70, (-120 * Math.PI) / 180, (120 * Math.PI) / 180); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c.a2; ctx.fillRect(cx - 12, cy - 6, 24, 12); for (let r = 1; r <= 3; r++) { ctx.strokeStyle = "rgba(255,180,84," + (0.5 * cur.g).toFixed(2) + ")"; ctx.beginPath(); ctx.arc(cx, cy, 10 + r * 8 * cur.p, 0, Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = c.a1; ctx.beginPath(); ctx.arc(sx(LIS[0]), sy(LIS[1]), 6, 0, 7); ctx.fill(); text(ctx, "listener", sx(LIS[0]) + 10, sy(LIS[1]) + 4, c.mut, 10);
      const gy = mh + 10, gh = (h - gy - 30) / 2 - 8; const X = (i: number) => 10 + (i / (F - 1)) * (w - 20);
      const plot = (y0: number, f: (i: number) => number, lo: number, hi: number, col: string, label: string) => { ctx.strokeStyle = c.line; ctx.strokeRect(10.5, y0 + 0.5, w - 21, gh); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < F; i += 2) { const v = (f(i) - lo) / (hi - lo); const yy = y0 + gh - Math.min(1, Math.max(0, v)) * gh; i ? ctx.lineTo(X(i), yy) : ctx.moveTo(X(i), yy); } ctx.stroke(); ctx.lineWidth = 1; ctx.fillStyle = c.ink; ctx.fillRect(X(k) - 1, y0, 2, gh); text(ctx, label, 14, y0 + 13, c.mut, 10); };
      plot(gy, (i) => at(i).g, 0, 1, c.a2, "gain (" + models[model] + " model x cone): " + cur.g.toFixed(3));
      const pLo = 343.3 / (343.3 + 80), pHi = 343.3 / (343.3 - 80); plot(gy + gh + 10, (i) => at(i).p, pLo, pHi, c.a1, "Doppler pitch ratio: " + cur.p.toFixed(3));
      text(ctx, speed + " m/s (" + Math.round(speed * 3.6) + " km/h), distance " + cur.dist.toFixed(0) + " m, pass " + dur.toFixed(1) + " s of game time", 10, h - 8, c.mut, 10);
    }, extra(bar, refresh) { slider(bar, "speed m/s", 5, 80, 5, speed, (v) => { speed = v; refresh(); }); slider(bar, "model", 0, 2, 1, model, (v) => { model = v; refresh(); }); } };
  return run(el, d, animated);
};
