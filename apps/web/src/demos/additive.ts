import { run, C, text, slider, type Demo } from "./kit.ts";
// Additive animation as in three.js makeClipAdditive and PropertyMixer (MIT), in 2D so every rotation is one angle:
// the extra clip (lean, breathe, look around) is stored as its keys minus its frame-0 reference pose, and added over a
// walk cycle scaled by the weight. With one rotation axis, quaternion multiply is angle addition and slerp from identity
// by w is angle x w, so this matches the 3D maths for this case. Panels: base walk, the stored change on a neutral
// pose, and the result.
const BONES = ["spine", "neck", "armL", "foreL", "armR", "foreR", "legL", "shinL", "legR", "shinR"] as const;
type Pose = Record<(typeof BONES)[number], number> & { hipY: number };
const zero = (): Pose => ({ spine: 0, neck: 0, armL: 0, foreL: 0, armR: 0, foreR: 0, legL: 0, shinL: 0, legR: 0, shinR: 0, hipY: 0 });
export function walk(t: number): Pose { const p = zero(), s = Math.sin(t * Math.PI * 2), c2 = Math.cos(t * Math.PI * 4); p.legL = 0.45 * s; p.legR = -0.45 * s; p.shinL = Math.max(0, -s) * 0.7; p.shinR = Math.max(0, s) * 0.7; p.armL = -0.4 * s; p.armR = 0.4 * s; p.foreL = 0.4; p.foreR = 0.4; p.hipY = 0.03 * c2; return p; }
// The extra clip's raw keys, as an artist would author it: a lean-and-look cycle that starts from a slightly bent pose.
export function extraRaw(t: number): Pose { const p = zero(), s = Math.sin(t * Math.PI * 2); p.spine = 0.12 + 0.3 * Math.max(0, Math.sin(t * Math.PI * 2 - 0.4)); p.neck = 0.05 + 0.35 * Math.sin(t * Math.PI * 4); p.armL = -0.2 + 0.25 * s; p.foreL = 0.3 + 0.5 * Math.max(0, s); p.hipY = -0.02 * (1 - Math.cos(t * Math.PI * 2)); return p; }
export function toAdditive(raw: (t: number) => Pose, refT = 0) { const ref = raw(refT); return (t: number) => { const p = raw(t), o = zero(); for (const k of [...BONES, "hipY"] as const) o[k] = p[k] - ref[k]; return o; }; }
export function addOn(base: Pose, delta: Pose, wgt: number): Pose { const o = zero(); for (const k of [...BONES, "hipY"] as const) o[k] = base[k] + delta[k] * wgt; return o; }
export default (el: HTMLElement, animated: boolean) => {
  const F = 360; let wgt = 1; const delta = toAdditive(extraRaw, 0);
  const draw = (ctx: CanvasRenderingContext2D, p: Pose, cx: number, cy: number, s: number, col: string, ink: string) => {
    const seg = (x: number, y: number, a: number, l: number) => { const x2 = x + Math.sin(a) * l * s, y2 = y + Math.cos(a) * l * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); return [x2, y2] as const; };
    ctx.lineCap = "round"; ctx.lineWidth = 3; ctx.strokeStyle = ink; const hip = [cx, cy - p.hipY * s] as const;
    const [kx, ky] = seg(hip[0], hip[1], p.legL, 0.45); seg(kx, ky, p.legL - p.shinL, 0.45); const [kx2, ky2] = seg(hip[0], hip[1], p.legR, 0.45); seg(kx2, ky2, p.legR - p.shinR, 0.45);
    ctx.strokeStyle = col; const sp = Math.PI - p.spine; const [nx, ny] = seg(hip[0], hip[1], sp, 0.55); const [hx, hy] = seg(nx, ny, sp - p.neck, 0.12); ctx.beginPath(); ctx.arc(hx + Math.sin(sp - p.neck) * 0.08 * s, hy + Math.cos(sp - p.neck) * 0.08 * s, 0.08 * s, 0, 6.283); ctx.stroke();
    const [ex, ey] = seg(nx, ny, -p.spine + p.armL, 0.3); seg(ex, ey, -p.spine + p.armL - p.foreL, 0.28); const [ex2, ey2] = seg(nx, ny, -p.spine + p.armR, 0.3); seg(ex2, ey2, -p.spine + p.armR - p.foreR, 0.28); };
  const d: Demo = { frames: F, fps: 30, aspect: 0.62, caption: "Additive animation on a stick figure. Left, the base walk cycle. Middle, the extra lean-and-look clip stored as its change from its first frame, shown on a neutral pose. Right, the change added on top of the walk at the chosen weight, so one extra clip works over any base motion", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const t = k / F, tb = (t * 3) % 1; const base = walk(tb), dl = delta(t), res = addOn(base, dl, wgt); const s = Math.min(w / 3, h) * 0.62, cy = h * 0.5;
      draw(ctx, base, w / 6, cy, s, c.a3, c.mut); draw(ctx, addOn(zero(), dl, 1), w / 2, cy, s, c.a1, c.line); draw(ctx, res, (5 * w) / 6, cy, s, c.a2, c.mut);
      text(ctx, "base: walk", w / 6, 16, c.ink, 11, "center"); text(ctx, "stored change", w / 2, 16, c.ink, 11, "center"); text(ctx, "walk + change x " + wgt.toFixed(2), (5 * w) / 6, 16, c.ink, 11, "center");
      ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(8, cy + 0.92 * s); ctx.lineTo(w - 8, cy + 0.92 * s); ctx.stroke();
      text(ctx, "spine: walk " + base.spine.toFixed(2) + " + change " + dl.spine.toFixed(2) + " x " + wgt.toFixed(2) + " = " + res.spine.toFixed(2) + " rad", 8, h - 22, c.mut, 10);
      text(ctx, "frame 0 of the extra clip is the reference, so its change starts at 0", 8, h - 8, c.mut, 10);
    }, extra(bar, refresh) { slider(bar, "weight", 0, 1, 0.05, wgt, (v) => { wgt = v; refresh(); }); } };
  return run(el, d, animated);
};
