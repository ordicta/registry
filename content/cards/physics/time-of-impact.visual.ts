import { define, backdrop, tag, vignette, dot, glowLine, pal } from "../../../packages/visuals/src/kit.ts";
// Time of impact run for real with a port of Box2D's b2ComputeTimeOfImpact (closest features at t1 as a separation
// function, deepest point at t2, root find by alternating bisection and false position, advance and repeat) for a
// thin spinning bar crossing a thin wall in a single step. Faint outlines: the bar's motion over the step. Grey:
// start and end poses, which never touch the wall. Purple: each advance. Filled: the pose at the time of impact.
type V = [number, number]; interface Sw { c1: V; c2: V; a1: number; a2: number }
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]], dt = (a: V, b: V) => a[0] * b[0] + a[1] * b[1], nr = (a: V): V => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l]; };
const X = (s: Sw, t: number) => { const q = nr([(1 - t) * Math.cos(s.a1) + t * Math.cos(s.a2), (1 - t) * Math.sin(s.a1) + t * Math.sin(s.a2)]); return { p: [s.c1[0] + (s.c2[0] - s.c1[0]) * t, s.c1[1] + (s.c2[1] - s.c1[1]) * t] as V, c: q[0], s: q[1] }; };
type T = ReturnType<typeof X>; const R = (x: T, v: V): V => [x.c * v[0] - x.s * v[1], x.s * v[0] + x.c * v[1]], IR = (x: T, v: V): V => [x.c * v[0] + x.s * v[1], -x.s * v[0] + x.c * v[1]], TP = (x: T, v: V): V => { const r = R(x, v); return [r[0] + x.p[0], r[1] + x.p[1]]; };
const box = (hx: number, hy: number): V[] => [[-hx, -hy], [hx, -hy], [hx, hy], [-hx, hy]];
const sup = (P: V[], d: V) => P.reduce((bi, p, i) => (dt(p, d) > dt(P[bi], d) ? i : bi), 0);
function closest(A: V[], B: V[]) { let best = { d: Infinity, type: "points", ia: [0], ib: [0], pa: A[0], pb: B[0] };
  const run = (P: V[], Q: V[], own: string) => { for (let i = 0; i < P.length; i++) { const a = P[i], e = sub(P[(i + 1) % P.length], a); for (let j = 0; j < Q.length; j++) { const u = Math.max(0, Math.min(1, dt(sub(Q[j], a), e) / dt(e, e))); const cp: V = [a[0] + e[0] * u, a[1] + e[1] * u]; const d = Math.hypot(Q[j][0] - cp[0], Q[j][1] - cp[1]);
    if (d < best.d - 1e-9) { const ed = u > 1e-6 && u < 1 - 1e-6; const ie = ed ? [i, (i + 1) % P.length] : [u < 0.5 ? i : (i + 1) % P.length]; best = own === "A" ? { d, type: ed ? "faceA" : "points", ia: ie, ib: [j], pa: cp, pb: Q[j] } : { d, type: ed ? "faceB" : "points", ia: [j], ib: ie, pa: Q[j], pb: cp }; } } } };
  run(A, B, "A"); run(B, A, "B"); return best; }
interface S { sw: Sw; wall: V[]; bar: V[]; adv: number[]; hit: number; contact: V; curve: number[] }
export default define<S>({ domain: "physics", seed: 2, params: { spin: 8, slop: 0.005, steps: 1 }, illustrative: true, animated: false,
  alt: "A thin vertical wall stands in the middle. A long thin bar sweeps from the left side to the right side in one physics step while spinning, shown as a fan of faint outlines. Its grey start pose is left of the wall and its grey end pose is right of it, so checking only those two would miss the collision. Purple outlines mark where the time-of-impact search advanced to, and a bright coral bar shows the pose where it first touches the wall, with a white dot at the contact point. A small graph below plots the distance to the wall over the step, dropping to zero at the impact time.",
  setup: () => { const wall = box(0.06, 1.1), bar = box(0.42, 0.06), ws: Sw = { c1: [0, 0], c2: [0, 0], a1: 0, a2: 0 }, sw: Sw = { c1: [-2.2, 1.1], c2: [2.2, 0.6], a1: 0.3, a2: 8.3 };
    const target = 0.005, tol = 0.25 * target; let t1 = 0; const adv: number[] = []; let hit = -1, contact: V = [0, 0];
    const W = (P: V[], x: T) => P.map((p) => TP(x, p));
    for (let it = 0; it < 20 && hit < 0; it++) { const xa = X(ws, t1), xb = X(sw, t1); const cl = closest(W(wall, xa), W(bar, xb)); if (cl.d <= target + tol) { hit = t1; contact = [(cl.pa[0] + cl.pb[0]) / 2, (cl.pa[1] + cl.pb[1]) / 2]; break; } adv.push(t1);
      const type = cl.type; let axis: V, lp: V = [0, 0];
      if (type === "points") axis = nr(sub(TP(xb, bar[cl.ib[0]]), TP(xa, wall[cl.ia[0]]))); else { const P = type === "faceA" ? wall : bar, xs = type === "faceA" ? xa : xb, ox = type === "faceA" ? xb : xa, ii = type === "faceA" ? cl.ia : cl.ib, oth = type === "faceA" ? bar[cl.ib[0]] : wall[cl.ia[0]]; const e = sub(P[ii[1]], P[ii[0]]); axis = nr([e[1], -e[0]]); lp = [(P[ii[0]][0] + P[ii[1]][0]) / 2, (P[ii[0]][1] + P[ii[1]][1]) / 2]; if (dt(sub(TP(ox, oth), TP(xs, lp)), R(xs, axis)) < 0) axis = [-axis[0], -axis[1]]; }
      const sep = (t: number, ia: number, ib: number): [number, number, number] => { const A = X(ws, t), B = X(sw, t);
        if (type === "points") { const a = ia < 0 ? sup(wall, IR(A, axis)) : ia, b = ib < 0 ? sup(bar, IR(B, [-axis[0], -axis[1]])) : ib; return [dt(sub(TP(B, bar[b]), TP(A, wall[a])), axis), a, b]; }
        if (type === "faceA") { const n = R(A, axis); const b = ib < 0 ? sup(bar, IR(B, [-n[0], -n[1]])) : ib; return [dt(sub(TP(B, bar[b]), TP(A, lp)), n), -1, b]; }
        const n = R(B, axis); const a = ia < 0 ? sup(wall, IR(A, [-n[0], -n[1]])) : ia; return [dt(sub(TP(A, wall[a]), TP(B, lp)), n), a, -1]; };
      let t2 = 1, stop = false; for (let push = 0; push < 8; push++) { const [s2, ia, ib] = sep(t2, -1, -1); if (s2 > target + tol) { stop = true; break; } if (s2 > target - tol) { t1 = t2; break; }
        const fix = (t: number) => sep(t, ia, ib)[0]; let s1 = fix(t1);
        if (s1 <= target + tol) { hit = t1; stop = true; break; } let a1 = t1, a2 = t2, sB = s2;
        for (let r = 0; r < 50; r++) { const t = r & 1 ? a1 + ((target - s1) * (a2 - a1)) / (sB - s1) : 0.5 * (a1 + a2); const s = fix(t); if (Math.abs(s - target) < tol) { t2 = t; break; } if (s > target) { a1 = t; s1 = s; } else { a2 = t; sB = s; } } }
      if (stop) break; }
    const curve: number[] = []; for (let i = 0; i <= 100; i++) { const t = i / 100; const A = X(ws, t), B = X(sw, t); const P = W(wall, A), Q = W(bar, B); let ov = true; for (const [M, N] of [[P, Q], [Q, P]]) for (let k = 0; k < 4; k++) { const e = sub(M[(k + 1) % 4], M[k]); const n: V = [e[1], -e[0]]; if (Math.min(...N.map((q) => dt(sub(q, M[k]), n))) > 0) ov = false; } curve.push(ov ? 0 : closest(P, Q).d); }
    return { sw, wall, bar, adv, hit, contact, curve }; },
  draw(g, s) { backdrop(g, "physics"); const { ctx } = g; const p = pal("physics"); const sc = 92, P = (v: V): [number, number] => [320 + v[0] * sc, 150 - v[1] * sc];
    const poly = (pts: V[], x: T, fill: string, stroke: string, w = 1.5) => { ctx.beginPath(); pts.forEach((q, i) => { const r = P(TP(x, q)); i ? ctx.lineTo(...r) : ctx.moveTo(...r); }); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); } };
    for (let i = 0; i <= 40; i++) poly(s.bar, X(s.sw, i / 40), "", "rgba(255,255,255,0.09)", 1);
    poly(s.wall, X({ c1: [0, 0], c2: [0, 0], a1: 0, a2: 0 }, 0), "rgba(200,210,220,0.75)", "", 0);
    poly(s.bar, X(s.sw, 0), "", "rgba(220,225,230,0.8)", 2); poly(s.bar, X(s.sw, 1), "", "rgba(220,225,230,0.8)", 2);
    for (const t of s.adv) poly(s.bar, X(s.sw, t), "", "#b18cff", 2);
    if (s.hit >= 0) { poly(s.bar, X(s.sw, s.hit), p.a, p.glow, 2); const c = P(s.contact); dot(ctx, c[0], c[1], 4, "#ffffff", 10); }
    const gx = 40, gw = 560, gy = 336, gh = 58; ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + gw, gy); ctx.stroke();
    const mx = Math.max(...s.curve); glowLine(ctx, s.curve.map((d, i) => [gx + (i / 100) * gw, gy - (d / mx) * gh]), "#ffb454", 2, 6);
    if (s.hit >= 0) { const x = gx + s.hit * gw; ctx.strokeStyle = p.glow; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, gy - gh - 4); ctx.lineTo(x, gy + 4); ctx.stroke(); }
    for (const t of s.adv) dot(ctx, gx + t * gw, gy - (s.curve[Math.round(t * 100)] / mx) * gh, 3.5, "#b18cff");
    vignette(g, 0.3); tag(g, "time of impact: advance until the shapes just touch", 16, 22, { maxW: 400 }); tag(g, s.hit >= 0 ? "hit at t = " + s.hit.toFixed(3) + " of the step" : "no hit", 624, 22, { align: "right", size: 10, maxW: 200 });
    tag(g, "distance to the wall during the step", gx, gy - gh - 10, { size: 10, maxW: 260 }); } });
