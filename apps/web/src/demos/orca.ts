import { run, C, text, slider, btn, rng, type Demo } from "./kit.ts";
// ORCA, ported from RVO2's Agent.cc (agent-agent part, no static obstacles). Each step, for every neighbour within
// range (nearest first, up to 10), build the velocity-obstacle cone for the time horizon, find u (the shortest way out
// of it for the current relative velocity) and keep the half-plane through v + u/2 facing along u. Then pick the
// velocity closest to the preferred one inside all half-planes and the max-speed circle (linear programs 1 and 2); if
// none fits, linear program 3 picks the one that breaks the worst half-plane least. Agents start on a circle and each
// heads for the opposite point. "Avoidance: off" just uses the preferred velocity, so the agents pass through each other.
type V = [number, number]; type Line = { p: V; d: V };
const det = (a: V, b: V) => a[0] * b[1] - a[1] * b[0], dotp = (a: V, b: V) => a[0] * b[0] + a[1] * b[1], EPS = 1e-5;
function lp1(L: Line[], no: number, r: number, opt: V, dirOpt: boolean, res: V) {
  const l = L[no]; const dp = dotp(l.p, l.d), disc = dp * dp + r * r - dotp(l.p, l.p); if (disc < 0) return false;
  const sq = Math.sqrt(disc); let tl = -dp - sq, tr = -dp + sq;
  for (let i = 0; i < no; i++) { const den = det(l.d, L[i].d), num = det(L[i].d, [l.p[0] - L[i].p[0], l.p[1] - L[i].p[1]]); if (Math.abs(den) <= EPS) { if (num < 0) return false; continue; } const t = num / den; if (den >= 0) tr = Math.min(tr, t); else tl = Math.max(tl, t); if (tl > tr) return false; }
  let t: number; if (dirOpt) t = dotp(opt, l.d) > 0 ? tr : tl; else { t = dotp(l.d, [opt[0] - l.p[0], opt[1] - l.p[1]]); t = t < tl ? tl : t > tr ? tr : t; }
  res[0] = l.p[0] + t * l.d[0]; res[1] = l.p[1] + t * l.d[1]; return true;
}
function lp2(L: Line[], r: number, opt: V, dirOpt: boolean, res: V) {
  if (dirOpt) { res[0] = opt[0] * r; res[1] = opt[1] * r; } else if (dotp(opt, opt) > r * r) { const n = Math.hypot(opt[0], opt[1]); res[0] = (opt[0] / n) * r; res[1] = (opt[1] / n) * r; } else { res[0] = opt[0]; res[1] = opt[1]; }
  for (let i = 0; i < L.length; i++) if (det(L[i].d, [L[i].p[0] - res[0], L[i].p[1] - res[1]]) > 0) { const tmp: V = [res[0], res[1]]; if (!lp1(L, i, r, opt, dirOpt, res)) { res[0] = tmp[0]; res[1] = tmp[1]; return i; } }
  return L.length;
}
function lp3(L: Line[], begin: number, r: number, res: V) {
  let dist = 0;
  for (let i = begin; i < L.length; i++) { const li = L[i]; if (det(li.d, [li.p[0] - res[0], li.p[1] - res[1]]) > dist) { const proj: Line[] = [];
      for (let j = 0; j < i; j++) { const lj = L[j]; const dt = det(li.d, lj.d); let p: V; if (Math.abs(dt) <= EPS) { if (dotp(li.d, lj.d) > 0) continue; p = [0.5 * (li.p[0] + lj.p[0]), 0.5 * (li.p[1] + lj.p[1])]; } else { const s = det(lj.d, [li.p[0] - lj.p[0], li.p[1] - lj.p[1]]) / dt; p = [li.p[0] + s * li.d[0], li.p[1] + s * li.d[1]]; }
        const dd: V = [lj.d[0] - li.d[0], lj.d[1] - li.d[1]], n = Math.hypot(dd[0], dd[1]); proj.push({ p, d: [dd[0] / n, dd[1] / n] }); }
      const tmp: V = [res[0], res[1]]; if (lp2(proj, r, [-li.d[1], li.d[0]], true, res) < proj.length) { res[0] = tmp[0]; res[1] = tmp[1]; }
      dist = det(li.d, [li.p[0] - res[0], li.p[1] - res[1]]); } }
}
export type Agent = { p: V; v: V; pref: V; r: number; vmax: number };
export function step(A: Agent[], dt: number, tau: number, range: number, maxN = 10) {
  const nv: V[] = A.map((a, i) => { const nb = A.map((b, j) => ({ j, d2: (b.p[0] - a.p[0]) ** 2 + (b.p[1] - a.p[1]) ** 2 })).filter((o) => o.j !== i && o.d2 < range * range).sort((x, y) => x.d2 - y.d2).slice(0, maxN);
    const L: Line[] = [];
    for (const { j } of nb) { const b = A[j]; const rp: V = [b.p[0] - a.p[0], b.p[1] - a.p[1]], rv: V = [a.v[0] - b.v[0], a.v[1] - b.v[1]], d2 = dotp(rp, rp), R = a.r + b.r, R2 = R * R; let d: V, u: V;
      if (d2 > R2) { const w: V = [rv[0] - rp[0] / tau, rv[1] - rp[1] / tau], wl2 = dotp(w, w), d1 = dotp(w, rp);
        if (d1 < 0 && d1 * d1 > R2 * wl2) { const wl = Math.sqrt(wl2), uw: V = [w[0] / wl, w[1] / wl]; d = [uw[1], -uw[0]]; u = [(R / tau - wl) * uw[0], (R / tau - wl) * uw[1]]; }
        else { const leg = Math.sqrt(d2 - R2); if (det(rp, w) > 0) d = [(rp[0] * leg - rp[1] * R) / d2, (rp[0] * R + rp[1] * leg) / d2]; else d = [-(rp[0] * leg + rp[1] * R) / d2, -(-rp[0] * R + rp[1] * leg) / d2]; const s = dotp(rv, d); u = [s * d[0] - rv[0], s * d[1] - rv[1]]; } }
      else { const w: V = [rv[0] - rp[0] / dt, rv[1] - rp[1] / dt], wl = Math.hypot(w[0], w[1]), uw: V = [w[0] / wl, w[1] / wl]; d = [uw[1], -uw[0]]; u = [(R / dt - wl) * uw[0], (R / dt - wl) * uw[1]]; }
      L.push({ p: [a.v[0] + 0.5 * u[0], a.v[1] + 0.5 * u[1]], d }); }
    const res: V = [0, 0]; const fail = lp2(L, a.vmax, a.pref, false, res); if (fail < L.length) lp3(L, fail, a.vmax, res); return res; });
  A.forEach((a, i) => { a.v = nv[i]; a.p = [a.p[0] + a.v[0] * dt, a.p[1] + a.v[1] * dt]; });
}
export default (el: HTMLElement, animated: boolean) => {
  const RAD = 10, DT = 0.1, TAU = 2, F = 260; let n = 10, seed = 3, avoid = true; let ab: HTMLButtonElement | null = null;
  type Fr = { p: V[]; minD: number; arrived: number }; let frames: Fr[] = []; let goals: V[] = [];
  const build = () => { const R = rng(seed); const A: Agent[] = []; goals = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + (R() - 0.5) * 0.08; A.push({ p: [RAD * Math.cos(a), RAD * Math.sin(a)], v: [0, 0], pref: [0, 0], r: 0.7 + R() * 0.3, vmax: 2 }); goals.push([-RAD * Math.cos(a), -RAD * Math.sin(a)]); }
    frames = []; let minD = Infinity;
    for (let f = 0; f < F; f++) { let arrived = 0; A.forEach((a, i) => { const g: V = [goals[i][0] - a.p[0], goals[i][1] - a.p[1]], l = Math.hypot(g[0], g[1]); if (l < 0.3) { a.pref = [0, 0]; arrived++; } else { const s = Math.min(a.vmax, l / DT) / l; a.pref = [g[0] * s, g[1] * s]; } });
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) minD = Math.min(minD, Math.hypot(A[i].p[0] - A[j].p[0], A[i].p[1] - A[j].p[1]) - A[i].r - A[j].r);
      frames.push({ p: A.map((a) => [a.p[0], a.p[1]] as V), minD, arrived });
      if (avoid) step(A, DT, TAU, 8); else A.forEach((a) => { a.v = a.pref; a.p = [a.p[0] + a.v[0] * DT, a.p[1] + a.v[1] * DT]; }); }
    radii = A.map((a) => a.r); };
  let radii: number[] = []; build();
  const d: Demo = { frames: F, fps: 30, aspect: 0.8, caption: "Agents on a circle all head for the opposite side at once; each picks a velocity that keeps clear of the others, sharing the avoiding half each", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const S = Math.min(w, h - 60) / (2 * RAD + 3), cx = w / 2, cy = 26 + (h - 60) / 2; const X = (p: V) => cx + p[0] * S, Y = (p: V) => cy - p[1] * S;
      const hues = [c.a1, c.a2, c.a3, "#6fd36a", "#ff6fa8", "#facc15", "#38bdf8", "#f97316"]; const fr = frames[k];
      for (let i = 0; i < n; i++) { ctx.strokeStyle = hues[i % hues.length]; ctx.globalAlpha = 0.45; ctx.lineWidth = 1.5; ctx.beginPath(); for (let f = 0; f <= k; f += 2) { const p = frames[f].p[i]; f ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)); } ctx.stroke();
        ctx.globalAlpha = 0.6; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.arc(X(goals[i]), Y(goals[i]), 4, 0, 6.283); ctx.stroke(); ctx.setLineDash([]); }
      ctx.globalAlpha = 1; for (let i = 0; i < n; i++) { const p = fr.p[i]; ctx.fillStyle = hues[i % hues.length]; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(X(p), Y(p), radii[i] * S, 0, 6.283); ctx.fill(); }
      ctx.globalAlpha = 1; const overlap = fr.minD < -0.01;
      text(ctx, "t = " + (k * DT).toFixed(1) + " s, " + fr.arrived + " of " + n + " home", 12, 16, c.ink, 11);
      text(ctx, "closest gap so far: " + fr.minD.toFixed(2) + (overlap ? " (overlapping)" : ""), 12, h - 28, overlap ? c.a2 : c.mut, 10);
      text(ctx, avoid ? "ORCA: half-planes per neighbour, horizon 2 s, step 0.1 s" : "avoidance off: straight at the goal", 12, h - 13, c.mut, 10); },
    extra(bar, refresh) { btn(bar, "New start", () => { seed++; build(); refresh(); }); ab = btn(bar, "Avoidance: on", () => { avoid = !avoid; if (ab) ab.textContent = "Avoidance: " + (avoid ? "on" : "off"); build(); refresh(); }); slider(bar, "agents", 2, 16, 1, n, (v) => { n = v; build(); refresh(); }); } };
  return run(el, d, animated);
};
