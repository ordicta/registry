import { define, backdrop, tag, vignette, pal, glowLine, dot } from "../../../packages/visuals/src/kit.ts";
// Steering behaviours as in Yuka: force = desired velocity - velocity, capped at maxForce, v += F / m dt, speed clamped.
// Left: seek and arrive start together towards the same flag; seek overshoots and loops, arrive slows and stops.
// Right: a pursuer that aims at the predicted position (distance / (sum of speeds) seconds ahead) against one that
// simply seeks the evader's current position, chasing an evader that moves along a circle.
type V = [number, number];
const len = (a: V) => Math.hypot(a[0], a[1]), scl = (a: V, s: number): V => [a[0] * s, a[1] * s], sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const nrm = (a: V): V => { const l = len(a); return l ? [a[0] / l, a[1] / l] : [0, 0]; };
type Veh = { p: V; v: V; max: number; force: number; path: V[] };
const seek = (o: Veh, t: V): V => sub(scl(nrm(sub(t, o.p)), o.max), o.v);
const arrive = (o: Veh, t: V, dec: number): V => { const d = sub(t, o.p), l = len(d); if (l < 0.01) return scl(o.v, -1); return sub(scl(d, Math.min(l / dec, o.max) / l), o.v); };
const cap = (f: V, m: number): V => (len(f) > m ? scl(f, m / len(f)) : f);
const step = (o: Veh, F: V, dt: number) => { o.v = [o.v[0] + F[0] * dt, o.v[1] + F[1] * dt]; if (len(o.v) > o.max) o.v = scl(o.v, o.max / len(o.v)); o.p = [o.p[0] + o.v[0] * dt, o.p[1] + o.v[1] * dt]; o.path.push([...o.p] as V); };
type S = { sk: Veh; ar: Veh; ev: Veh; pu: Veh; ps: Veh; flag: V; caught: [number, number] };
export default define<S>({ domain: "ai", seed: 35, params: { dt: "1/30 s", seek_speed: 2.4, max_force: 2.5, deceleration: 1.2 }, illustrative: false, animated: false,
  alt: "Two panels of motion trails. On the left, two arrowhead markers start side by side moving right and head for a flag below them: the orange seek trail swings past the flag and keeps looping around it, while the blue arrive trail curves in, slows and stops on the flag. On the right, a purple evader runs in a straight line; the green pursuer that aims at where the evader will be cuts across and meets it, while the grey pursuer that aims at its current position follows a longer curving path behind and catches it later. Labels give both catch times.",
  setup: () => { const dt = 1 / 30; const flag: V = [3.0, 2.2];
    const sk: Veh = { p: [0.4, 0.6], v: [2.2, 0], max: 2.4, force: 1.6, path: [[0.4, 0.6]] }, ar: Veh = { p: [0.4, 1.0], v: [2.2, 0], max: 2.4, force: 1.6, path: [[0.4, 1.0]] };
    for (let f = 0; f < 300; f++) { step(sk, cap(seek(sk, flag), sk.force), dt); step(ar, cap(arrive(ar, flag, 1.2), ar.force), dt); }
    const ev: Veh = { p: [1.2, 3.2], v: [0.95, -0.55], max: 1.1, force: 0, path: [[1.2, 3.2]] }, pu: Veh = { p: [0.3, 0.4], v: [0, 0], max: 1.5, force: 2.5, path: [[0.3, 0.4]] }, ps: Veh = { p: [0.3, 0.4], v: [0, 0], max: 1.5, force: 2.5, path: [[0.3, 0.4]] };
    const caught: [number, number] = [-1, -1];
    for (let f = 0; f < 300; f++) { if (caught[1] < 0) { ev.p = [ev.p[0] + ev.v[0] * dt, ev.p[1] + ev.v[1] * dt]; ev.path.push([...ev.p] as V); }
      if (caught[0] < 0) { const T = len(sub(ev.p, pu.p)) / (pu.max + len(ev.v)); step(pu, cap(seek(pu, [ev.p[0] + ev.v[0] * T, ev.p[1] + ev.v[1] * T]), pu.force), dt); if (len(sub(ev.p, pu.p)) < 0.06) caught[0] = f; }
      if (caught[1] < 0) { step(ps, cap(seek(ps, ev.p), ps.force), dt); if (len(sub(ev.p, ps.p)) < 0.06) caught[1] = f; } }
    return { sk, ar, ev, pu, ps, flag, caught }; },
  draw(g, s) { backdrop(g, "ai", true); const p = pal("ai"); const ctx = g.ctx; const sc = 70;
    const L = (q: V): [number, number] => [24 + q[0] * sc, 58 + q[1] * sc], Rr = (q: V): [number, number] => [334 + q[0] * 32, 150 + (q[1] - 1) * 32];
    const fl = L(s.flag); ctx.fillStyle = "#eaf1f8"; ctx.fillRect(fl[0] - 1, fl[1] - 16, 2, 16); ctx.fillRect(fl[0], fl[1] - 16, 10, 7);
    glowLine(ctx, s.sk.path.map(L), "#ffb454", 2, 6); glowLine(ctx, s.ar.path.map(L), "#5cc8ff", 2.4, 6);
    const pu = s.caught[0] >= 0 ? s.pu.path : s.pu.path, ps = s.ps.path;
    glowLine(ctx, s.ev.path.map(Rr), "#9a7cff", 2, 5); { const e = Rr(s.ev.path.at(-1)!); dot(ctx, e[0], e[1], 4, "#9a7cff", 6); } glowLine(ctx, ps.map(Rr), "#8b9bb0", 1.6, 2); glowLine(ctx, pu.map(Rr), "#5ad18a", 2.4, 6);
    for (const [q, col] of [[s.sk.path.at(-1)!, "#ffb454"], [s.ar.path.at(-1)!, "#5cc8ff"]] as [V, string][]) { const a = L(q); dot(ctx, a[0], a[1], 4, col, 6); }
    for (const [q, col] of [[pu.at(-1)!, "#5ad18a"], [ps.at(-1)!, "#8b9bb0"]] as [V, string][]) { const a = Rr(q); dot(ctx, a[0], a[1], 4, col, 6); }
    const secs = (f: number) => (f < 0 ? "not caught in 10 s" : "caught at " + (f / 30).toFixed(1) + " s");
    tag(g, "seek (orange) overshoots, arrive (blue) stops", 170, 322, { align: "center", size: 10, maxW: 300 }); tag(g, "pursuit " + secs(s.caught[0]) + "   plain seek " + secs(s.caught[1]), 480, 322, { align: "center", size: 10, maxW: 300 });
    vignette(g, 0.2); tag(g, "Steering behaviours: the same push rule with different desired velocities", 16, 24, { maxW: 610, color: p.glow }); } });
