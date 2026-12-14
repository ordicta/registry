import { define, backdrop, tag, pixels, vignette, glowLine, dot, pal } from "../../../packages/visuals/src/kit.ts";
// ORCA run for real: the same port of RVO2's agent-agent step as the demo (half-planes per neighbour, linear
// programs 1 to 3). Twenty agents of mixed size start evenly around a circle of radius 10 with a tiny seeded jitter,
// each heading for the opposite point at up to 2 units/s, time horizon 2 s, step 0.1 s, neighbours within 8. The whole
// run is simulated in setup; the picture shows every agent's full trail and the agents part-way through the crossing.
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
type Agent = { p: V; v: V; pref: V; r: number; vmax: number };
function step(A: Agent[], dt: number, tau: number, range: number, maxN = 10) {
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
const N = 20, RAD = 10, DT = 0.1, STEPS = 260;
export default define<{ tr: V[][]; r: number[]; minGap: number; home: number }>({ domain: "ai", seed: 7, params: { agents: N, horizon_s: 2, step_s: 0.1, max_speed: 2, steps: STEPS }, illustrative: false, animated: false, stillAt: 0.5,
  alt: "Twenty coloured discs that started evenly around a large circle, each drawn with the full trail of its journey to the opposite side. The trails run from the rim towards the far side and bend around one another near the middle, where the agents give way to each other. The discs are drawn part-way through the crossing, crowded near the centre, and a label gives the closest gap over the run, a sliver of overlap at the densest moment.",
  setup(rand) { const A: Agent[] = [], G: V[] = []; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 + (rand() - 0.5) * 0.06; A.push({ p: [RAD * Math.cos(a), RAD * Math.sin(a)], v: [0, 0], pref: [0, 0], r: 0.55 + rand() * 0.3, vmax: 2 }); G.push([-RAD * Math.cos(a), -RAD * Math.sin(a)]); }
    const tr: V[][] = A.map((a) => [[a.p[0], a.p[1]]]); let minGap = Infinity, home = 0;
    for (let s = 0; s < STEPS; s++) { A.forEach((a, i) => { const g: V = [G[i][0] - a.p[0], G[i][1] - a.p[1]], l = Math.hypot(g[0], g[1]); if (l < 0.3) a.pref = [0, 0]; else { const k = Math.min(a.vmax, l / DT) / l; a.pref = [g[0] * k, g[1] * k]; } });
      step(A, DT, 2, 8); A.forEach((a, i) => tr[i].push([a.p[0], a.p[1]])); for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) minGap = Math.min(minGap, Math.hypot(A[i].p[0] - A[j].p[0], A[i].p[1] - A[j].p[1]) - A[i].r - A[j].r); }
    A.forEach((a, i) => { if (Math.hypot(G[i][0] - a.p[0], G[i][1] - a.p[1]) < 0.5) home++; });
    return { tr, r: A.map((a) => a.r), minGap, home }; },
  draw(g, s) { backdrop(g, "ai"); const { ctx } = g; const S = 15.5, cx = 320, cy = 186; const X = (p: V): [number, number] => [cx + p[0] * S, cy - p[1] * S]; const p = pal("ai");
    const hues = ["#5cc8ff", "#ffb454", "#9a7cff", "#6fd36a", "#ff6fa8", "#facc15", "#38bdf8", "#f97316", "#a3e635", "#f472b6"];
    s.tr.forEach((t, i) => { ctx.globalAlpha = 0.55; glowLine(ctx, t.map(X), hues[i % hues.length], 1.6, 6); }); ctx.globalAlpha = 1;
    const at = Math.round(s.tr[0].length * 0.42); s.tr.forEach((t, i) => { const [x, y] = X(t[at]); ctx.globalAlpha = 0.9; dot(ctx, x, y, s.r[i] * S, hues[i % hues.length], 10); ctx.globalAlpha = 1; });
    vignette(g, 0.4); tag(g, "ORCA, 20 agents swapping sides", 16, 22, { color: p.glow }); tag(g, (s.minGap < 0 ? "deepest overlap over the run " + (-s.minGap).toFixed(2) + " units" : "closest gap over the run " + s.minGap.toFixed(2)) + ", " + s.home + " of 20 home after " + (STEPS * DT).toFixed(0) + " s", 320, 344, { align: "center", size: 10, maxW: 600 }); } });
