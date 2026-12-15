import { run, C, text, btn, slider, type Demo } from "./kit.ts";
// Ballistic firing solution after lib_fts solve_ballistic_arc (code/fts_ballistic_trajectory.cs, public domain): D = v^4 - g(g x^2 + 2 y v^2);
// no solution when D < 0, otherwise low and high angles atan2(v^2 -/+ sqrt(D), g x). The target wanders; a shell flies along the chosen arc.
// Drag to place the target. Units are metres with g = 9.81.
export function solve(v: number, g: number, x: number, y: number): number[] { const D = v ** 4 - g * (g * x * x + 2 * y * v * v); if (D < 0) return []; const r = Math.sqrt(D); const lo = Math.atan2(v * v - r, g * x), hi = Math.atan2(v * v + r, g * x); return lo === hi ? [lo] : [lo, hi]; }
export default (el: HTMLElement, animated: boolean) => {
  const N = 360, G = 9.81; let v = 12, high = false, drag: [number, number] | null = null, W = 400, H = 240;
  const d: Demo = { frames: N, fps: 30, aspect: 0.6, caption: "A launcher on the left aims at a target that wanders across the field. Each frame the still-target formula gives zero, one or two launch angles: the flat low arc (blue) and the tall high arc (orange). When the square-root term goes negative the target is out of reach and no arc is drawn. A shell flies along the chosen arc. Change the launch speed, switch arcs, or drag to place the target.",
    render(ctx, w, h, k) { W = w; H = h; const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = (w - 30) / 22; const ox = 16, oy = h - 24; const toPx = (x: number, y: number): [number, number] => [ox + x * s, oy - y * s];
      ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(0, oy + 0.5); ctx.lineTo(w, oy + 0.5); ctx.stroke();
      // reach envelope
      ctx.setLineDash([3, 4]); ctx.strokeStyle = c.mut; ctx.beginPath(); let first = true; for (let i = 0; i <= 80; i++) { const x = (i / 80) * 22; const y = (v * v) / (2 * G) - (G * x * x) / (2 * v * v); if (y < -0.5) break; const [px, py] = toPx(x, y); if (first) { ctx.moveTo(px, py); first = false; } else ctx.lineTo(px, py); } ctx.stroke(); ctx.setLineDash([]);
      const ph = (k / N) * Math.PI * 2; const T: [number, number] = drag ?? [11 + 8 * Math.sin(ph), 2.5 + 2.5 * Math.sin(ph * 2 + 1)];
      const sols = solve(v, G, T[0], T[1]); const cols = [c.a1, c.a2];
      sols.forEach((a, i) => { const vx = v * Math.cos(a), vy = v * Math.sin(a); const tt = T[0] / vx; ctx.strokeStyle = cols[i]; ctx.lineWidth = i === (high ? 1 : 0) ? 2.4 : 1.2; ctx.beginPath(); for (let j = 0; j <= 50; j++) { const t = (tt * j) / 50; const [px, py] = toPx(vx * t, vy * t - 0.5 * G * t * t); if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); } ctx.stroke(); });
      ctx.lineWidth = 1; const pick = sols.length ? sols[Math.min(sols.length - 1, high ? 1 : 0)] : null;
      if (pick !== null) { const vx = v * Math.cos(pick), vy = v * Math.sin(pick); const tt = T[0] / vx; const f = ((k * 3) % 90) / 90; const t = tt * f; const [px, py] = toPx(vx * t, vy * t - 0.5 * G * t * t); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill(); }
      const [lx, ly] = toPx(0, 0); ctx.fillStyle = c.a3; ctx.fillRect(lx - 6, ly - 8, 12, 8); const [tx, ty] = toPx(T[0], T[1]); ctx.strokeStyle = c.a2; ctx.beginPath(); ctx.arc(tx, ty, 7, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(tx, ty, 2, 0, Math.PI * 2); ctx.stroke();
      const D = v ** 4 - G * (G * T[0] * T[0] + 2 * T[1] * v * v);
      text(ctx, "x " + T[0].toFixed(1) + " m, y " + T[1].toFixed(1) + " m, D = " + D.toFixed(0), 8, 16, c.ink, 11);
      text(ctx, sols.length ? "angles: " + sols.map((a) => ((a * 180) / Math.PI).toFixed(1) + " deg").join(" and ") : "D < 0: out of reach, no solution", 8, 32, sols.length ? c.mut : c.a2, 11); },
    pointer(x, y, kind) { if (kind === "up") return false; const s = (W - 30) / 22; drag = [Math.max(0.5, (x - 16) / s), Math.max(-1, (H - 24 - y) / s)]; return true; },
    extra(bar, refresh) { slider(bar, "Speed m/s", 8, 16, 0.5, v, (q) => { v = q; refresh(); }); const b = btn(bar, "Arc: low", () => { high = !high; b.textContent = "Arc: " + (high ? "high" : "low"); refresh(); }); btn(bar, "Let target wander", () => { drag = null; refresh(); }); } };
  return run(el, d, animated);
};
