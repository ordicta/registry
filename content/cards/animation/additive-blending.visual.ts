import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Additive animation as in three.js makeClipAdditive / PropertyMixer, in 2D (one rotation axis per joint, where
// quaternion multiply is angle addition and slerp from identity by w is angle x w). Top row: four frames of a walk.
// Middle row: a lean-and-look clip converted to changes from its frame 0, drawn on a neutral pose. Bottom row: the
// same walk frames with the change added at weight 1, so the walk keeps its leg motion while the upper body leans.
type Pose = { spine: number; neck: number; armL: number; foreL: number; armR: number; foreR: number; legL: number; shinL: number; legR: number; shinR: number; hipY: number };
const K = ["spine", "neck", "armL", "foreL", "armR", "foreR", "legL", "shinL", "legR", "shinR", "hipY"] as const;
const zero = (): Pose => ({ spine: 0, neck: 0, armL: 0, foreL: 0, armR: 0, foreR: 0, legL: 0, shinL: 0, legR: 0, shinR: 0, hipY: 0 });
const walk = (t: number): Pose => { const p = zero(), s = Math.sin(t * Math.PI * 2); p.legL = 0.45 * s; p.legR = -0.45 * s; p.shinL = Math.max(0, -s) * 0.7; p.shinR = Math.max(0, s) * 0.7; p.armL = -0.4 * s; p.armR = 0.4 * s; p.foreL = 0.4; p.foreR = 0.4; p.hipY = 0.03 * Math.cos(t * Math.PI * 4); return p; };
const raw = (t: number): Pose => { const p = zero(), s = Math.sin(t * Math.PI * 2); p.spine = 0.12 + 0.3 * Math.max(0, Math.sin(t * Math.PI * 2 - 0.4)); p.neck = 0.05 + 0.35 * Math.sin(t * Math.PI * 4); p.armL = -0.2 + 0.25 * s; p.foreL = 0.3 + 0.5 * Math.max(0, s); p.hipY = -0.02 * (1 - Math.cos(t * Math.PI * 2)); return p; };
const ref = raw(0); const delta = (t: number) => { const r = raw(t), o = zero(); for (const k of K) o[k] = r[k] - ref[k]; return o; };
const add = (b: Pose, d: Pose, w: number) => { const o = zero(); for (const k of K) o[k] = b[k] + d[k] * w; return o; };
export default define<null>({ domain: "animation", seed: 74, params: { frames: 4, weight: 1 }, illustrative: true, animated: false,
  alt: "Three rows of four stick figures. The top row is a walk cycle with swinging legs and arms and an upright body. The middle row is the additive lean-and-look clip on a neutral standing pose: the body bends forward by different amounts, the head tilts and one arm lifts. The bottom row adds those changes onto the walk frames, so the figures keep walking with the same legs while leaning, tilting their heads and lifting an arm.",
  setup: () => null,
  draw(g) { backdrop(g, "animation", false); const p = pal("animation"); const ctx = g.ctx;
    const fig = (q: Pose, cx: number, cy: number, s: number, col: string) => { const seg = (x: number, y: number, a: number, l: number) => { const x2 = x + Math.sin(a) * l * s, y2 = y + Math.cos(a) * l * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); return [x2, y2] as const; };
      ctx.lineCap = "round"; ctx.lineWidth = 2.6; ctx.strokeStyle = "#8b9bb0"; const hx = cx, hy = cy - q.hipY * s; const [kx, ky] = seg(hx, hy, q.legL, 0.45); seg(kx, ky, q.legL - q.shinL, 0.45); const [kx2, ky2] = seg(hx, hy, q.legR, 0.45); seg(kx2, ky2, q.legR - q.shinR, 0.45);
      ctx.strokeStyle = col; const sp = Math.PI - q.spine; const [nx, ny] = seg(hx, hy, sp, 0.55); const [ax, ay] = seg(nx, ny, sp - q.neck, 0.12); ctx.beginPath(); ctx.arc(ax + Math.sin(sp - q.neck) * 0.08 * s, ay + Math.cos(sp - q.neck) * 0.08 * s, 0.08 * s, 0, 6.283); ctx.stroke();
      const [ex, ey] = seg(nx, ny, -q.spine + q.armL, 0.3); seg(ex, ey, -q.spine + q.armL - q.foreL, 0.28); const [ex2, ey2] = seg(nx, ny, -q.spine + q.armR, 0.3); seg(ex2, ey2, -q.spine + q.armR - q.foreR, 0.28); };
    const T = [0.1, 0.35, 0.6, 0.85], rows: [string, (t: number) => Pose, string][] = [["base walk", walk, p.b], ["stored change (from frame 0) on a neutral pose", (t) => add(zero(), delta(t), 1), p.a], ["walk + change x 1", (t) => add(walk(t), delta(t), 1), p.glow]];
    rows.forEach(([lab, f, col], r) => { const cy = 74 + r * 104; T.forEach((t, i) => fig(f(t), 110 + i * 140, cy, 52, col)); tag(g, lab, 16, cy - 30, { size: 10, maxW: 330 }); });
    vignette(g, 0.18); tag(g, "One additive clip layered over a walk", 16, 18, { maxW: 600, color: p.glow }); } });
