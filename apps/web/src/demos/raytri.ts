import { run, C, text, type Demo } from "./kit.ts";
// Moller-Trumbore ray-triangle intersection, as in glm gtx/intersect.inl (MIT): p = dir x e2, det = e1 . p; u = s . p
// tested against 0..det before q = s x e1 and v = dir . q; one division at the end gives t, u and v. glm treats both
// faces as hits and does not reject t < 0; this demo reports t < 0 as "behind" so you can see why callers must.
export type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export interface Hit { hit: boolean; u: number; v: number; t: number; why: string }
export function mt(o: V, d: V, v0: V, v1: V, v2: V): Hit {
  const e1 = sub(v1, v0), e2 = sub(v2, v0), p = cross(d, e2), det = dot(e1, p);
  if (det === 0) return { hit: false, u: 0, v: 0, t: 0, why: "parallel (det = 0)" };
  const s = sub(o, v0), u = dot(s, p);
  if (det > 0 ? u < 0 || u > det : u > 0 || u < det) return { hit: false, u: u / det, v: 0, t: 0, why: u / det < 0 ? "u < 0" : "u > 1" };
  const q = cross(s, e1), v = dot(d, q);
  if (det > 0 ? v < 0 || u + v > det : v > 0 || u + v < det) return { hit: false, u: u / det, v: v / det, t: 0, why: v / det < 0 ? "v < 0" : "u + v > 1" };
  const inv = 1 / det; return { hit: true, u: u * inv, v: v * inv, t: dot(e2, q) * inv, why: det > 0 ? "front face" : "back face" };
}
export const TRI: [V, V, V] = [[-1.2, 0, -0.8], [1.3, 0, -0.5], [0, 0, 1.3]];
export default (el: HTMLElement, animated: boolean) => {
  const F = 360; let drag: V | null = null;
  const view = (p: V, yaw: number, w: number, h: number): [number, number] => { const cy = Math.cos(yaw), sy = Math.sin(yaw); const x = p[0] * cy - p[2] * sy, z = p[0] * sy + p[2] * cy; const s = Math.min(w, h * 1.3) * 0.2; return [w / 2 + x * s, h * 0.42 - (p[1] * 0.95 - z * 0.38) * s]; };
  let target: V = [0, 0, 0]; let W = 1, H = 1, YAW = 0.5;
  const d: Demo = { frames: F, fps: 30, aspect: 0.8, caption: "A ray from a moving origin aims at a point near a triangle. Möller–Trumbore tests u, then v, then u + v, and only divides once it knows the ray hits; drag to aim the ray yourself", render(ctx, w, h, k) {
      W = w; H = h; const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const ph = (k / F) * Math.PI * 2, yaw = 0.5 + 0.25 * Math.sin(ph); YAW = yaw;
      if (!drag) target = [0.9 * Math.cos(ph * 2) + 0.15, 0, 0.9 * Math.sin(ph * 3) + 0.1];
      const o: V = [1.6 * Math.cos(ph), 1.4 + 0.6 * Math.sin(ph * 2), 1.6 * Math.sin(ph) - 0.4]; const dir = sub(target, o);
      // tilt the triangle a little so both faces show over the loop
      const tilt = 0.35 * Math.sin(ph * 1.5), tri = TRI.map(([x, y, z]) => [x, y + z * tilt, z] as V) as [V, V, V];
      const r = mt(o, dir, ...tri); const P = (p: V) => view(p, yaw, w, h);
      ctx.beginPath(); tri.forEach((p, i) => { const [x, y] = P(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fillStyle = c.a1 + "22"; ctx.fill(); ctx.strokeStyle = c.a1; ctx.lineWidth = 1.5; ctx.stroke();
      ["v0", "v1", "v2"].forEach((s, i) => { const [x, y] = P(tri[i]); text(ctx, s, x + 5, y + 14, c.mut, 11); });
      const [ox, oy] = P(o); const end: V = r.hit && r.t > 0 ? [o[0] + dir[0] * r.t, o[1] + dir[1] * r.t, o[2] + dir[2] * r.t] : [o[0] + dir[0] * 1.6, o[1] + dir[1] * 1.6, o[2] + dir[2] * 1.6]; const [ex, ey] = P(end);
      ctx.strokeStyle = r.hit && r.t > 0 ? c.a2 : c.mut; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ex, ey); ctx.stroke(); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(ox, oy, 4, 0, 6.283); ctx.fill(); text(ctx, "origin", ox + 6, oy - 6, c.mut, 10);
      if (r.hit && r.t > 0) { ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(ex, ey, 5, 0, 6.283); ctx.fill(); }
      const [tx, ty] = P(target); ctx.strokeStyle = c.mut; ctx.beginPath(); ctx.arc(tx, ty, 6, 0, 6.283); ctx.stroke();
      const bars = h * 0.74, bw = w - 20; const bar = (y: number, label: string, val: number, ok: boolean) => { ctx.fillStyle = c.line; ctx.fillRect(70, y, bw - 60, 8); const x0 = 70 + (bw - 60) * 0.25, sc = (bw - 60) * 0.5; ctx.fillStyle = ok ? c.a1 : c.a2; const vx = Math.max(70, Math.min(70 + bw - 60, x0 + val * sc)); ctx.fillRect(Math.min(x0, vx), y, Math.abs(vx - x0) || 1, 8); ctx.fillStyle = c.mut; ctx.fillRect(x0, y - 2, 1, 12); ctx.fillRect(x0 + sc, y - 2, 1, 12); text(ctx, label + " " + val.toFixed(2), 10, y + 8, c.ink, 11); };
      bar(bars, "u", r.u, r.u >= 0 && r.u <= 1); bar(bars + 18, "v", r.v, r.v >= 0 && r.u + r.v <= 1); bar(bars + 36, "u+v", r.u + r.v, r.u + r.v <= 1);
      text(ctx, "bars: 0 to 1 marked", w - 10, bars - 8, c.mut, 10, "right");
      text(ctx, r.hit ? (r.t > 0 ? "hit (" + r.why + "), t = " + r.t.toFixed(2) : "glm says hit, but t = " + r.t.toFixed(2) + " is behind the origin") : "miss: " + r.why + (r.why.startsWith("u ") ? " (stopped before computing v)" : ""), 10, 20, r.hit && r.t > 0 ? c.a2 : c.ink, 12);
      text(ctx, "triangle (1-u-v) v0 + u v1 + v v2", 10, 36, c.mut, 10);
    }, pointer(x, y, kind) { if (kind === "up") return false; const s = Math.min(W, H * 1.3) * 0.2, xr = (x - W / 2) / s, zr = (y - H * 0.42) / (0.38 * s), cy = Math.cos(YAW), sy = Math.sin(YAW); const cl = (v: number) => Math.max(-2, Math.min(2, v)); drag = [cl(xr * cy + zr * sy), 0, cl(-xr * sy + zr * cy)]; target = drag; return true; } };
  return run(el, d, animated);
};
