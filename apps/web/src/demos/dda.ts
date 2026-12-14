import { run, C, text, type Demo } from "./kit.ts";
import { ddaTrace, ddaDir, DDA_GRID } from "../../../../packages/core/src/demostate.ts";
// Steps a ray through a grid with the Amanatides-Woo rule. Drag to aim the ray. The walk itself is shared with the
// demo-state description, so a copied state describes exactly what is drawn.
export default (el: HTMLElement, animated: boolean) => {
  const N = DDA_GRID.cols, M = DDA_GRID.rows; const [ox, oy] = DDA_GRID.origin; let [dx, dy] = (() => { const L = Math.hypot(1, 0.42); return [1 / L, 0.42 / L]; })(); const solid = new Set(DDA_GRID.solid);
  let path: { c: [number, number]; t: number; axis: string }[] = [];
  const trace = () => { path = ddaTrace(ox, oy, dx, dy); };
  trace();
  const d: Demo = { frames: 24, fps: 4, aspect: 0.62, caption: "Ray stepping through a grid; drag to aim", render(ctx, w, h, k) {
    const c = C(), s = Math.min((w - 20) / N, (h - 40) / M), x0 = (w - s * N) / 2, y0 = 8; const X = (x: number) => x0 + x * s, Y = (y: number) => y0 + (M - y) * s;
    ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = c.line; ctx.lineWidth = 1;
    for (const k2 of solid) { const [a, b] = k2.split(",").map(Number); ctx.fillStyle = c.a3; ctx.globalAlpha = .55; ctx.fillRect(X(a) + 1, Y(b + 1) + 1, s - 2, s - 2); ctx.globalAlpha = 1; }
    const n = Math.min(path.length, k + 1);
    for (let i = 0; i < n; i++) { const [a, b] = path[i].c; ctx.fillStyle = i === n - 1 ? c.a2 : c.a1; ctx.globalAlpha = i === n - 1 ? .55 : .25; ctx.fillRect(X(a) + 2, Y(b + 1) + 2, s - 4, s - 4); ctx.globalAlpha = 1; }
    for (let i = 0; i <= N; i++) { ctx.beginPath(); ctx.moveTo(X(i), Y(0)); ctx.lineTo(X(i), Y(M)); ctx.stroke(); } for (let j = 0; j <= M; j++) { ctx.beginPath(); ctx.moveTo(X(0), Y(j)); ctx.lineTo(X(N), Y(j)); ctx.stroke(); }
    ctx.strokeStyle = c.a2; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(X(ox), Y(oy)); ctx.lineTo(X(ox + dx * 30), Y(oy + dy * 30)); ctx.stroke();
    for (let i = 1; i < n; i++) { const t = path[i].t; ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(X(ox + dx * t), Y(oy + dy * t), 3.5, 0, 7); ctx.fill(); }
    ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(X(ox), Y(oy), 6, 0, 7); ctx.fill();
    const last = path[n - 1]; text(ctx, "step " + (n - 1) + "  cell (" + last.c.join(",") + ")" + (last.axis !== "-" ? "  crossed " + last.axis + " at t=" + last.t.toFixed(2) : "") + (solid.has(last.c.join(",")) ? "  HIT" : ""), 10, h - 10, c.ink, 13);
  }, pointer(px, py, kind) { if (kind === "up") return false; const el2 = el.querySelector("canvas")!; const w = el2.clientWidth, h = el2.clientHeight; const s = Math.min((w - 20) / N, (h - 40) / M), x0 = (w - s * N) / 2; const gx = (px - x0) / s - ox, gy = (M - (py - 8) / s) - oy; const L = Math.hypot(gx, gy); if (L < 0.3) return false; dx = gx / L; dy = gy / L; trace(); return true; },
    state: { demo: "dda", get: () => ({ angle: Math.round(Math.atan2(dy, dx) * 1800 / Math.PI) / 10 }), set: (p) => { [dx, dy] = ddaDir(p.angle); trace(); } } };
  return run(el, d, animated);
};