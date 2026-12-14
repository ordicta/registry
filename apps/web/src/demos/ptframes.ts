import { run, C, text, btn, type Demo } from "./kit.ts";
// Parallel transport frames as in three.js Curve.computeFrenetFrames (MIT): unit tangents at evenly spaced points, a
// first normal from the axis where the first tangent is smallest, then each normal rotated by the angle between
// neighbouring tangents about their cross product, B = T x N; closed curves spread the leftover twist evenly.
// For comparison, "Frenet" takes N from the curve's bending (finite differences), which flips at inflections.
// The frames sweep a flat ribbon (along B) so any twist or flip is easy to see.
type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V): V => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const rot = (v: V, ax: V, th: number): V => { const c = Math.cos(th), s = Math.sin(th), d = dot(ax, v), x = cross(ax, v); return [v[0] * c + x[0] * s + ax[0] * d * (1 - c), v[1] * c + x[1] * s + ax[1] * d * (1 - c), v[2] * c + x[2] * s + ax[2] * d * (1 - c)]; };
export function transport(T: V[], closed: boolean) {
  const n = T.length - 1, t0 = T[0]; let min = Infinity, ax: V = [1, 0, 0]; const a = t0.map(Math.abs);
  if (a[0] <= min) { min = a[0]; ax = [1, 0, 0]; } if (a[1] <= min) { min = a[1]; ax = [0, 1, 0]; } if (a[2] <= min) ax = [0, 0, 1];
  const v = norm(cross(t0, ax)); const N: V[] = [cross(t0, v)], B: V[] = [cross(t0, N[0])];
  for (let i = 1; i <= n; i++) { let ni = N[i - 1]; const c = cross(T[i - 1], T[i]); if (Math.hypot(...c) > Number.EPSILON) ni = rot(ni, norm(c), Math.acos(Math.max(-1, Math.min(1, dot(T[i - 1], T[i]))))); N.push(ni); B.push(cross(T[i], ni)); }
  if (closed) { let th = Math.acos(Math.max(-1, Math.min(1, dot(N[0], N[n])))) / n; if (dot(T[0], cross(N[0], N[n])) > 0) th = -th; for (let i = 1; i <= n; i++) { N[i] = rot(N[i], T[i], th * i); B[i] = cross(T[i], N[i]); } }
  return { N, B };
}
const knot = (t: number): V => { const a = t * Math.PI * 2; return [0.4 * (Math.sin(a) + 2 * Math.sin(2 * a)), 0.4 * (Math.cos(a) - 2 * Math.cos(2 * a)), -0.4 * Math.sin(3 * a)]; };
const wave = (t: number): V => { const x = -1.6 + 3.2 * t; return [x, 0.55 * Math.sin(x * 2.4), 0.15 * Math.sin(x * 1.3)]; };
export default (el: HTMLElement, animated: boolean) => {
  const F = 480, n = 128; let curve: "knot" | "wave" = "knot", method: "transport" | "frenet" = "transport", fix = true;
  let P: V[] = [], T: V[] = [], N: V[] = [], B: V[] = []; let endAngle = 0;
  const build = () => { const f = curve === "knot" ? knot : wave; P = []; T = []; for (let i = 0; i <= n; i++) { const t = i / n; P.push(f(t)); T.push(norm(sub(f(Math.min(1, t + 1e-4)), f(Math.max(0, t - 1e-4))))); }
    if (method === "transport") { const r = transport(T, curve === "knot" && fix); N = r.N; B = r.B; }
    else { N = []; B = []; for (let i = 0; i <= n; i++) { const t = i / n, e = 2e-3, f0 = f(Math.max(0, t - e)), f1 = f(t), f2 = f(Math.min(1, t + e)); let k = [f0[0] - 2 * f1[0] + f2[0], f0[1] - 2 * f1[1] + f2[1], f0[2] - 2 * f1[2] + f2[2]] as V; k = norm(sub(k, T[i].map((x) => x * dot(k, T[i])) as V)); N.push(k); B.push(cross(T[i], k)); } }
    endAngle = (Math.acos(Math.max(-1, Math.min(1, dot(N[0], N[n])))) * 180) / Math.PI; };
  build();
  const d: Demo = { frames: F, fps: 30, aspect: 0.95, caption: "A flat ribbon swept along a trefoil knot or a wave, using parallel transport frames or Frenet frames. Transport frames turn only as much as the curve does; Frenet frames flip where the wave changes its bend, and an uncorrected closed knot shows a seam", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const yaw = (k / F) * Math.PI * 2, cy = Math.cos(yaw), sy = Math.sin(yaw), tilt = 0.45; const S = Math.min(w, h) * (curve === "knot" ? 0.3 : 0.27), ox = w / 2, oy = h * 0.42;
      const pr = (p: V): [number, number, number] => { const x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy; const y2 = p[1] * Math.cos(tilt) - z * Math.sin(tilt), z2 = p[1] * Math.sin(tilt) + z * Math.cos(tilt); return [ox + x * S, oy - y2 * S, z2]; };
      const wd = 0.14; const quads: { z: number; pts: [number, number][]; shade: number; i: number }[] = [];
      for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1]; const e0 = [0, 1, 2].map((j) => B[i][j] * wd) as V, e1 = [0, 1, 2].map((j) => B[i + 1][j] * wd) as V;
        const q = [pr([a[0] + e0[0], a[1] + e0[1], a[2] + e0[2]]), pr([b[0] + e1[0], b[1] + e1[1], b[2] + e1[2]]), pr([b[0] - e1[0], b[1] - e1[1], b[2] - e1[2]]), pr([a[0] - e0[0], a[1] - e0[1], a[2] - e0[2]])];
        const nv = N[i]; const nz = nv[0] * -sy + nv[2] * cy; quads.push({ z: (q[0][2] + q[2][2]) / 2, pts: q.map((p) => [p[0], p[1]] as [number, number]), shade: Math.abs(nz) * 0.6 + 0.4, i }); }
      quads.sort((p, q) => p.z - q.z);
      for (const qd of quads) { ctx.beginPath(); qd.pts.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); const odd = Math.floor(qd.i / 4) % 2; ctx.globalAlpha = 0.35 + 0.6 * qd.shade; ctx.fillStyle = odd ? c.a1 : c.a3; ctx.fill(); }
      ctx.globalAlpha = 1; const mk = Math.floor((k / F) * n * 2) % (n + 1);
      for (let i = 0; i <= n; i += 8) { const [x, y] = pr(P[i]), [x2, y2] = pr([P[i][0] + N[i][0] * 0.32, P[i][1] + N[i][1] * 0.32, P[i][2] + N[i][2] * 0.32]); ctx.strokeStyle = i === 0 || i === n ? c.ink : c.a2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); }
      { const [x, y] = pr(P[mk]); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(x, y, 4, 0, 6.283); ctx.fill(); }
      text(ctx, (curve === "knot" ? "trefoil knot" : "wave") + ", " + (method === "transport" ? "parallel transport" : "Frenet frames") + (curve === "knot" && method === "transport" ? (fix ? ", closed fix on" : ", closed fix off") : ""), 10, 18, c.ink, 12);
      text(ctx, "orange = normal N every 8 steps; ribbon lies along B", 10, h - 30, c.mut, 10);
      text(ctx, "angle between first and last normal: " + endAngle.toFixed(1) + " degrees", 10, h - 12, curve === "knot" && endAngle > 1 ? c.a2 : c.mut, 11);
    }, extra(bar, refresh) {
      const b1 = btn(bar, "Wave", () => { curve = curve === "knot" ? "wave" : "knot"; b1.textContent = curve === "knot" ? "Wave" : "Knot"; build(); refresh(); });
      const b2 = btn(bar, "Frenet", () => { method = method === "transport" ? "frenet" : "transport"; b2.textContent = method === "transport" ? "Frenet" : "Transport"; build(); refresh(); });
      const b3 = btn(bar, "Closed fix off", () => { fix = !fix; b3.textContent = fix ? "Closed fix off" : "Closed fix on"; build(); refresh(); }); } };
  return run(el, d, animated);
};
