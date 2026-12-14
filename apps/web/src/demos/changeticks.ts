import { run, C, text, btn, type Demo } from "./kit.ts";
// Change detection with ticks as in Bevy's bevy_ecs (MIT OR Apache-2.0): every system run takes the next world tick;
// writes stamp the component's changed tick; a reader system keeps entities whose stamp is newer than its last run,
// using wrapping ages measured back from this run and clamped to MAX_CHANGE_AGE. Each frame a mover system runs over
// eight entities and moves some of them; a render system then reads Changed<Position>. With "always write" the mover
// takes mutable access to every entity, so every stamp updates even when the value is unchanged; set_if_neq only
// stamps real changes. The counter can start a few ticks before 2^32 to show the wrapping comparison still works.
const MAX = 4294967295 - (2 * 518400000 - 1);
export const age = (thisRun: number, t: number) => (thisRun - t) >>> 0;
export function isNewer(t: number, lastRun: number, thisRun: number) { return Math.min(age(thisRun, lastRun), MAX) > Math.min(age(thisRun, t), MAX); }
export function simulate(frames: number, always: boolean, start: number) {
  const N = 8; let tick = start >>> 0; const pos = new Array(N).fill(0), stamp = new Array(N).fill(tick); let lastRender = tick; const out: { tick: number; last: number; thisRun: number; seen: boolean[]; stamp: number[]; pos: number[]; moved: boolean[] }[] = [];
  for (let f = 0; f < frames; f++) { tick = (tick + 1) >>> 0; const moverRun = tick; const moved: boolean[] = [];
    for (let i = 0; i < N; i++) { const moves = ((f * 7 + i * 13) % 11) < 2 + (i % 3); const nv = moves ? pos[i] + 1 : pos[i]; moved.push(moves); if (always) { pos[i] = nv; stamp[i] = moverRun; } else if (nv !== pos[i]) { pos[i] = nv; stamp[i] = moverRun; } }
    tick = (tick + 1) >>> 0; const thisRun = tick; const seen = stamp.map((s) => isNewer(s, lastRender, thisRun)); out.push({ tick, last: lastRender, thisRun, seen, stamp: stamp.slice(), pos: pos.slice(), moved }); lastRender = thisRun; }
  return out; }
export default (el: HTMLElement, animated: boolean) => {
  const F = 240, FPS = 3; let always = false, nearWrap = false, cache: ReturnType<typeof simulate> = [], key = "";
  const get = () => { const k = always + ":" + nearWrap; if (k !== key) { key = k; cache = simulate(F, always, nearWrap ? 4294967295 - 9 : 0); } return cache; };
  const d: Demo = { frames: F, fps: FPS, aspect: 0.8, caption: "Change detection with ticks. Each frame a mover system updates some of eight entities, then a render system asks which positions changed since its last run by comparing each changed stamp with its own last run tick. With set_if_neq only real moves are stamped; with always write, every entity looks changed. The counter can start just before it wraps past 2 to the 32", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const S = get(), s = S[k]; let seenN = 0, movedN = 0;
      text(ctx, "frame " + (k + 1) + ": render system last run " + s.last + ", this run " + s.thisRun, 8, 16, c.ink, 11);
      const rowH = (h - 96) / 8, cw = w - 16;
      for (let i = 0; i < 8; i++) { const y = 30 + i * rowH; const sn = s.seen[i]; if (sn) seenN++; if (s.moved[i]) movedN++;
        ctx.fillStyle = sn ? "rgba(92,200,255,0.16)" : "rgba(0,0,0,0)"; ctx.fillRect(8, y, cw, rowH - 3); ctx.strokeStyle = c.line; ctx.strokeRect(8.5, y + 0.5, cw - 1, rowH - 4);
        text(ctx, "entity " + i, 14, y + rowH / 2 + 3, c.mut, 10); const px = 80 + ((s.pos[i] % 30) / 30) * (cw * 0.35); ctx.fillStyle = s.moved[i] ? c.a2 : c.mut; ctx.beginPath(); ctx.arc(px, y + rowH / 2 - 1, Math.min(6, rowH / 3), 0, 6.283); ctx.fill();
        text(ctx, "changed " + s.stamp[i] + "  age " + age(s.thisRun, s.stamp[i]), 80 + cw * 0.4, y + rowH / 2 + 3, c.ink, 10); text(ctx, sn ? "seen" : "skip", w - 14, y + rowH / 2 + 3, sn ? c.a1 : c.mut, 10, "right"); }
      const by = 30 + 8 * rowH + 14; text(ctx, "moved this frame: " + movedN + "   reported as changed: " + seenN + (always ? "  (always write stamps all)" : ""), 8, by, seenN > movedN ? c.a2 : c.ink, 11);
      text(ctx, "new if age(stamp) < age(last run) = " + age(s.thisRun, s.last) + " (wrapping u32 maths)", 8, by + 16, c.mut, 10);
      text(ctx, nearWrap ? "counter started 9 ticks before 2^32 - 1 and wraps to 0" : "counter started at 0", 8, by + 32, c.mut, 10);
    }, extra(bar, refresh) { const b = btn(bar, "Always write", () => { always = !always; b.textContent = always ? "Use set_if_neq" : "Always write"; refresh(); }); const b2 = btn(bar, "Start near wrap", () => { nearWrap = !nearWrap; b2.textContent = nearWrap ? "Start at 0" : "Start near wrap"; refresh(); }); } };
  return run(el, d, animated);
};
