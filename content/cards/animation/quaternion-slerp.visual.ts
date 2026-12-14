import { define, backdrop, tag, vignette, dot, glowLine, pal } from "../../../packages/visuals/src/kit.ts";
// Slerp against a normalised straight blend, computed with the same port of three.js Quaternion.slerp as the demo.
// A paper-plane shape turns 170 degrees about a tilted axis. Top row: nine copies at t = 0, 1/8, ..., 1 placed by
// slerp; bottom row: the same t values placed by lerp-then-normalise. The strip at the bottom marks the angle turned
// at each t on a 0 to 170 degree scale: slerp's marks are evenly spaced, the straight blend's bunch in the middle.
type Q = [number, number, number, number]; type V = [number, number, number];
function slerp(a: Q, b: Q, t: number): Q { let [x, y, z, w] = b; let d = a[0] * x + a[1] * y + a[2] * z + a[3] * w; if (d < 0) { x = -x; y = -y; z = -z; w = -w; d = -d; } let s = 1 - t;
  if (d < 0.9995) { const th = Math.acos(d), sn = Math.sin(th); s = Math.sin(s * th) / sn; t = Math.sin(t * th) / sn; return [a[0] * s + x * t, a[1] * s + y * t, a[2] * s + z * t, a[3] * s + w * t]; }
  const r: Q = [a[0] * s + x * t, a[1] * s + y * t, a[2] * s + z * t, a[3] * s + w * t]; const f = 1 / Math.hypot(...r); return [r[0] * f, r[1] * f, r[2] * f, r[3] * f]; }
function nlerp(a: Q, b: Q, t: number): Q { const r: Q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t]; const f = 1 / Math.hypot(...r); return [r[0] * f, r[1] * f, r[2] * f, r[3] * f]; }
function rot(q: Q, v: V): V { const [x, y, z, w] = q; const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)]; }
const turned = (q: Q) => (2 * Math.acos(Math.min(1, Math.abs(q[3]))) * 180) / Math.PI;
const AX: V = [0.35, 1, 0.25], ANG = (170 * Math.PI) / 180; const al = Math.hypot(...AX), Q1: Q = [(AX[0] / al) * Math.sin(ANG / 2), (AX[1] / al) * Math.sin(ANG / 2), (AX[2] / al) * Math.sin(ANG / 2), Math.cos(ANG / 2)], Q0: Q = [0, 0, 0, 1];
const SHAPE: V[][] = [[[0.9, 0, 0], [-0.5, 0, 0.6], [-0.3, 0, 0], [-0.5, 0, -0.6]], [[-0.3, 0, 0], [-0.55, 0.45, 0], [0.1, 0, 0]]];
const cy = Math.cos(0.6), sy = Math.sin(0.6), cp = Math.cos(0.35), sp = Math.sin(0.35); const view = (v: V): [number, number] => { const x = cy * v[0] + sy * v[2], z = -sy * v[0] + cy * v[2]; return [x, cp * v[1] - sp * z]; };
export default define<null>({ domain: "animation", seed: 1, params: { turn_degrees: 170, steps: 9, cutover_dot: 0.9995 }, illustrative: false, animated: false,
  alt: "Two rows of nine small glowing paper-plane shapes turning from facing right to facing almost back the other way. In the top row, placed by slerp, each plane has turned the same amount more than the one before. In the bottom row, placed by a straight blend that is then normalised, the planes barely turn at the ends and swing quickly in the middle. A strip at the bottom marks the angle turned at each step: green marks evenly spaced for slerp, pink marks bunched towards the centre for the straight blend.",
  setup: () => null,
  draw(g) { backdrop(g, "animation"); const { ctx } = g; const p = pal("animation"); const N = 9;
    const row = (fn: (t: number) => Q, y: number, col: string) => { for (let i = 0; i < N; i++) { const t = i / (N - 1), q = fn(t), cx = 50 + i * 67.5, sc = 27;
      ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 8; for (const f of SHAPE) { ctx.beginPath(); f.forEach((v, k) => { const [x, yy] = view(rot(q, v)); k ? ctx.lineTo(cx + x * sc, y - yy * sc) : ctx.moveTo(cx + x * sc, y - yy * sc); }); ctx.closePath(); ctx.fillStyle = col; ctx.globalAlpha = 0.85; ctx.fill(); } ctx.restore();
      const [nx, ny] = view(rot(q, [0.9, 0, 0])); dot(ctx, cx + nx * sc, y - ny * sc, 2.2, "#ffffff"); tag(g, turned(q).toFixed(0) + "\u00b0", cx, y + 36, { align: "center", size: 9, maxW: 60 }); } };
    row((t) => slerp(Q0, Q1, t), 92, p.a); row((t) => nlerp(Q0, Q1, t), 196, p.b);
    tag(g, "slerp: equal turn per step", 16, 40, { maxW: 240, color: p.glow }); tag(g, "lerp then normalise: slow, fast, slow", 16, 146, { maxW: 300 });
    // strip of angles turned
    const x0 = 40, x1 = 600, ys = 290, yn = 318; const XA = (a: number) => x0 + (a / 170) * (x1 - x0); glowLine(ctx, [[x0, ys], [x1, ys]], "rgba(190,242,100,0.5)", 1, 0); glowLine(ctx, [[x0, yn], [x1, yn]], "rgba(244,114,182,0.5)", 1, 0);
    for (let i = 0; i < N; i++) { const t = i / (N - 1); dot(ctx, XA(turned(slerp(Q0, Q1, t))), ys, 4, p.a, 8); dot(ctx, XA(turned(nlerp(Q0, Q1, t))), yn, 4, p.b, 8); }
    tag(g, "0\u00b0", x0, 340, { align: "center", size: 9 }); tag(g, "170\u00b0", x1, 340, { align: "center", size: 9 }); tag(g, "angle turned at t = 0, 1/8 ... 1", 320, 344, { align: "center", size: 10, maxW: 300 });
    vignette(g, 0.3); tag(g, "170\u00b0 turn about a tilted axis", 624, 22, { align: "right", size: 10, maxW: 260 }); } });
