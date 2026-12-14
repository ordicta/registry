import { define, backdrop, tag, pal, glowLine, dot } from "../../../packages/visuals/src/kit.ts";
// Critically damped spring (Holden's exact form, half-life 0.15 s) versus a fixed per-frame lerp, both chasing a target that jumps every 1.5 s. Each is stepped at 60 Hz and at 12 Hz: the spring's two curves overlap, the lerp's do not. Plotted as position over time, with the target in purple.
const HL = 0.15, LN2 = Math.log(2);
const spring = (x: number, v: number, g: number, dt: number) => { const y = (4 * LN2) / HL / 2, j0 = x - g, j1 = v + j0 * y, e = Math.exp(-y * dt); return [e * (j0 + j1 * dt) + g, e * (v - j1 * y * dt)]; };
const goal = (t: number) => [0.1, 0.9, 0.35, 0.75, 0.2][Math.floor(t / 1.5) % 5];
const run = (dt: number, kind: "spring" | "lerp") => { const out: [number, number][] = []; let x = 0.1, v = 0; for (let t = 0; t <= 7.5; t += dt) { out.push([t, x]); if (kind === "spring") [x, v] = spring(x, v, goal(t), dt); else x += (goal(t) - x) * 0.12; } return out; };
export default define({ domain: "animation", seed: 3, params: { halflife: HL, rates: "60 Hz and 12 Hz", lerpPerFrame: 0.12 }, illustrative: false, animated: true, seconds: 7.5, stillAt: 0.95,
  alt: "Two graphs of position over time chasing a purple target that jumps between levels. Top: a critically damped spring stepped at 60 and at 12 updates per second; both curves rise quickly, never pass the target, and lie on top of each other. Bottom: a fixed per-frame lerp at the same two rates; the 12 updates per second curve lags far behind the 60 one, so the motion depends on frame rate.",
  setup() { return { s60: run(1 / 60, "spring"), s12: run(1 / 12, "spring"), l60: run(1 / 60, "lerp"), l12: run(1 / 12, "lerp") }; },
  draw(g, s) { backdrop(g, "animation"); const { ctx } = g; const p = pal("animation"); const T = g.t * 7.5;
    const plot = (y0: number, a: [number, number][], b: [number, number][], label: string) => { const X = (t: number) => 30 + (t / 7.5) * 580, Y = (v: number) => y0 + 130 - v * 120;
      const tg: [number, number][] = []; for (let t = 0; t <= T; t += 0.02) tg.push([X(t), Y(goal(t))]); glowLine(ctx, tg, p.b, 1.5, 0);
      glowLine(ctx, a.filter((q) => q[0] <= T).map((q) => [X(q[0]), Y(q[1])]), p.glow, 2.4, 6); glowLine(ctx, b.filter((q) => q[0] <= T).map((q) => [X(q[0]), Y(q[1])]), p.A, 1.6, 0);
      const last = a.filter((q) => q[0] <= T).pop(); if (last) dot(ctx, X(last[0]), Y(last[1]), 5, p.glow, 10); tag(g, label, 12, y0 + 6); };
    plot(20, s.s60, s.s12, "critically damped spring: 60 Hz and 12 Hz overlap, no overshoot"); plot(190, s.l60, s.l12, "per-frame lerp: 12 Hz lags behind 60 Hz"); } });
