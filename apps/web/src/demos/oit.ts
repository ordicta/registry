import { run, C, text, btn, type Demo } from "./kit.ts";
// Weighted blended OIT (McGuire and Bavoil 2013, as in three.js OITPassNode, MIT): per pixel, sum premultiplied colour
// times weight w = a x clamp(0.03 / ((z / 200)^4 + 1e-5), 0.01, 3000) and multiply revealage by (1 - a), then
// resolve as (sum rgb / sum aw) x (1 - revealage) + background x revealage. Three panes drift back and forth in depth
// so their order keeps changing. Left: sorted back-to-front blending (exact). Middle: weighted blended. Right: blending
// in a fixed draw order without sorting, which is wrong whenever the order flips.
type Pane = { x: number; y: number; w: number; h: number; col: [number, number, number]; a: number; z: number };
export default (el: HTMLElement, animated: boolean) => {
  const F = 300; let useWeight = true; const bg: [number, number, number] = [0.93, 0.93, 0.9];
  const panes = (k: number): Pane[] => { const t = (k / F) * Math.PI * 2; return [
    { x: 0.08, y: 0.12, w: 0.55, h: 0.55, col: [0.95, 0.25, 0.2], a: 0.6, z: 30 + 25 * Math.sin(t) },
    { x: 0.35, y: 0.22, w: 0.55, h: 0.55, col: [0.15, 0.45, 0.95], a: 0.6, z: 30 + 25 * Math.sin(t + 2.1) },
    { x: 0.2, y: 0.42, w: 0.55, h: 0.5, col: [0.2, 0.8, 0.35], a: 0.6, z: 30 + 25 * Math.sin(t + 4.2) } ]; };
  const wt = (a: number, z: number) => (useWeight ? a * Math.min(3e3, Math.max(1e-2, 0.03 / (Math.pow(z / 200, 4) + 1e-5))) : a);
  const shade = (u: number, v: number, P: Pane[], mode: number): [number, number, number] => { const hit = P.filter((p) => u >= p.x && u <= p.x + p.w && v >= p.y && v <= p.y + p.h);
    if (mode === 1) { let r = 0, g = 0, b = 0, sw = 0, rev = 1; for (const p of hit) { const w = wt(p.a, p.z); r += p.col[0] * p.a * w; g += p.col[1] * p.a * w; b += p.col[2] * p.a * w; sw += p.a * w; rev *= 1 - p.a; } const s = Math.max(sw, 1e-5); return [(r / s) * (1 - rev) + bg[0] * rev, (g / s) * (1 - rev) + bg[1] * rev, (b / s) * (1 - rev) + bg[2] * rev]; }
    const list = mode === 0 ? [...hit].sort((p, q) => q.z - p.z) : hit; let c: [number, number, number] = [...bg]; for (const p of list) c = [p.col[0] * p.a + c[0] * (1 - p.a), p.col[1] * p.a + c[1] * (1 - p.a), p.col[2] * p.a + c[2] * (1 - p.a)]; return c; };
  const d: Demo = { frames: F, fps: 30, aspect: 0.62, caption: "Three see-through panes drifting in depth. Left, sorted blending; middle, weighted blended order-independent transparency; right, blending in a fixed order without sorting. The middle stays close to the left without any sorting", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const P = panes(k); const gap = 8, pw = (w - gap * 4) / 3, ph = h - 64, cells = 36, cw = pw / cells, chh = ph / cells;
      ["sorted (exact)", useWeight ? "weighted blended" : "blended, w = a", "unsorted"].forEach((lab, m) => { const x0 = gap + m * (pw + gap), y0 = 24;
        for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) { const col = shade((i + 0.5) / cells, (j + 0.5) / cells, P, m); ctx.fillStyle = "rgb(" + Math.round(col[0] * 255) + "," + Math.round(col[1] * 255) + "," + Math.round(col[2] * 255) + ")"; ctx.fillRect(x0 + i * cw, y0 + j * chh, cw + 0.6, chh + 0.6); }
        text(ctx, lab, x0 + pw / 2, 16, c.ink, 10, "center"); });
      const order = [...P].map((p, i) => ({ i, z: p.z })).sort((a, b) => a.z - b.z).map((o) => ["red", "blue", "green"][o.i]);
      text(ctx, "front to back now: " + order.join(", "), gap, h - 24, c.mut, 11);
      text(ctx, "depths: " + P.map((p) => p.z.toFixed(0)).join(", ") + " m, alpha 0.6 each", gap, h - 8, c.mut, 10);
    }, extra(bar, refresh) { const b = btn(bar, "Weight off", () => { useWeight = !useWeight; b.textContent = useWeight ? "Weight off" : "Weight on"; refresh(); }); } };
  return run(el, d, animated);
};
