import { run, C, text, slider, type Demo } from "./kit.ts";
// Sphere tracing in 2D. The scene is a signed distance function: two circles and a rounded box, merged with the
// polynomial smooth minimum (k sets how far apart shapes start to melt together). A ray leaves the camera and moves
// forward by the distance the function returns, the radius of a circle that touches the nearest surface but cannot
// cross it, until that distance is below epsilon (hit) or the ray passes the far limit (miss), as in glsl-raytrace's
// loop. The ray sweeps a fan of directions; the bar chart counts the steps for every ray in the fan, and rays that
// skim past an edge take many more. Drag on the scene to aim the ray yourself.
const EPS = 0.002, FAR = 3.2, MAXS = 96;
export default (el: HTMLElement, animated: boolean) => {
  let k = 0.12, aim: number | null = null; const cam: [number, number] = [0.08, 0.5]; const FAN = 0.62, NR = 90;
  const sminp = (a: number, b: number, kk: number) => { if (kk <= 0) return Math.min(a, b); const h = Math.min(1, Math.max(0, 0.5 + (0.5 * (b - a)) / kk)); return b + (a - b) * h - kk * h * (1 - h); };
  const sdf = (x: number, y: number) => { const c1 = Math.hypot(x - 0.62, y - 0.36) - 0.13, c2 = Math.hypot(x - 0.74, y - 0.62) - 0.1; const qx = Math.abs(x - 0.95) - 0.07, qy = Math.abs(y - 0.48) - 0.2; const bx = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 0.02; return sminp(sminp(c1, c2, k), bx, k); };
  const trace = (ang: number, keep?: [number, number, number][]) => { const dx = Math.cos(ang), dy = Math.sin(ang); let t = 0; for (let i = 0; i < MAXS; i++) { const x = cam[0] + dx * t, y = cam[1] + dy * t, d = sdf(x, y); keep?.push([x, y, d]); if (d < EPS) return { steps: i + 1, hit: true, t }; t += d; if (t > FAR) return { steps: i + 1, hit: false, t }; } return { steps: MAXS, hit: false, t }; };
  let geo = { x0: 0, y0: 0, S: 1 };
  const d: Demo = { frames: 360, fps: 30, aspect: 1.0, caption: "A ray steps forward by the distance to the nearest surface each time; the chart shows that rays skimming an edge need many more steps", render(ctx, w, h, kf) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const S = Math.min(w - 20, (h - 110) * 1.6), x0 = (w - S) / 2, y0 = 20, SH = S * 0.625; geo = { x0, y0, S };
    const X = (v: number) => x0 + v * S, Y = (v: number) => y0 + (v - 0.5) * S + SH / 2;
    // shapes: shade cells by distance sign
    const G = 64, GHc = 40; for (let j = 0; j < GHc; j++) for (let i = 0; i < G; i++) { const x = (i + 0.5) / G * 1.1, y = 0.5 + ((j + 0.5) / GHc - 0.5) * 0.625 * 1.1; const v = sdf(x, y); if (v < 0) { ctx.fillStyle = c.a3; ctx.globalAlpha = 0.55; } else { ctx.fillStyle = c.line; ctx.globalAlpha = 0.25 * (Math.cos(v * 90) > 0.6 ? 1 : 0); } ctx.fillRect(x0 + (i / G) * S, y0 + (j / GHc) * SH, S / G + 0.5, SH / GHc + 0.5); }
    ctx.globalAlpha = 1;
    const ph = (kf / 360) * Math.PI * 2; const ang = aim ?? Math.sin(ph) * FAN * 0.5; const keep: [number, number, number][] = []; const r = trace(ang, keep);
    ctx.strokeStyle = c.a1; ctx.lineWidth = 1; keep.forEach(([x, y, dd], i) => { if (dd > 0.004) { ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(X(x / 1.1), Y(0.5 + (y - 0.5) / 1.1), (dd / 1.1) * S, 0, 6.283); ctx.stroke(); } ctx.globalAlpha = 1; ctx.fillStyle = i === keep.length - 1 ? c.a2 : c.a1; ctx.beginPath(); ctx.arc(X(x / 1.1), Y(0.5 + (y - 0.5) / 1.1), 2.2, 0, 6.283); ctx.fill(); });
    const end = keep[keep.length - 1]; ctx.strokeStyle = c.a2; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(cam[0] / 1.1), Y(0.5 + (cam[1] - 0.5) / 1.1)); ctx.lineTo(X(end[0] / 1.1), Y(0.5 + (end[1] - 0.5) / 1.1)); ctx.stroke();
    ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(X(cam[0] / 1.1), Y(0.5 + (cam[1] - 0.5) / 1.1), 5, 0, 6.283); ctx.fill();
    text(ctx, (r.hit ? "hit" : "miss") + " after " + r.steps + (r.steps === 1 ? " step" : " steps"), x0, y0 - 6, c.ink, 11);
    const cy = y0 + SH + 18, chH = h - cy - 34; let mx = 1; const counts: number[] = []; for (let i = 0; i < NR; i++) { const a = -FAN / 2 + (i / (NR - 1)) * FAN; const q = trace(a); counts.push(q.hit ? q.steps : -q.steps); mx = Math.max(mx, q.steps); }
    const bw = S / NR; counts.forEach((v, i) => { const hh = (Math.abs(v) / mx) * chH; ctx.fillStyle = v > 0 ? c.a1 : c.mut; ctx.fillRect(x0 + i * bw, cy + chH - hh, Math.max(1, bw - 0.6), hh); });
    const ci = Math.round(((ang + FAN / 2) / FAN) * (NR - 1)); if (ci >= 0 && ci < NR) { ctx.fillStyle = c.a2; ctx.fillRect(x0 + ci * bw - 1, cy - 2, 2, chH + 2); }
    text(ctx, "steps per ray across the fan (grey: missed); most: " + mx, x0, cy + chH + 14, c.mut, 10); text(ctx, "drag on the scene to aim; smooth-min k " + k.toFixed(2), x0, cy + chH + 28, c.mut, 10); },
    pointer(x, y, kind) { const { x0, y0, S } = geo; if (kind === "up") return false; const wx = ((x - x0) / S) * 1.1, wy = 0.5 + ((y - y0 - (S * 0.625) / 2) / S) * 1.1; if (y > y0 + S * 0.625) return false; aim = Math.atan2(wy - cam[1], wx - cam[0]); return true; },
    extra(bar, refresh) { slider(bar, "smooth k", 0, 0.25, 0.01, k, (v) => { k = v; refresh(); }); } };
  return run(el, d, animated);
};
