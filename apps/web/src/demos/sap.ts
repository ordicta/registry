import { run, C, text, rng, type Demo } from "./kit.ts";
// Sweep and prune, incremental, in 2D. 26 boxes drift around a field. One sorted list per axis holds every box's min
// and max end points. Each frame both lists are re-sorted with insertion sort, as in Bullet's btAxisSweep3: when a min
// moves below a max, the two boxes are tested on the other axis and the pair is added; when a max moves below a min,
// the pair is removed. Swaps of two mins or two maxes change nothing. The strip shows the sorted x list; the counters
// compare the result with a brute-force test of every pair.
const N = 26;
type E = { v: number; b: number; max: boolean };
export default (el: HTMLElement, animated: boolean) => {
  const R = rng(5); const B = Array.from({ length: N }, () => ({ cx: 0.1 + R() * 0.8, cy: 0.1 + R() * 0.8, ax: 0.05 + R() * 0.25, ay: 0.03 + R() * 0.12, wx: 0.5 + R() * 1.5, wy: 0.4 + R() * 1.2, p: R() * 6.283, hw: 0.025 + R() * 0.05, hh: 0.025 + R() * 0.05 }));
  const at = (i: number, t: number) => { const b = B[i]; const x = Math.min(1 - b.hw, Math.max(b.hw, b.cx + b.ax * Math.sin(b.wx * t + b.p))), y = Math.min(1 - b.hh, Math.max(b.hh, b.cy + b.ay * Math.cos(b.wy * t + b.p * 1.3))); return [[x - b.hw, x + b.hw], [y - b.hh, y + b.hh]]; };
  let box = B.map((_, i) => at(i, 0)); const lists: E[][] = [[], []]; let pairs = new Set<number>(), swaps = 0, added = 0, removed = 0, lastK = -1;
  const key = (a: number, b: number) => (a < b ? a * 64 + b : b * 64 + a);
  const over = (a: number, b: number, ax: number) => box[a][ax][0] <= box[b][ax][1] && box[b][ax][0] <= box[a][ax][1];
  const reset = () => { box = B.map((_, i) => at(i, 0)); for (let ax = 0; ax < 2; ax++) { lists[ax] = []; box.forEach((q, i) => lists[ax].push({ v: q[ax][0], b: i, max: false }, { v: q[ax][1], b: i, max: true })); lists[ax].sort((p, q) => p.v - q.v); }
    pairs = new Set(); for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) if (over(a, b, 0) && over(a, b, 1)) pairs.add(key(a, b)); };
  const step = (t: number) => { box = B.map((_, i) => at(i, t)); swaps = 0; added = 0; removed = 0;
    for (let ax = 0; ax < 2; ax++) { const L = lists[ax]; for (const e of L) e.v = box[e.b][ax][e.max ? 1 : 0];
      for (let i = 1; i < L.length; i++) { let j = i; while (j > 0 && L[j - 1].v > L[j].v) { const lo = L[j - 1], hi = L[j]; swaps++;
          if (lo.b !== hi.b) { if (!hi.max && lo.max) { if (over(hi.b, lo.b, 1 - ax) && !pairs.has(key(hi.b, lo.b))) { pairs.add(key(hi.b, lo.b)); added++; } }
            else if (hi.max && !lo.max) { if (pairs.delete(key(hi.b, lo.b))) removed++; } }
          L[j - 1] = hi; L[j] = lo; j--; } } } };
  const brute = () => { let n = 0; for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) if (over(a, b, 0) && over(a, b, 1)) n++; return n; };
  const d: Demo = { frames: 900, fps: 30, aspect: 1.05, caption: "26 boxes drift; their end points stay in one sorted list per axis, and overlapping pairs are only added or removed when a min and a max swap places", render(ctx, w, h, k) {
    if (lastK < 0 || k < lastK) { reset(); lastK = 0; } if (k !== lastK) { step(k / 30); lastK = k; }
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const S = w - 20, fy = 10, fh = Math.min(S, h - 112); const X = (v: number) => 10 + v * S, Y = (v: number) => fy + v * fh;
    ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(10, fy, S, fh);
    const hot = new Set<number>(); pairs.forEach((p) => { hot.add(Math.floor(p / 64)); hot.add(p % 64); });
    box.forEach((q, i) => { const on = hot.has(i); ctx.fillStyle = on ? c.a2 : c.a1; ctx.globalAlpha = on ? 0.5 : 0.22; ctx.fillRect(X(q[0][0]), Y(q[1][0]), X(q[0][1]) - X(q[0][0]), Y(q[1][1]) - Y(q[1][0])); ctx.globalAlpha = 1; ctx.strokeStyle = on ? c.a2 : c.a1; ctx.strokeRect(X(q[0][0]), Y(q[1][0]), X(q[0][1]) - X(q[0][0]), Y(q[1][1]) - Y(q[1][0])); });
    ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; pairs.forEach((p) => { const a = Math.floor(p / 64), b = p % 64; ctx.beginPath(); ctx.moveTo(X((box[a][0][0] + box[a][0][1]) / 2), Y((box[a][1][0] + box[a][1][1]) / 2)); ctx.lineTo(X((box[b][0][0] + box[b][0][1]) / 2), Y((box[b][1][0] + box[b][1][1]) / 2)); ctx.stroke(); });
    const sy = fy + fh + 20; text(ctx, "sorted x end points: blue min, orange max", 10, sy - 6, c.mut, 10); ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(10, sy + 11); ctx.lineTo(10 + S, sy + 11); ctx.stroke();
    lists[0].forEach((e) => { ctx.fillStyle = e.max ? c.a2 : c.a1; ctx.fillRect(X(Math.max(0, Math.min(1, e.v))) - 1, sy + (e.max ? 12 : 1), 2, 9); });
    const bf = brute(); text(ctx, swaps + (swaps === 1 ? " swap" : " swaps") + " this frame: " + added + (added === 1 ? " pair" : " pairs") + " added, " + removed + " removed", 10, sy + 40, c.ink, 11);
    text(ctx, pairs.size + " pairs kept; brute force finds " + bf + (bf === pairs.size ? ", a match" : ""), 10, sy + 56, c.mut, 11);
    text(ctx, "brute force tests all " + (N * (N - 1)) / 2 + " pairs every frame", 10, sy + 72, c.mut, 11); } };
  return run(el, d, animated);
};
