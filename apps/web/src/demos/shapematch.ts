import { run, C, text, slider, type Demo } from "./kit.ts";
// Shape matching following PositionBasedDynamics (MIT), in 2D with one cluster: each step integrates gravity, then finds
// the centre of mass and the best-fit rotation of the rest shape (the rotation part of A = sum w p q^T), and moves every
// particle (goal - x) x stiffness towards c + R q. Ground contact is a simple position clamp with friction. The run is
// precomputed for the chosen stiffness so scrubbing is exact.
type V = [number, number];
export function simulate(stiff: number, frames: number) { const rest: V[] = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) rest.push([i * 0.5 - 1, j * 0.5 - 0.75]);
  const n = rest.length; const th0 = 0.35; let x: V[] = rest.map(([a, b]) => [Math.cos(th0) * a - Math.sin(th0) * b - 0.3, Math.sin(th0) * a + Math.cos(th0) * b + 3.2]); let v: V[] = rest.map(() => [0, 0]);
  const c0: V = [rest.reduce((s, p) => s + p[0], 0) / n, rest.reduce((s, p) => s + p[1], 0) / n]; const q = rest.map((p) => [p[0] - c0[0], p[1] - c0[1]] as V);
  const out: { x: V[]; goals: V[]; th: number }[] = []; const dt = 1 / 60, sub = 2;
  for (let f = 0; f < frames; f++) { let goals: V[] = []; let th = 0;
    for (let s = 0; s < sub; s++) { const h = dt / sub; const xp: V[] = x.map((p, i) => { const vy = v[i][1] - 9.8 * h; return [p[0] + v[i][0] * h, p[1] + vy * h]; });
      const c: V = [xp.reduce((s2, p) => s2 + p[0], 0) / n, xp.reduce((s2, p) => s2 + p[1], 0) / n]; let a = 0, b = 0, cc = 0, d = 0;
      for (let i = 0; i < n; i++) { const p = [xp[i][0] - c[0], xp[i][1] - c[1]]; a += p[0] * q[i][0]; b += p[0] * q[i][1]; cc += p[1] * q[i][0]; d += p[1] * q[i][1]; }
      th = Math.atan2(cc - b, a + d); const cs = Math.cos(th), sn = Math.sin(th); goals = q.map((r) => [c[0] + cs * r[0] - sn * r[1], c[1] + sn * r[0] + cs * r[1]]);
      for (let i = 0; i < n; i++) { xp[i][0] += (goals[i][0] - xp[i][0]) * stiff; xp[i][1] += (goals[i][1] - xp[i][1]) * stiff; if (xp[i][1] < 0) { xp[i][1] = 0; xp[i][0] = x[i][0] + (xp[i][0] - x[i][0]) * 0.15; } }
      v = xp.map((p, i) => [(p[0] - x[i][0]) / h, (p[1] - x[i][1]) / h]); x = xp; }
    out.push({ x: x.map((p) => [...p] as V), goals, th }); }
  return out; }
export default (el: HTMLElement, animated: boolean) => {
  let stiff = 0.2; const N = 240; let log = simulate(stiff, N); const bounds = () => { let a = Infinity, b = -Infinity; for (const f of log) for (const p of f.x) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); } return [a, b]; }; let bx = bounds();
  const d: Demo = { frames: N, fps: 30, aspect: 0.66, caption: "Shape matching: a 5 by 4 grid of particles falls, hits the ground and squashes; every step the best-fit rotated rest shape (hollow circles) is computed and each particle is pulled part of the way back to it, so the block wobbles and recovers. The slider sets the stiffness.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const e = log[k]; const s = Math.min((w - 16) / (bx[1] - bx[0] + 0.6), (h - 40) / 4.6); const gx = 8 + (0.3 - bx[0]) * s, gy = h - 26; const X = (p: V): V => [gx + p[0] * s, gy - p[1] * s];
      ctx.strokeStyle = c.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(8, gy); ctx.lineTo(w - 8, gy); ctx.stroke();
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const a = X(e.x[j * 5 + i]); if (i < 4) { const b = X(e.x[j * 5 + i + 1]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } if (j < 3) { const b = X(e.x[(j + 1) * 5 + i]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
      ctx.strokeStyle = c.a2; ctx.lineWidth = 1.2; for (const g of e.goals) { const p = X(g); ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, 7); ctx.stroke(); }
      ctx.fillStyle = c.a1; for (const p0 of e.x) { const p = X(p0); ctx.beginPath(); ctx.arc(p[0], p[1], 3.5, 0, 7); ctx.fill(); }
      text(ctx, "stiffness " + stiff + ", fitted rotation " + ((e.th * 180) / Math.PI).toFixed(0) + " degrees", 8, 16, c.ink, 12);
      text(ctx, "blue: particles; orange rings: goals (rest shape turned and moved onto the centre)", 8, h - 8, c.mut, 11); },
    extra(bar, refresh) { slider(bar, "stiffness", 0.02, 1, 0.02, stiff, (v) => { stiff = v; log = simulate(stiff, N); bx = bounds(); refresh(); }); } };
  return run(el, d, animated);
};
