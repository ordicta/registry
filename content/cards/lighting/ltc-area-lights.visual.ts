import { define, backdrop, tag, vignette, pal, pixels, type RGB } from "../../../packages/visuals/src/kit.ts";
// Rectangular area lights, diffuse part of three.js LTC_Evaluate (identity matrix): corners counter-clockwise, back-face
// test, frame from normal and view, normalised corners, four edge terms with the rational theta / sin(theta) fit, then
// the clipped-sphere horizon step. A floor seen from above with a long strip light and a tilted panel (left), against
// the same lights treated as points at their centres (right).
type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V): V => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function edge(v1: V, v2: V): V { const x = dot(v1, v2), y = Math.abs(x); const a = 0.8543985 + (0.4965155 + 0.0145206 * y) * y, b = 3.417594 + (4.1616724 + y) * y, v = a / b; const t = x > 0 ? v : 0.5 / Math.sqrt(Math.max(1 - x * x, 1e-7)) - v; const c = cross(v1, v2); return [c[0] * t, c[1] * t, c[2] * t]; }
function ltc(P: V, r: V[]): number { const ln = cross(sub(r[1], r[0]), sub(r[3], r[0])); if (dot(ln, sub(P, r[0])) < 0) return 0; const T1: V = [0, -1, 0], T2: V = [-1, 0, 0], N: V = [0, 0, 1];
  const c = r.map((q) => { const d = sub(q, P); return norm([dot(T1, d), dot(T2, d), dot(N, d)]); }); let f: V = [0, 0, 0]; for (let i = 0; i < 4; i++) { const e = edge(c[i], c[(i + 1) % 4]); f = [f[0] + e[0], f[1] + e[1], f[2] + e[2]]; }
  const l = Math.hypot(f[0], f[1], f[2]); return Math.max((l * l + f[2]) / (l + 1), 0); }
const rectOf = (c: V, hw: V, hh: V): V[] => [[c[0] + hw[0] - hh[0], c[1] + hw[1] - hh[1], c[2] + hw[2] - hh[2]], [c[0] - hw[0] - hh[0], c[1] - hw[1] - hh[1], c[2] - hw[2] - hh[2]], [c[0] - hw[0] + hh[0], c[1] - hw[1] + hh[1], c[2] - hw[2] + hh[2]], [c[0] + hw[0] + hh[0], c[1] + hw[1] + hh[1], c[2] + hw[2] + hh[2]]];
const LIGHTS = [{ r: rectOf([-1.2, 0.2, 0.9], [1.6, 0.25, 0], [-0.03, 0.18, 0]), col: [1, 0.72, 0.42] as RGB, c: [-1.2, 0.2, 0.9] as V, area: 4 * Math.hypot(1.6, 0.25) * Math.hypot(0.03, 0.18) },
  { r: rectOf([1.5, -0.4, 0.7], [0, 0.6, 0], [-0.35, 0, 0.35]), col: [0.45, 0.75, 1] as RGB, c: [1.5, -0.4, 0.7] as V, area: 4 * 0.6 * Math.hypot(0.35, 0.35) }];
const nrmOf = (r: V[]) => norm(cross(sub(r[1], r[0]), sub(r[3], r[0])));
function shade(u: number, v: number, o: RGB, point: boolean) { const P: V = [-3.2 + u * 6.4, 2.4 - v * 4.8, 0]; let R = 0, G = 0, B = 0;
  for (const L of LIGHTS) { let e: number; if (point) { const dv = sub(L.c, P), r2 = dot(dv, dv), dn = norm(dv); e = Math.max(0, dn[2]) * Math.max(0, -dot(nrmOf(L.r), dn)) * L.area / (Math.PI * r2); } else e = ltc(P, L.r); R += e * L.col[0]; G += e * L.col[1]; B += e * L.col[2]; }
  const tile = (Math.floor(P[0] * 2) + Math.floor(P[1] * 2)) % 2 ? 0.62 : 0.5; const t = (x: number) => 1 - Math.exp(-2.6 * x); o[0] = t(R * tile * 5) + 0.02; o[1] = t(G * tile * 5) + 0.025; o[2] = t(B * tile * 5) + 0.035; }
export default define<null>({ domain: "lighting", seed: 31, params: { lights: 2, model: "three.js LTC diffuse (identity matrix)", floor: "6.4 x 4.8 m" }, illustrative: false, animated: false,
  alt: "Two top-down views of the same tiled floor lit by a long warm strip light and a smaller cool panel tilted towards one side. On the left, lit with three.js's area-light code, the warm light spreads in a long soft oval along the strip and the tilted cool panel throws a lopsided glow that is brightest under its lower edge. On the right, the same lights treated as points at their centres give small round hot spots that are too bright underneath and lose the shapes of the lights.",
  setup: () => null,
  draw(g) { backdrop(g, "lighting", false); const p = pal("lighting");
    pixels(g, 14, 50, 300, 225, (u, v, o) => shade(u, v, o, false), 1); pixels(g, 326, 50, 300, 225, (u, v, o) => shade(u, v, o, true), 1);
    const sx = (x: number, x0: number) => x0 + ((x + 3.2) / 6.4) * 300, sy = (y: number) => 50 + ((2.4 - y) / 4.8) * 225; const ctx = g.ctx;
    for (const x0 of [14, 326]) for (const L of LIGHTS) { ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 1; ctx.beginPath(); L.r.forEach((q, i) => (i ? ctx.lineTo(sx(q[0], x0), sy(q[1])) : ctx.moveTo(sx(q[0], x0), sy(q[1])))); ctx.closePath(); ctx.stroke(); }
    tag(g, "area lights (linearly transformed cosines)", 164, 292, { align: "center", size: 10, maxW: 300 }); tag(g, "same lights as points", 476, 292, { align: "center", size: 10, maxW: 300 });
    vignette(g, 0.2); tag(g, "A strip light and a tilted panel over a floor, lit with three.js's area-light code", 16, 24, { maxW: 610, color: p.glow }); } });
