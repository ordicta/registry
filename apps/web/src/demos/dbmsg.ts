import { run, C, text, slider, type Demo } from "./kit.ts";
// Double-buffered messages as Bevy's Messages<M> does it (bevy_ecs/src/message, MIT OR Apache-2.0): writes push
// (count, message) onto buffer B; once per frame update() swaps A and B, clears the new B and sets its start id to the
// count. Readers keep only the count they have read up to: they read A from last - A.start and B from last - B.start.
// One reader runs every frame; the other only every Nth frame, so it misses messages older than two updates.
const WRITES = [3, 2, 4, 1, 5, 2, 3, 0, 2, 4, 1, 3], PER = 30;
type Snap = { a: number[]; b: number[]; aStart: number; bStart: number; fast: number; slow: number; fastGot: number; slowGot: number; missed: number; slowRead: boolean; justRead: number[] };
export function simulate(every: number) { const snaps: Snap[][] = []; let count = 0, A: number[] = [], B: number[] = [], aStart = 0, bStart = 0, fast = 0, slow = 0, fastGot = 0, slowGot = 0, missed = 0;
  WRITES.forEach((n, f) => { const fr: Snap[] = []; const s = (justRead: number[] = [], slowRead = false) => fr.push({ a: [...A], b: [...B], aStart, bStart, fast, slow, fastGot, slowGot, missed, slowRead, justRead });
    s(); for (let i = 0; i < n; i++) { B.push(count++); s(); }
    const read = (last: number) => [...A.slice(Math.max(0, last - aStart)), ...B.slice(Math.max(0, last - bStart))];
    const fr1 = read(fast); fast = count; fastGot += fr1.length; s(fr1);
    let sr: number[] = []; const slowNow = f % every === every - 1; if (slowNow) { missed += Math.max(0, aStart - slow); sr = read(slow); slow = count; slowGot += sr.length; } s(sr, slowNow);
    const t = A; A = B; B = t; B.length = 0; bStart = count; aStart = bStart - A.length; s(); snaps.push(fr); });
  return snaps; }
export default (el: HTMLElement, animated: boolean) => {
  let every = 3, S = simulate(every); const N = WRITES.length * PER;
  const d: Demo = { frames: N, fps: 15, aspect: 0.75, caption: "Double-buffered event messages, as Bevy stores them. Each frame, writers add numbered messages to buffer B; buffer A still holds last frame's. Two readers keep only a counter of how far they have read. The fast reader runs every frame and receives every message. The slow reader runs every few frames (set with the slider): it reads whatever is still in A and B, and anything written before the last two updates is gone, counted as missed. At the end of each frame the buffers swap and the new B is emptied.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const f = Math.floor(k / PER), fr = S[f]; const st = fr[Math.min(fr.length - 1, Math.floor(((k % PER) / PER) * fr.length))];
      text(ctx, "frame " + (f + 1) + " of " + WRITES.length + "   writes this frame: " + WRITES[f], 8, 16, c.ink, 12);
      const cell = Math.min(30, (w - 90) / 10), row = (label: string, ids: number[], start: number, y: number, col: string) => { text(ctx, label, 8, y + cell * 0.65, c.mut, 11); ids.forEach((id, i) => { const x = 74 + i * (cell + 3); const hit = st.justRead.includes(id); ctx.fillStyle = col; ctx.globalAlpha = hit ? 1 : 0.55; ctx.fillRect(x, y, cell, cell); ctx.globalAlpha = 1; if (hit) { ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, cell - 2, cell - 2); } text(ctx, String(id), x + cell / 2, y + cell * 0.66, c.bg, 11, "center"); }); text(ctx, "start " + start, w - 8, y + cell * 0.65, c.mut, 10, "right"); };
      row("A (older)", st.a, st.aStart, 30, c.a3); row("B (newer)", st.b, st.bStart, 36 + cell, c.a1);
      const y2 = 60 + cell * 2; text(ctx, "fast reader (every frame): read up to " + st.fast + ", received " + st.fastGot, 8, y2, c.a1, 11);
      text(ctx, "slow reader (every " + every + " frames): read up to " + st.slow + ", received " + st.slowGot + ", missed " + st.missed, 8, y2 + 18, c.a2, 11);
      // id timeline
      const total = WRITES.reduce((a, b) => a + b, 0), tw = (w - 16) / total, ty = h - 40; for (let i = 0; i < total; i++) { const stored = i >= st.aStart && i < st.bStart + st.b.length && (st.a.includes(i) || st.b.includes(i)); ctx.fillStyle = stored ? c.a1 : c.line; ctx.globalAlpha = stored ? 0.8 : 1; ctx.fillRect(8 + i * tw, ty, Math.max(1, tw - 1), 12); } ctx.globalAlpha = 1;
      const mark = (v: number, col: string, dy: number) => { const x = 8 + Math.min(v, total) * tw; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, ty + 14 + dy); ctx.lineTo(x - 5, ty + 22 + dy); ctx.lineTo(x + 5, ty + 22 + dy); ctx.fill(); };
      mark(st.fast, c.a1, 0); mark(st.slow, c.a2, 6); text(ctx, "message ids 0 to " + (total - 1) + " (blue: still stored)", 8, ty - 6, c.mut, 10); },
    extra(bar, refresh) { slider(bar, "slow reader every", 1, 4, 1, every, (v) => { every = v; S = simulate(every); refresh(); }); } };
  return run(el, d, animated);
};
