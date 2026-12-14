import { run, C, text, slider, type Demo } from "./kit.ts";
// FABRIK: a chain of joints reaches a moving target. Each iteration is a backward pass (tip on target, joints pulled along lines toward the tip) and a forward pass (root pinned, joints pulled toward the root's side), keeping every bone its length. Drag to move the target; the iterations slider shows how quickly it converges.
type P = [number, number];
export default (el: HTMLElement, animated: boolean) => {
  let iters = 2, drag: P | null = null; const n = 6, len = [0.2, 0.18, 0.16, 0.14, 0.12, 0.1]; let pts: P[] = [[0, 0]]; for (let i = 0; i < n; i++) pts.push([pts[i][0] + len[i], 0]);
  const lim = (a: P, b: P, l: number): P => { const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; return [a[0] + (dx / m) * l, a[1] + (dy / m) * l]; };
  const solve = (t: P) => { const p = pts.map((q) => [...q] as P); let back: P[] = p; for (let k = 0; k < iters; k++) { if (Math.hypot(p[n][0] - t[0], p[n][1] - t[1]) < 1e-3) break; p[n] = [...t]; for (let i = n - 1; i >= 0; i--) p[i] = lim(p[i + 1], p[i], len[i]); if (k === 0) back = p.map((q) => [...q] as P); p[0] = [0, 0]; for (let i = 0; i < n; i++) p[i + 1] = lim(p[i], p[i + 1], len[i]); } return { p, back }; };
  const target = (k: number): P => { if (drag) return drag; const a = (k / 360) * Math.PI * 2; return [0.42 + 0.36 * Math.cos(a), 0.3 * Math.sin(2 * a) + 0.12]; };
  let lastK = -1, ox = 0, oy = 0, sc = 1;
  const d: Demo = { frames: 360, fps: 30, aspect: 0.62, caption: "A six-bone arm follows a moving target using forward and backward reaching passes; drag to move the target", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); sc = Math.min(w * 0.85, h * 1.45); ox = w * 0.14; oy = h * 0.68;
    const X = (p: P): P => [ox + p[0] * sc, oy - p[1] * sc]; const t = target(k);
    if (k < lastK && !drag) { pts = [[0, 0]]; for (let i = 0; i < n; i++) pts.push([pts[i][0] + len[i], 0]); }
    const { p, back } = solve(t); pts = p; lastK = k;
    ctx.strokeStyle = c.line; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); back.forEach((q, i) => { const [x, y] = X(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = c.a1; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath(); p.forEach((q, i) => { const [x, y] = X(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
    p.forEach((q, i) => { const [x, y] = X(q); ctx.fillStyle = i === 0 ? c.a3 : c.ink; ctx.beginPath(); ctx.arc(x, y, i === 0 ? 6 : 3.5, 0, 6.283); ctx.fill(); });
    const [tx, ty] = X(t); ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(tx, ty, 7, 0, 6.283); ctx.fill();
    const miss = Math.hypot(p[n][0] - t[0], p[n][1] - t[1]); text(ctx, "dashed: first backward pass", 10, 18, c.mut, 12); text(ctx, "solid: after " + iters + " iteration" + (iters > 1 ? "s" : ""), 10, 34, c.mut, 12); text(ctx, "tip miss " + ((miss / 0.9) * 100).toFixed(1) + "% of arm length", 10, h - 10, c.mut, 12); },
    pointer(x, y, kind) { if (kind === "up") { drag = null; return true; } drag = [(x - ox) / sc, (oy - y) / sc]; return true; },
    extra(bar, refresh) { slider(bar, "iterations", 1, 10, 1, iters, (v) => { iters = v; refresh(); }); } };
  return run(el, d, animated);
};
