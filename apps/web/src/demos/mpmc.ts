import { run, C, text, slider, rng, type Demo } from "./kit.ts";
// A step-by-step model of crossbeam's ArrayQueue (crossbeam-queue/src/array_queue.rs, MIT OR Apache-2.0), Dmitry Vyukov's
// bounded MPMC queue. Every slot has a stamp; head and tail pack lap x one_lap + index. Push: if stamp == tail, CAS the
// tail, write, then stamp = tail + 1. Pop: if stamp == head + 1, CAS the head, read, then stamp = head + one_lap. Each
// animation frame runs one atomic step of one randomly chosen thread (seeded), so threads interleave like real cores.
type Q = { cap: number; lap: number; head: number; tail: number; stamp: number[]; val: (string | null)[] };
type Th = { name: string; prod: boolean; step: string; slot: number; done: number; fail: number; g: Generator<[string, number], boolean> | null; n: number };
function* push(q: Q, v: string): Generator<[string, number], boolean> { let tail = q.tail; yield ["load tail " + tail, -1];
  for (;;) { const idx = tail & (q.lap - 1), lp = tail & ~(q.lap - 1); const nt = idx + 1 < q.cap ? tail + 1 : lp + q.lap; const st = q.stamp[idx]; yield ["slot " + idx + " stamp " + st + (st === tail ? " = tail" : ""), idx];
    if (tail === st) { if (q.tail === tail) { q.tail = nt; yield ["CAS tail to " + nt + " won", idx]; q.val[idx] = v; yield ["write " + v, idx]; q.stamp[idx] = tail + 1; yield ["stamp = " + (tail + 1), idx]; return true; } tail = q.tail; yield ["CAS lost, retry", idx]; }
    else if (st + q.lap === tail + 1) { const head = q.head; yield ["slot busy; head " + head, idx]; if (head + q.lap === tail) return false; tail = q.tail; }
    else { tail = q.tail; yield ["wait (backoff)", idx]; } } }
function* pop(q: Q, out: { v: string | null }): Generator<[string, number], boolean> { let head = q.head; yield ["load head " + head, -1];
  for (;;) { const idx = head & (q.lap - 1), lp = head & ~(q.lap - 1); const st = q.stamp[idx]; yield ["slot " + idx + " stamp " + st + (st === head + 1 ? " = head+1" : ""), idx];
    if (head + 1 === st) { const nh = idx + 1 < q.cap ? head + 1 : lp + q.lap; if (q.head === head) { q.head = nh; yield ["CAS head to " + nh + " won", idx]; out.v = q.val[idx]; q.val[idx] = null; yield ["read " + out.v, idx]; q.stamp[idx] = head + q.lap; yield ["stamp = " + (head + q.lap), idx]; return true; } head = q.head; yield ["CAS lost, retry", idx]; }
    else if (st === head) { const tail = q.tail; yield ["no value yet; tail " + tail, idx]; if (tail === head) return false; head = q.head; }
    else { head = q.head; yield ["wait (backoff)", idx]; } } }
type Snap = { q: Q; th: { name: string; prod: boolean; step: string; slot: number; done: number; fail: number }[]; active: number };
export function simulate(cap: number, frames: number) { let lap = 1; while (lap < cap + 1) lap <<= 1; const q: Q = { cap, lap, head: 0, tail: 0, stamp: Array.from({ length: cap }, (_, i) => i), val: Array(cap).fill(null) };
  const r = rng(21); const th: Th[] = ["P1", "P2", "P3", "C1", "C2"].map((name, i) => ({ name, prod: i < 3, step: "idle", slot: -1, done: 0, fail: 0, g: null, n: 0 })); const snaps: Snap[] = [];
  for (let k = 0; k < frames; k++) { const a = Math.floor(r() * th.length), t = th[a]; const out = { v: null as string | null };
    if (!t.g) t.g = t.prod ? push(q, t.name[1] + String.fromCharCode(97 + (t.n++ % 26))) : pop(q, out);
    const s = t.g.next(); if (s.done) { if (s.value) t.done++; else { t.fail++; if (t.prod) t.n--; } t.step = s.value ? (t.prod ? "push done" : "pop done") : t.prod ? "full, try later" : "empty, try later"; t.slot = -1; t.g = null; } else { t.step = s.value[0]; t.slot = s.value[1]; }
    snaps.push({ q: { ...q, stamp: [...q.stamp], val: [...q.val] }, th: th.map(({ name, prod, step, slot, done, fail }) => ({ name, prod, step, slot, done, fail })), active: a }); }
  return snaps; }
export default (el: HTMLElement, animated: boolean) => {
  const N = 480; let cap = 4, S = simulate(cap, N);
  const d: Demo = { frames: N, fps: 6, aspect: 0.8, caption: "A bounded multi-producer multi-consumer queue run one atomic step at a time. Three producers and two consumers share a ring of slots. Each slot shows its value and its stamp; head and tail are counters that pack a lap number above the slot index. A producer may use a slot only when the slot's stamp equals the tail; it claims it by moving the tail with a compare-and-swap, writes, then sets the stamp to tail + 1. A consumer may use it when the stamp equals head + 1, then sets the stamp a full lap ahead so the slot is free for the next lap. The highlighted thread is the one that just took a step.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const sn = S[k], q = sn.q;
      text(ctx, "capacity " + q.cap + ", one lap = " + q.lap + " (counter = lap x " + q.lap + " + slot)", 8, 14, c.mut, 10);
      text(ctx, "head " + q.head + " (lap " + Math.floor(q.head / q.lap) + ", slot " + (q.head & (q.lap - 1)) + ")   tail " + q.tail + " (lap " + Math.floor(q.tail / q.lap) + ", slot " + (q.tail & (q.lap - 1)) + ")", 8, 28, c.ink, 10);
      const cw = Math.min(64, (w - 16) / q.cap - 6), y = 54; const at = sn.th[sn.active];
      for (let i = 0; i < q.cap; i++) { const x = 8 + i * (cw + 6); ctx.fillStyle = q.val[i] ? c.a1 : c.line; ctx.globalAlpha = q.val[i] ? 0.85 : 1; ctx.fillRect(x, y, cw, 34); ctx.globalAlpha = 1; if (at.slot === i) { ctx.strokeStyle = at.prod ? c.a2 : c.a3; ctx.lineWidth = 3; ctx.strokeRect(x - 1, y - 1, cw + 2, 36); }
        text(ctx, q.val[i] ?? "-", x + cw / 2, y + 22, q.val[i] ? c.bg : c.mut, 12, "center"); text(ctx, "stamp " + q.stamp[i], x + cw / 2, y + 50, c.ink, 10, "center");
        if ((q.head & (q.lap - 1)) === i) text(ctx, "head", x + cw / 2, y - 6, c.a3, 10, "center"); if ((q.tail & (q.lap - 1)) === i) text(ctx, (q.head & (q.lap - 1)) === i ? "head, tail" : "tail", x + cw / 2, y - 6, (q.head & (q.lap - 1)) === i ? c.ink : c.a2, 10, "center"); }
      const ty = y + 74, rh = Math.min(22, (h - ty - 6) / sn.th.length); sn.th.forEach((t, i) => { const yy = ty + i * rh; if (i === sn.active) { ctx.fillStyle = c.line; ctx.fillRect(4, yy - rh + 6, w - 8, rh); }
        text(ctx, t.name, 10, yy, t.prod ? c.a2 : c.a3, 11); text(ctx, t.step, 40, yy, c.ink, 11); text(ctx, (t.prod ? "pushed " : "popped ") + t.done + (t.fail ? (t.prod ? ", full " : ", empty ") + t.fail : ""), w - 8, yy, c.mut, 10, "right"); }); },
    extra(bar, refresh) { slider(bar, "capacity", 2, 8, 1, cap, (v) => { cap = v; S = simulate(cap, N); refresh(); }); } };
  return run(el, d, animated);
};
