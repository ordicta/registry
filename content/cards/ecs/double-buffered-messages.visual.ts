import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Bevy's Messages<M> double buffer (bevy_ecs/src/message, MIT OR Apache-2.0) simulated for 10 frames with 3, 2, 4, 1, 5, 2,
// 3, 0, 2 and 4 writes: write pushes (count, m) onto B; update swaps A and B, clears B and sets B.start = count. Each column
// is one frame at its read point (A on top, B below). Two readers: one every frame, one every third frame; the slow
// reader's misses are marked. Every number comes from the simulation.
type F = { a: number[]; b: number[]; fastGot: number; slowGot: number; missed: number; slowRead: boolean };
type S = { frames: F[] };
const W8 = [3, 2, 4, 1, 5, 2, 3, 0, 2, 4];
export default define<S>({ domain: "ecs", seed: 4, params: { frames: 10, slowReaderEvery: 3, messages: 26 }, illustrative: true, animated: false,
  alt: "Ten columns, one per frame. Each column stacks the older buffer A in purple above the newer buffer B in blue, with message numbers inside the blocks; every column's A holds exactly the previous column's B, showing the swap. Below each column a blue bar grows steadily as the every-frame reader receives all messages, while an orange bar for the reader that runs every third frame grows in jumps and is crossed with red marks where messages were dropped before it looked.",
  setup: () => { let count = 0, A: number[] = [], B: number[] = [], aStart = 0, fast = 0, slow = 0, fastGot = 0, slowGot = 0, missed = 0; const frames: F[] = [];
    W8.forEach((n, f) => { for (let i = 0; i < n; i++) B.push(count++); const bStart = count - B.length; const read = (last: number) => A.slice(Math.max(0, last - aStart)).length + B.slice(Math.max(0, last - bStart)).length;
      fastGot += read(fast); fast = count; const slowRead = f % 3 === 2; if (slowRead) { missed += Math.max(0, aStart - slow); slowGot += read(slow); slow = count; }
      frames.push({ a: [...A], b: [...B], fastGot, slowGot, missed, slowRead }); A = B; B = []; aStart = bStart; });
    return { frames }; },
  draw(g, s) { backdrop(g, "ecs", true); const p = pal("ecs"); const { ctx } = g; const cw = 58, x0 = 22, bs = 16;
    s.frames.forEach((fr, f) => { const x = x0 + f * (cw + 4); tag(g, "frame " + (f + 1), x + cw / 2, 48, { align: "center", size: 9, maxW: cw + 4 });
      const blocks = (ids: number[], y: number, col: string) => ids.forEach((id, i) => { const bx = x + (i % 3) * (bs + 3), by = y + Math.floor(i / 3) * (bs + 3); ctx.fillStyle = col; ctx.fillRect(bx, by, bs, bs); ctx.fillStyle = "#06090e"; ctx.font = "600 9px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(String(id), bx + bs / 2, by + 12); });
      blocks(fr.a, 66, "#b48cff"); blocks(fr.b, 120, p.glow);
      const bar = (v: number, y: number, col: string) => { ctx.fillStyle = col; ctx.fillRect(x + 4, y, (v / 26) * (cw - 8), 10); };
      ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fillRect(x + 4, 214, cw - 8, 10); ctx.fillRect(x + 4, 244, cw - 8, 10); bar(fr.fastGot, 214, p.glow); bar(fr.slowGot, 244, "#ffb454");
      if (fr.slowRead) { ctx.fillStyle = "#ffb454"; ctx.beginPath(); ctx.arc(x + cw / 2, 268, 4, 0, Math.PI * 2); ctx.fill(); }
      for (let m = 0; m < Math.min(fr.missed, 9); m++) { ctx.strokeStyle = "#ff6b6b"; ctx.lineWidth = 2; const mx = x + 6 + (m % 5) * 10, my = 282 + Math.floor(m / 5) * 12; ctx.beginPath(); ctx.moveTo(mx - 3, my - 3); ctx.lineTo(mx + 3, my + 3); ctx.moveTo(mx + 3, my - 3); ctx.lineTo(mx - 3, my + 3); ctx.stroke(); } });
    tag(g, "A (older)", 16, 76, { size: 9, color: "#c9b0ff" }); tag(g, "B (newer)", 16, 166, { size: 9, color: p.glow }); tag(g, "every-frame reader: 26 of 26", 22, 204, { size: 9, color: p.glow, maxW: 220 }); tag(g, "every-3rd-frame reader (dot: it ran)", 22, 234, { size: 9, color: "#ffb454", maxW: 260 });
    tag(g, "red crosses: messages dropped before the slow reader looked (7 by frame 9)", 320, 320, { align: "center", size: 10, maxW: 600, color: "#ff9b9b" });
    vignette(g, 0.12); tag(g, "Double-buffered messages: swap A and B every frame, readers keep a count", 16, 18, { maxW: 610, color: p.glow }); } });
