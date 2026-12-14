import { run, C, text, slider, rng, type Demo } from "./kit.ts";
// Spatial hash grid: moving circles are put into every grid cell their bounding box touches, keyed by hash(col, row) mod table size. Only circles sharing a slot become candidate pairs: orange when they share a real cell, dashed when two distant cells collided in the table. Real overlaps are then checked exactly. Change the cell size to see the trade-off between crowded cells and objects spanning many cells.
export default (el: HTMLElement, animated: boolean) => {
  let cell = 40; const R = rng(11), N = 60; const B = Array.from({ length: N }, () => ({ x: R(), y: R(), vx: (R() - 0.5) * 0.5, vy: (R() - 0.5) * 0.5, r: 5 + R() * 9 }));
  const tri = (v: number) => { const m = ((v % 2) + 2) % 2; return m < 1 ? m : 2 - m; };
  const hash = (i: number, j: number, n: number) => (((Math.imul(i, 92837111) ^ Math.imul(j, 689287499)) >>> 0) % n);
  const d: Demo = { frames: 600, fps: 30, aspect: 0.75, caption: "Circles drift around a grid; only circles that share a grid cell are paired for an exact overlap test", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const AW = w - 8, AH = h - 34, t = k / 30;
    const P = B.map((b) => ({ x: 4 + b.r + tri(b.x + b.vx * t * 0.25) * (AW - 2 * b.r), y: 4 + b.r + tri(b.y + b.vy * t * 0.25) * (AH - 2 * b.r), r: b.r }));
    ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); for (let x = 4; x <= AW + 4; x += cell) { ctx.moveTo(x, 4); ctx.lineTo(x, AH + 4); } for (let y = 4; y <= AH + 4; y += cell) { ctx.moveTo(4, y); ctx.lineTo(AW + 4, y); } ctx.stroke();
    const n = N, table = new Map<number, number[]>(), used = new Set<string>(), own: Set<string>[] = [];
    P.forEach((p, idx) => { const mine = new Set<string>(); own.push(mine); const c0 = Math.floor((p.x - p.r - 4) / cell), c1 = Math.floor((p.x + p.r - 4) / cell), r0 = Math.floor((p.y - p.r - 4) / cell), r1 = Math.floor((p.y + p.r - 4) / cell); for (let j = r0; j <= r1; j++) for (let i = c0; i <= c1; i++) { const sl = hash(i, j, n); used.add(i + "," + j); mine.add(i + "," + j); const L = table.get(sl); if (L) { if (!L.includes(idx)) L.push(idx); } else table.set(sl, [idx]); } });
    ctx.save(); ctx.beginPath(); ctx.rect(4, 4, AW, AH); ctx.clip(); ctx.fillStyle = "rgba(92,200,255,0.08)"; for (const key of used) { const [i, j] = key.split(",").map(Number); ctx.fillRect(4 + i * cell, 4 + j * cell, cell, cell); } ctx.restore();
    const pairs = new Set<number>(); for (const L of table.values()) for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) { const lo = Math.min(L[a], L[b]), hi = Math.max(L[a], L[b]); pairs.add(lo * n + hi); }
    let hits = 0; const near: number[] = [], far: number[] = []; for (const key of pairs) { const ia = Math.floor(key / n), ib = key % n; ([...own[ia]].some((q) => own[ib].has(q)) ? near : far).push(key); if (Math.hypot(P[ia].x - P[ib].x, P[ia].y - P[ib].y) < P[ia].r + P[ib].r) hits++; }
    const lines = (L: number[]) => { ctx.beginPath(); for (const key of L) { const a = P[Math.floor(key / n)], b = P[key % n]; ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); } ctx.stroke(); };
    ctx.setLineDash([3, 4]); ctx.strokeStyle = c.mut; ctx.globalAlpha = 0.35; ctx.lineWidth = 1; lines(far); ctx.setLineDash([]); ctx.globalAlpha = 0.9; ctx.strokeStyle = c.a2; ctx.lineWidth = 1.5; lines(near); ctx.globalAlpha = 1;
    P.forEach((p) => { ctx.fillStyle = c.a1; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = c.a1; ctx.stroke(); });
    text(ctx, pairs.size + " tests vs " + (N * (N - 1)) / 2 + " (" + far.length + " dashed: hash collisions)", 8, h - 10, c.mut, 12); },
    extra(bar, refresh) { slider(bar, "cell px", 16, 120, 4, cell, (v) => { cell = v; refresh(); }); } };
  return run(el, d, animated);
};
