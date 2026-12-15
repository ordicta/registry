import { run, C, text, slider, type Demo } from "./kit.ts";
// Root motion as in ozz-animation's MotionExtractor and motion sampling sample (MIT): the walk clip's root moves 1.2 m
// forward per cycle. Extraction keeps root - reference with only X kept (the hip bob stays in the clip) and bakes the
// clip in place. At runtime the character moves by the change in the motion track each frame; when playback wraps, the
// motion up to the clip's end is added and sampling restarts from the start. Modes: raw clip (snaps back each loop),
// in place with no motion applied (moonwalks on the spot), and extracted plus accumulated (walks on).
type P = [number, number]; const STRIDE = 1.2;
const rootAt = (t: number): P => [STRIDE * t, 0.95 + 0.035 * Math.cos(4 * Math.PI * t)];
export const motion = (t: number) => STRIDE * t; // X-masked motion track (reference at 0)
export function step(pos: number, prev: number, next: number, wraps: number) { let last = motion(prev); for (let i = 0; i < wraps; i++) { pos += motion(1) - last; last = motion(0); } return pos + motion(next) - last; }
function fig(ctx: CanvasRenderingContext2D, t: number, x: number, y: number, T: (p: P) => [number, number], col: string) { const ph = 2 * Math.PI * t, root: P = [x, y];
  const leg = (o: number): P[] => { const a = 0.45 * Math.sin(ph + o), lift = Math.max(0, Math.sin(ph + o + Math.PI / 2)) * 0.25, k: P = [root[0] + Math.sin(a) * 0.45, root[1] - Math.cos(a) * 0.45]; return [root, k, [k[0] + Math.sin(a - lift) * 0.45, k[1] - Math.cos(a - lift) * 0.45]]; };
  const neck: P = [root[0] + 0.03, root[1] + 0.55]; const arm = (o: number): P[] => { const a = -0.4 * Math.sin(ph + o), e: P = [neck[0] + Math.sin(a) * 0.3, neck[1] - Math.cos(a) * 0.3]; return [neck, e, [e[0] + Math.sin(a + 0.4) * 0.28, e[1] - Math.cos(a + 0.4) * 0.28]]; };
  ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.lineCap = "round"; for (const ch of [leg(0), leg(Math.PI), arm(0), arm(Math.PI), [root, neck]]) { ctx.beginPath(); ch.forEach((q, i) => (i ? ctx.lineTo(...T(q)) : ctx.moveTo(...T(q)))); ctx.stroke(); } ctx.beginPath(); ctx.arc(...T([neck[0] + 0.02, neck[1] + 0.13]), 6, 0, 7); ctx.stroke(); }
export default (el: HTMLElement, animated: boolean) => {
  let mode = 2, rate = 1; const F = 300, LEN = 30; // clip length in frames at rate 1
  const d: Demo = { frames: F, fps: 30, aspect: 0.5, caption: "Root motion: a walk clip played raw, in place, or in place with its extracted root motion accumulated across loops",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);
      let pos = 0; const trail: P[] = []; for (let f = 0; f <= k; f++) { const time = (f * rate) / LEN, t = time % 1; if (f) { const pt = (((f - 1) * rate) / LEN) % 1, wraps = Math.floor(time) - Math.floor(((f - 1) * rate) / LEN); pos = step(pos, pt, t, wraps); } const x = mode === 0 ? rootAt(t)[0] : mode === 1 ? 0 : pos; trail.push([x, rootAt(t)[1]]); }
      const t = ((k * rate) / LEN) % 1, cur = trail[trail.length - 1]; const sc = h / 2.4, span = w / sc; const camX = Math.max(0, cur[0] - span * 0.6); const T = (p: P): [number, number] => [(p[0] - camX) * sc + 30, h - 24 - p[1] * sc];
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; for (let m = Math.floor(camX); m < camX + span + 1; m++) { const [x] = T([m, 0]); ctx.beginPath(); ctx.moveTo(x, h - 24); ctx.lineTo(x, h - 18); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(0, h - 24); ctx.lineTo(w, h - 24); ctx.stroke();
      ctx.strokeStyle = c.a2; ctx.lineWidth = 1.5; ctx.beginPath(); trail.forEach((p, i) => { const q = T(p); if (i && p[0] < trail[i - 1][0] - 0.01) ctx.moveTo(...q); else if (i) ctx.lineTo(...q); else ctx.moveTo(...q); }); ctx.stroke();
      fig(ctx, t, cur[0], cur[1], T, c.a1);
      text(ctx, ["raw clip: snaps back every loop", "in place, no motion: walks on the spot", "in place + root motion: walks on"][mode], 8, 16, c.ink, 11);
      text(ctx, "character position " + cur[0].toFixed(2) + " m   ticks: 1 m", 8, 32, c.mut, 11); },
    extra(bar, refresh) { slider(bar, "raw / in place / root motion", 0, 2, 1, mode, (x) => { mode = x; refresh(); }); slider(bar, "playback rate", 0.25, 2, 0.05, rate, (x) => { rate = x; refresh(); }); } };
  return run(el, d, animated);
};
