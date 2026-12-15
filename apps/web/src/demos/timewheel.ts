import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// Hierarchical timing wheel following tokio's wheel (tokio/src/runtime/time/wheel, MIT), scaled down to 3 levels of 8 slots
// (3 bits per level) so it fits on screen. level = highest differing bit of (now XOR deadline | 7) / 3; slot = deadline's digit for
// that level. When a slot's time arrives its list is taken and each timer either fires or drops to a lower level (the cascade).
const BITS = 3, SL = 1 << BITS, LV = 3, MAX = 1 << (BITS * LV);
export function levelFor(now: number, when: number) { const m = (now ^ when) | (SL - 1); if (m >= MAX) return LV - 1; return Math.floor(Math.floor(Math.log2(m)) / BITS); }
export const slotFor = (when: number, lv: number) => (when >> (lv * BITS)) % SL;
type T = { when: number; id: number; fired: number };
export default (el: HTMLElement, animated: boolean) => {
  let now = 0, timers: T[] = [], wheel: T[][][] = [], fired: T[] = [], moves = 0, seed = 3, nid = 0;
  const add = (t: T) => { const l = levelFor(now, t.when); wheel[l][slotFor(t.when, l)].push(t); };
  const reset = () => { const r = rng(seed); now = 0; moves = 0; fired = []; wheel = Array.from({ length: LV }, () => Array.from({ length: SL }, () => [] as T[])); timers = []; for (let i = 0; i < 14; i++) { const t = { when: 1 + Math.floor(r() ** 1.6 * 300), id: nid++, fired: -1 }; timers.push(t); add(t); } };
  const tick = () => { now++; for (let l = LV - 1; l >= 0; l--) { const span = 1 << (BITS * l); if (now % span) continue; const s = slotFor(now, l); const list = wheel[l][s]; wheel[l][s] = []; for (const t of list) { if (t.when <= now) { t.fired = now; fired.push(t); } else { add(t); moves++; } } } };
  reset(); const N = 320;
  const d: Demo = { frames: N, fps: 20, aspect: 0.62, caption: "A scaled-down tokio timing wheel: 3 levels of 8 slots instead of 6 levels of 64. Level 0 slots are 1 tick wide, level 1 slots 8 ticks, level 2 slots 64. Each dot is a timer, filed by the highest bit where now and its deadline differ. When the hand reaches a busy slot on a higher level, its timers drop to finer slots (the cascade count goes up); on level 0 they fire. The button deals a new set of timers.",
    render(ctx, w, h, k) { const c = C(); if (k < now) reset(); while (now < k) tick(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);
      const bw = (w - 110) / SL, bh = Math.min(46, (h - 90) / LV - 10);
      for (let l = 0; l < LV; l++) { const y = 34 + (LV - 1 - l) * (bh + 16); text(ctx, "level " + l, 8, y + bh / 2 + 4, c.mut, 11); text(ctx, (1 << (BITS * l)) + " tick" + (l ? "s" : ""), 8, y + bh / 2 + 17, c.mut, 9);
        const cur = slotFor(now, l);
        for (let s = 0; s < SL; s++) { const x = 90 + s * bw; ctx.strokeStyle = s === cur ? c.a2 : c.line; ctx.lineWidth = s === cur ? 2 : 1; ctx.strokeRect(x + 1, y, bw - 3, bh); const list = wheel[l][s];
          list.forEach((t, i) => { ctx.fillStyle = c.a1; ctx.beginPath(); ctx.arc(x + 8 + (i % 5) * ((bw - 14) / 5), y + 10 + Math.floor(i / 5) * 12, 3.6, 0, Math.PI * 2); ctx.fill(); }); } }
      const fy = h - 26; text(ctx, "now " + now + "   fired " + fired.length + " of " + timers.length + "   cascaded " + moves, 8, 18, c.ink, 11);
      ctx.fillStyle = c.line; ctx.fillRect(90, fy, w - 110, 4); for (const t of timers) { const x = 90 + Math.min(1, t.when / N) * (w - 110); ctx.fillStyle = t.fired >= 0 ? c.a2 : c.mut; ctx.fillRect(x - 1, fy - 6, 2, 16); }
      ctx.fillStyle = c.ink; ctx.fillRect(90 + (now / N) * (w - 110) - 1, fy - 10, 2, 24); text(ctx, "deadlines", 8, fy + 6, c.mut, 10); },
    extra(bar, refresh) { btn(bar, "New timers", () => { seed++; const k = now; reset(); while (now < k) tick(); refresh(); }); } };
  return run(el, d, animated);
};
