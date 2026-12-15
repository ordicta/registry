import { run, C, text, slider, type Demo } from "./kit.ts";
// Bump arena following bumpalo (src/lib.rs, MIT OR Apache-2.0): allocations take memory from the end of the newest
// chunk downwards (size rounded up, pointer rounded down to the alignment); when it is full a new chunk about twice
// the size is linked in front; at the end of each simulated frame reset keeps only the newest chunk and moves its
// pointer back. Frame sizes vary, so the arena grows during the first frames and then stops allocating chunks.
export function simulate(frames: number, budget: number, seed = 5) { let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  let chunks: { size: number; ptr: number }[] = [{ size: 448, ptr: 448 }]; let sys = 1; const log: { chunks: { size: number; ptr: number }[]; sys: number; allocs: number }[] = [];
  for (let f = 0; f < frames; f++) { const n = Math.floor(budget * (0.6 + r() * 0.8)); for (let i = 0; i < n; i++) { const align = [1, 4, 8, 16][Math.floor(r() * 4)]; const size = 4 + Math.floor(r() * 60);
      let cur = chunks[0]; const sz = Math.ceil(size / align) * align; let ap = Math.floor(cur.ptr / align) * align; if (ap - sz < 0) { const ns = Math.max(cur.size * 2, sz); chunks = [{ size: ns, ptr: ns }, ...chunks]; sys++; cur = chunks[0]; ap = Math.floor(cur.ptr / align) * align; } cur.ptr = ap - sz; }
    log.push({ chunks: chunks.map((c) => ({ ...c })), sys, allocs: n }); chunks = [{ size: chunks[0].size, ptr: chunks[0].size }]; }
  return log; }
export default (el: HTMLElement, animated: boolean) => {
  let budget = 120; const FR = 24, SUB = 12, N = FR * SUB; let log = simulate(FR, budget);
  const d: Demo = { frames: N, fps: 12, aspect: 0.6, caption: "Bump arena: each simulated frame makes many small allocations that fill the newest chunk from its end; when it is full a chunk twice the size is added; at the end of the frame everything is freed at once and only the largest chunk is kept, so after a few frames no new chunks are needed",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const f = Math.floor(k / SUB), sub = (k % SUB) / (SUB - 1); const e = log[f];
      const maxSize = Math.max(...log.map((l) => l.chunks[0].size)); const top = 34, rowH = Math.min(26, (h - top - 50) / 6);
      text(ctx, "frame " + (f + 1) + " of " + FR + ": " + e.allocs + " allocations, chunks from the system so far: " + e.sys, 8, 16, c.ink, 11);
      e.chunks.slice(0, 6).forEach((ch, i) => { const y = top + i * (rowH + 6), W = (w - 16) * (ch.size / maxSize); const used = ch.size - ch.ptr; const shown = i === 0 ? used * Math.min(1, sub * 1.15) : used;
        ctx.fillStyle = c.line; ctx.fillRect(8, y, W, rowH); ctx.fillStyle = i === 0 ? c.a1 : c.a3; ctx.fillRect(8 + W - (shown / ch.size) * W, y, (shown / ch.size) * W, rowH);
        if (i === 0) { ctx.fillStyle = c.a2; ctx.fillRect(8 + W - (shown / ch.size) * W - 1, y - 3, 2, rowH + 6); }
        text(ctx, ch.size + " B" + (i === 0 ? " (newest)" : ""), 12, y + rowH - 8, c.ink, 10); });
      const gy = h - 30, gw = w - 16; ctx.fillStyle = c.mut; for (let i = 0; i <= f; i++) { const bh = 16 * (log[i].sys / log[FR - 1].sys); ctx.fillRect(8 + (i / FR) * gw, gy + 16 - bh, gw / FR - 2, bh); }
      text(ctx, "system chunk allocations, running total per frame", 8, gy - 4, c.mut, 10);
      if (sub > 0.92) text(ctx, "reset: keep newest chunk, pointer back to its end", w - 8, 16 + 14, c.a2, 10, "right"); },
    extra(bar, refresh) { slider(bar, "allocations per frame", 20, 400, 10, budget, (x) => { budget = x; log = simulate(FR, budget); refresh(); }); } };
  return run(el, d, animated);
};
