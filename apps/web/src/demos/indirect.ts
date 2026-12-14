import { run, C, text, rng, type Demo } from "./kit.ts";
// GPU-driven indirect drawing, simulated. 360 instances of four meshes sit on a plane seen from above; a camera turns
// in the middle. "Pass 1" runs once per instance: test its bounding circle against the camera's view wedge (a 2D
// frustum) and, if it survives, take the next slot in its batch with an "atomic add" (threads run in a shuffled order
// each frame, as on a GPU). "Pass 2" runs once per batch and writes the five indexed indirect draw numbers. The table
// shows those numbers; the counter compares one draw per batch with one draw call per visible object.
const MESHES = [{ name: "rock", idx: 36, first: 0, base: 0 }, { name: "tree", idx: 96, first: 36, base: 24 }, { name: "crate", idx: 36, first: 132, base: 88 }, { name: "lamp", idx: 60, first: 168, base: 112 }];
export default (el: HTMLElement, animated: boolean) => {
  const R = rng(11); const inst = Array.from({ length: 360 }, () => ({ x: R() * 2 - 1, y: R() * 2 - 1, r: 0.012 + R() * 0.02, m: Math.floor(R() * 4) }));
  const range: number[] = []; { let o = 0; for (let b = 0; b < 4; b++) { range.push(o); o += inst.filter((q) => q.m === b).length; } }
  const d: Demo = { frames: 600, fps: 30, aspect: 1.15, caption: "A camera turns over 360 objects of four kinds; a per-object pass culls them against the view and packs survivors with atomic adds, and a per-batch pass writes the indirect draw numbers", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const S = Math.min(w - 20, h * 0.55) / 2, cx = w / 2, cy = 10 + S;
    const a = (k / 600) * Math.PI * 2, half = 0.45 + 0.15 * Math.sin(a * 3), near = 0.05, far = 0.95; const fx = Math.cos(a), fy = Math.sin(a);
    const inside = (q: { x: number; y: number; r: number }) => { const dx = q.x, dy = q.y; const along = dx * fx + dy * fy; if (along < near - q.r || along > far + q.r) return false; const side = -dx * fy + dy * fx; return Math.abs(side) * Math.cos(half) - along * Math.sin(half) <= q.r; };
    const order = inst.map((_, i) => i); const Rk = rng(500 + k); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Rk() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const count = [0, 0, 0, 0], slot = new Int32Array(inst.length).fill(-1); for (const i of order) { const q = inst[i]; if (!inside(q)) continue; slot[i] = range[q.m] + count[q.m]++; }
    ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(cx - S, cy - S, 2 * S, 2 * S);
    ctx.fillStyle = c.a1; ctx.globalAlpha = 0.12; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a - half) * near * S, cy + Math.sin(a - half) * near * S); ctx.lineTo(cx + Math.cos(a - half) * far * S / Math.cos(half), cy + Math.sin(a - half) * far * S / Math.cos(half)); ctx.lineTo(cx + Math.cos(a + half) * far * S / Math.cos(half), cy + Math.sin(a + half) * far * S / Math.cos(half)); ctx.lineTo(cx + Math.cos(a + half) * near * S, cy + Math.sin(a + half) * near * S); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    const cols = [c.a1, c.a2, c.a3, c.ink]; inst.forEach((q, i) => { ctx.fillStyle = slot[i] >= 0 ? cols[q.m] : c.line; ctx.globalAlpha = slot[i] >= 0 ? 0.95 : 0.7; ctx.beginPath(); ctx.arc(cx + q.x * S, cy + q.y * S, Math.max(1.5, q.r * S), 0, 6.283); ctx.fill(); }); ctx.globalAlpha = 1;
    ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, 6.283); ctx.fill();
    let y = cy + S + 20; const colsX = [10, 64, 118, 176, 232, 290].map((x) => x * (w - 20) / 330 + 0); text(ctx, "pass 2 output: one indexed indirect draw per batch", 10, y, c.ink, 11); y += 16;
    ["mesh", "index n", "inst n", "first idx", "base vtx", "first inst"].forEach((s, i) => text(ctx, s, colsX[i], y, c.mut, 10)); y += 14;
    MESHES.forEach((m, b) => { [m.name, String(m.idx), String(count[b]), String(m.first), String(m.base), String(range[b])].forEach((s, i) => text(ctx, s, colsX[i], y, i === 2 ? cols[b] : c.ink, 11)); y += 15; });
    const vis = count.reduce((p, q) => p + q, 0); text(ctx, "4 indirect draws instead of " + vis + " draw calls; CPU reads nothing back", 10, h - 8, c.mut, 11); } };
  return run(el, d, animated);
};
