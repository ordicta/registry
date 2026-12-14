import { define, backdrop, tag, vignette, pal, camera, project, drawTris, type Tri, type V3 } from "../../../packages/visuals/src/kit.ts";
// Parallel transport frames (three.js Curve.computeFrenetFrames) along a trefoil knot, 256 steps: first normal from
// the smallest tangent axis, each normal rotated by the angle between neighbouring tangents about their cross
// product, closed-curve twist spread evenly. The frames sweep a flat ribbon (width along the binormal) with alternate
// bands coloured so twist is visible. Right: the same knot without the closed-curve correction, where the ribbon
// meets itself with a visible twist at the seam (marked).
interface S { a: Tri[]; b: Tri[]; seam: number }
type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V): V => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const rot = (v: V, ax: V, th: number): V => { const c = Math.cos(th), s = Math.sin(th), d = dot(ax, v), x = cross(ax, v); return [0, 1, 2].map((i) => v[i] * c + x[i] * s + ax[i] * d * (1 - c)) as V; };
const knot = (t: number): V => { const a = t * Math.PI * 2; return [0.4 * (Math.sin(a) + 2 * Math.sin(2 * a)), 0.4 * (Math.cos(a) - 2 * Math.cos(2 * a)), -0.4 * Math.sin(3 * a)]; };
function frames(n: number, closed: boolean) { const P: V[] = [], T: V[] = []; for (let i = 0; i <= n; i++) { const t = i / n; P.push(knot(t)); T.push(norm(sub(knot(t + 1e-4), knot(t - 1e-4)))); }
  const a = T[0].map(Math.abs); let ax: V = [1, 0, 0], m = Infinity; if (a[0] <= m) { m = a[0]; ax = [1, 0, 0]; } if (a[1] <= m) { m = a[1]; ax = [0, 1, 0]; } if (a[2] <= m) ax = [0, 0, 1];
  const v = norm(cross(T[0], ax)); const N: V[] = [cross(T[0], v)];
  for (let i = 1; i <= n; i++) { const c = cross(T[i - 1], T[i]); N.push(Math.hypot(...c) > 1e-12 ? rot(N[i - 1], norm(c), Math.acos(Math.max(-1, Math.min(1, dot(T[i - 1], T[i]))))) : N[i - 1]); }
  const seam = (Math.acos(Math.max(-1, Math.min(1, dot(N[0], N[n])))) * 180) / Math.PI;
  if (closed) { let th = (seam * Math.PI) / 180 / n; if (dot(T[0], cross(N[0], N[n])) > 0) th = -th; for (let i = 1; i <= n; i++) N[i] = rot(N[i], T[i], th * i); }
  return { P, T, N, B: T.map((t, i) => cross(t, N[i])), seam }; }
function ribbon(f: ReturnType<typeof frames>, off: V, A: [number, number, number], Bc: [number, number, number]): Tri[] { const out: Tri[] = []; const w = 0.17; const n = f.P.length - 1;
  for (let i = 0; i < n; i++) { const e = (j: number, s: number): V3 => [f.P[j][0] + f.B[j][0] * w * s + off[0], f.P[j][1] + f.B[j][1] * w * s + off[1], f.P[j][2] + f.B[j][2] * w * s + off[2]]; const col = Math.floor(i / 8) % 2 ? A : Bc;
    out.push({ a: e(i, 1), b: e(i + 1, 1), c: e(i + 1, -1), col }, { a: e(i, 1), b: e(i + 1, -1), c: e(i, -1), col }); } return out; }
export default define<S>({ domain: "geometry", seed: 8, params: { segments: 256, ribbon_width: 0.34 }, illustrative: false, animated: false,
  alt: "Two trefoil knots drawn as flat ribbons with alternating bands of pink and blue, lit from the upper left. On the left the ribbon's frames come from parallel transport with the closed-curve correction, so the ribbon turns smoothly all the way round and meets itself cleanly. On the right the same transport runs without the correction, and where the ribbon's end meets its start there is a sudden twist, marked with a ring and labelled with the angle between the first and last normals.",
  setup: () => { const p = pal("geometry"); const fa = frames(256, true), fb = frames(256, false); return { a: ribbon(fa, [-1.75, 0, 0], p.A, p.B), b: ribbon(fb, [1.75, 0, 0], p.A, p.B), seam: fb.seam }; },
  draw(g, s) { backdrop(g, "geometry"); const p = pal("geometry"); const cam = camera([0, 0.8, 5.6], [0, 0, 0], 42);
    drawTris(g, cam, [...s.a, ...s.b], { light: [-0.5, 0.7, 0.6], ambient: 0.3 });
    const st = knot(0); const [sx, sy] = project(cam, [st[0] + 1.75, st[1], st[2]]); g.ctx.strokeStyle = p.glow; g.ctx.lineWidth = 2; g.ctx.beginPath(); g.ctx.arc(sx, sy, 16, 0, Math.PI * 2); g.ctx.stroke();
    vignette(g, 0.3); tag(g, "Parallel transport frames sweeping a flat ribbon along a trefoil knot", 16, 26, { maxW: 600, color: p.glow });
    tag(g, "closed-curve twist spread evenly", 170, 340, { align: "center", size: 10 }); tag(g, "no correction: " + s.seam.toFixed(0) + " degree twist at the seam", 470, 340, { align: "center", size: 10, maxW: 300 }); } });
