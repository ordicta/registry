import { run, C, text, btn, slider, type Demo } from "./kit.ts";
// Quaternion slerp, ported from three.js Quaternion.slerp: flip the target if the dot product is negative, use the
// sine weights when the dot is below 0.9995, otherwise blend in a straight line and normalise. Two copies of the same
// object turn from the identity to a rotation of the chosen angle about a tilted axis, driven by the same t: left by
// slerp, right by a normalised straight blend (nlerp). The graph plots the angle turned so far against t: slerp is a
// straight line (constant speed), nlerp an S-curve. "Long way" skips the sign flip, so past 180 degrees the blend
// turns the long way round instead of the short way.
type Q = [number, number, number, number]; type V = [number, number, number];
export function slerp(a: Q, b: Q, t: number, flipSign = true): Q {
  let [x, y, z, w] = b; let d = a[0] * x + a[1] * y + a[2] * z + a[3] * w; if (flipSign && d < 0) { x = -x; y = -y; z = -z; w = -w; d = -d; }
  let s = 1 - t; if (d < 0.9995) { const th = Math.acos(Math.max(-1, d)), sn = Math.sin(th); if (Math.abs(sn) > 1e-9) { s = Math.sin(s * th) / sn; t = Math.sin(t * th) / sn; return [a[0] * s + x * t, a[1] * s + y * t, a[2] * s + z * t, a[3] * s + w * t]; } }
  const r: Q = [a[0] * s + x * t, a[1] * s + y * t, a[2] * s + z * t, a[3] * s + w * t]; const f = 1 / (Math.hypot(...r) || 1); return [r[0] * f, r[1] * f, r[2] * f, r[3] * f];
}
export function nlerp(a: Q, b: Q, t: number, flipSign = true): Q { let [x, y, z, w] = b; if (flipSign && a[0] * x + a[1] * y + a[2] * z + a[3] * w < 0) { x = -x; y = -y; z = -z; w = -w; } const r: Q = [a[0] + (x - a[0]) * t, a[1] + (y - a[1]) * t, a[2] + (z - a[2]) * t, a[3] + (w - a[3]) * t]; const f = 1 / (Math.hypot(...r) || 1); return [r[0] * f, r[1] * f, r[2] * f, r[3] * f]; }
export const axisAngle = (ax: V, ang: number): Q => { const l = Math.hypot(...ax), s = Math.sin(ang / 2) / l; return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(ang / 2)]; };
// angle turned relative to the identity (0..360 so the long way shows)
const turned = (q: Q) => (2 * Math.acos(Math.max(-1, Math.min(1, q[3]))) * 180) / Math.PI;
function rot(q: Q, v: V): V { const [x, y, z, w] = q; const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)]; }
export default (el: HTMLElement, animated: boolean) => {
  let angle = 170, flipSign = true; const axis: V = [0.35, 1, 0.25]; const F = 240;
  // a small arrow-shaped plane: nose along +x, wing span along z, fin along +y
  const shape: V[][] = [[[0.9, 0, 0], [-0.5, 0, 0.6], [-0.3, 0, 0], [-0.5, 0, -0.6]], [[-0.3, 0, 0], [-0.55, 0.45, 0], [0.1, 0, 0]]];
  const cy = Math.cos(0.6), sy = Math.sin(0.6), cp = Math.cos(0.35), sp = Math.sin(0.35);
  const view = (v: V): [number, number, number] => { const x = cy * v[0] + sy * v[2], z = -sy * v[0] + cy * v[2]; const y = cp * v[1] - sp * z, zz = sp * v[1] + cp * z; return [x, y, zz]; };
  const d: Demo = { frames: F, fps: 30, aspect: 0.82, caption: "The same turn blended two ways: slerp turns at a steady speed, a normalised straight blend speeds up in the middle; the graph shows angle turned against t", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const t = Math.min(1, (k / F) / 0.8);
      const q0: Q = [0, 0, 0, 1], q1 = axisAngle(axis, (angle * Math.PI) / 180); const qs = slerp(q0, q1, t, flipSign), qn = nlerp(q0, q1, t, flipSign);
      const pw = (w - 36) / 2, ph = Math.min(pw, h * 0.45), py = 34;
      const drawObj = (q: Q, cx: number, cy0: number, sc: number, col: string) => {
        ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy0, sc * 0.95, 0, 6.283); ctx.stroke();
        const ax = view(axis.map((a) => a / Math.hypot(...axis)) as V); ctx.setLineDash([3, 4]); ctx.strokeStyle = c.mut; ctx.beginPath(); ctx.moveTo(cx - ax[0] * sc, cy0 + ax[1] * sc); ctx.lineTo(cx + ax[0] * sc, cy0 - ax[1] * sc); ctx.stroke(); ctx.setLineDash([]);
        const ghost = (qq: Q, alpha: number) => { ctx.globalAlpha = alpha; for (const f of shape) { ctx.beginPath(); f.forEach((p, i) => { const v = view(rot(qq, p)); i ? ctx.lineTo(cx + v[0] * sc * 0.8, cy0 - v[1] * sc * 0.8) : ctx.moveTo(cx + v[0] * sc * 0.8, cy0 - v[1] * sc * 0.8); }); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); } ctx.globalAlpha = 1; };
        ghost(q0, 0.12); ghost(q1, 0.12); ghost(q, 0.9);
        const nose = view(rot(q, [0.9, 0, 0])); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(cx + nose[0] * sc * 0.8, cy0 - nose[1] * sc * 0.8, 3, 0, 6.283); ctx.fill(); };
      drawObj(qs, 12 + pw / 2, py + ph / 2, ph / 2, c.a1); drawObj(qn, 24 + pw * 1.5, py + ph / 2, ph / 2, c.a2);
      text(ctx, "slerp " + turned(qs).toFixed(1) + " deg", 12 + pw / 2, py - 8, c.a1, 11, "center"); text(ctx, "nlerp " + turned(qn).toFixed(1) + " deg", 24 + pw * 1.5, py - 8, c.a2, 11, "center");
      // graph of angle turned against t
      const gx = 40, gy = py + ph + 26, gw = w - 56, gh = h - gy - 40; const full = flipSign && angle > 180 ? 360 - angle : angle;
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);
      const plot = (fn: (t: number) => Q, col: string) => { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 80; i++) { const tt = i / 80; const a = turned(fn(tt)); const x = gx + tt * gw, y = gy + gh - (a / Math.max(full, 1)) * gh; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); };
      plot((tt) => nlerp(q0, q1, tt, flipSign), c.a2); plot((tt) => slerp(q0, q1, tt, flipSign), c.a1);
      ctx.strokeStyle = c.ink; ctx.beginPath(); ctx.moveTo(gx + t * gw, gy); ctx.lineTo(gx + t * gw, gy + gh); ctx.stroke();
      text(ctx, "angle turned", gx, gy - 6, c.mut, 10); text(ctx, full.toFixed(0) + "", gx - 4, gy + 10, c.mut, 10, "right"); text(ctx, "0", gx - 4, gy + gh, c.mut, 10, "right"); text(ctx, "t = " + t.toFixed(2), gx + gw, gy + gh + 13, c.mut, 10, "right");
      const dotv = q1[3]; text(ctx, "target " + angle + " deg about a tilted axis; dot = " + dotv.toFixed(3) + (dotv < 0 ? (flipSign ? ", flipped: short way (" + (360 - angle) + " deg)" : ", not flipped: long way") : ""), 12, h - 22, c.ink, 10);
      text(ctx, "blue: slerp, steady speed   orange: lerp then normalise", 12, h - 8, c.mut, 10); },
    extra(bar, refresh) { slider(bar, "angle", 10, 350, 10, angle, (v) => { angle = v; refresh(); }); const b = btn(bar, "Long way", () => { flipSign = !flipSign; b.textContent = flipSign ? "Long way" : "Short way"; refresh(); }); } };
  return run(el, d, animated);
};
