import { run, C, text, slider, type Demo } from "./kit.ts";
// Swing-twist decomposition following Jolt Quat::GetSwingTwist and SwingTwistConstraintPart::ClampSwingTwist (MIT): the
// joint rotation q = swing x twist with the bone on x; twist = (x, 0, 0, w) / sqrt(w^2 + x^2), swing = q x conj(twist).
// The twist is clamped by comparing its x with sin(limit / 2); the swing's (y, z) is clamped into a circle of radius
// sin(cone / 2) (Jolt's cone uses an ellipse; equal radii here). The animated rotation sweeps both; the clamped bone is drawn.
type Q = [number, number, number, number]; type V3 = [number, number, number];
const mul = (a: Q, b: Q): Q => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const axis = (v: V3, r: number): Q => { const s = Math.sin(r / 2); return [v[0] * s, v[1] * s, v[2] * s, Math.cos(r / 2)]; };
const rot = (q: Q, v: V3): V3 => { const p = mul(mul(q, [v[0], v[1], v[2], 0]), [-q[0], -q[1], -q[2], q[3]]); return [p[0], p[1], p[2]]; };
export function swingTwist(q: Q) { const [x, y, z, w] = q; const s = Math.sqrt(w * w + x * x); if (s === 0) return { swing: q, twist: [0, 0, 0, 1] as Q }; return { twist: [x / s, 0, 0, w / s] as Q, swing: [0, (w * y - x * z) / s, (w * z + x * y) / s, s] as Q }; }
export function clamp(swing: Q, twist: Q, twistLim: number, cone: number) { let sw = swing[3] < 0 ? (swing.map((v) => -v) as Q) : swing; let tw = twist[3] < 0 ? (twist.map((v) => -v) as Q) : twist; let ct = false, cs = false;
  const st = Math.sin(twistLim / 2); if (tw[0] > st || tw[0] < -st) { const a = Math.sign(tw[0]) * twistLim / 2; tw = [Math.sin(a), 0, 0, Math.cos(a)]; ct = true; }
  const r = Math.sin(cone / 2), l = Math.hypot(sw[1], sw[2]); if (l > r) { const y = (sw[1] / l) * r, z = (sw[2] / l) * r; sw = [0, y, z, Math.sqrt(Math.max(0, 1 - y * y - z * z))]; cs = true; }
  return { sw, tw, ct, cs }; }
export default (el: HTMLElement, animated: boolean) => {
  let twistLim = (50 * Math.PI) / 180, cone = (70 * Math.PI) / 180; const N = 300;
  const qAt = (k: number) => { const t = (k / N) * Math.PI * 2; const sa = 1.25 * Math.abs(Math.sin(t * 1.5)) ; const dir = t; const tw = 1.4 * Math.sin(t * 2); return mul(axis([0, Math.cos(dir), Math.sin(dir)], sa), axis([1, 0, 0], tw)); };
  const d: Demo = { frames: N, fps: 30, aspect: 0.72, caption: "Swing-twist: a joint rotation (grey bone with an orange fin that shows roll) is split into twist, the roll about the bone, and swing, the tilt of the bone. Right: the swing as a point inside the cone limit and the twist on a dial with its limit. When either passes its limit it is clamped and the blue bone shows the limited pose. Sliders set the limits.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);
      const q = qAt(k); const { swing, twist } = swingTwist(q); const cl = clamp(swing, twist, twistLim, cone); const qc = mul(cl.sw, cl.tw);
      const lw = w * 0.56, cx = lw * 0.32, cy = h * 0.55, S = Math.min(lw * 0.6, h * 0.42);
      const P = (v: V3): [number, number] => [cx + (v[0] - v[2] * 0.5) * S, cy - (v[1] - v[2] * 0.28) * S];
      const bone = (r: Q, col: string, wd: number) => { const tip = P(rot(r, [1, 0, 0])); const m = rot(r, [0.6, 0, 0]), f = rot(r, [0, 0.25, 0]); const a = P(m), b = P([m[0] + f[0], m[1] + f[1], m[2] + f[2]]);
        ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); ctx.strokeStyle = c.a2; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); const e = P([1.2, 0, 0]); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(e[0], e[1]); ctx.stroke(); ctx.setLineDash([]);
      bone(q, c.mut, 5); bone(qc, c.a1, 3); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7); ctx.fill();
      // swing map
      const mx = lw + (w - lw) / 2, my = h * 0.33, R = Math.min((w - lw) * 0.38, h * 0.22); ctx.strokeStyle = c.line; ctx.beginPath(); ctx.arc(mx, my, R, 0, 7); ctx.stroke();
      ctx.strokeStyle = c.a3; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(mx, my, R * Math.sin(cone / 2), 0, 7); ctx.stroke(); ctx.setLineDash([]);
      const sp = (s: Q): [number, number] => [mx + s[1] * R, my - s[2] * R];
      const a = sp(swing[3] < 0 ? (swing.map((v) => -v) as Q) : swing), b = sp(cl.sw); ctx.fillStyle = c.mut; ctx.beginPath(); ctx.arc(a[0], a[1], 4, 0, 7); ctx.fill(); ctx.fillStyle = cl.cs ? c.a2 : c.a1; ctx.beginPath(); ctx.arc(b[0], b[1], 4, 0, 7); ctx.fill();
      text(ctx, "swing (y, z): cone " + Math.round((cone * 180) / Math.PI) + " deg", mx, my + R + 16, cl.cs ? c.a2 : c.mut, 11, "center");
      // twist dial
      const dy = h * 0.78, dr = Math.min((w - lw) * 0.3, h * 0.13); ctx.strokeStyle = c.line; ctx.beginPath(); ctx.arc(mx, dy, dr, 0, 7); ctx.stroke();
      ctx.strokeStyle = c.a3; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(mx, dy, dr, -Math.PI / 2 - twistLim, -Math.PI / 2 + twistLim); ctx.stroke(); ctx.lineWidth = 1;
      const ta = 2 * Math.atan2(twist[3] < 0 ? -twist[0] : twist[0], Math.abs(twist[3])), tc = 2 * Math.atan2(cl.tw[0], cl.tw[3]);
      for (const [ang, col] of [[ta, c.mut], [tc, cl.ct ? c.a2 : c.a1]] as [number, string][]) { ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(mx, dy); ctx.lineTo(mx + Math.sin(ang) * dr, dy - Math.cos(ang) * dr); ctx.stroke(); }
      text(ctx, "twist " + Math.round((ta * 180) / Math.PI) + " deg, limit +-" + Math.round((twistLim * 180) / Math.PI), mx, dy + dr + 16, cl.ct ? c.a2 : c.mut, 11, "center");
      text(ctx, "grey: q; blue: clamped swing x twist" + (cl.ct || cl.cs ? " (clamped)" : ""), 8, 16, c.ink, 12); },
    extra(bar, refresh) { slider(bar, "twist limit", 10, 90, 5, 50, (v) => { twistLim = (v * Math.PI) / 180; refresh(); }); slider(bar, "swing cone", 10, 120, 5, 70, (v) => { cone = (v * Math.PI) / 180; refresh(); }); } };
  return run(el, d, animated);
};
