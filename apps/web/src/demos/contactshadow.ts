import { run, C, text, slider, type Demo } from "./kit.ts";
// Screen-space contact shadows as in Filament's surface_shadowing.fs (Apache-2.0). A small scene is ray cast once into a
// depth buffer (reversed depth: 1 near, 0 far). Each frame the sun turns; every pixel marches a short ray towards it in
// screen space: N samples, first sample jittered with interleaved gradient noise, tolerance from an equal-length ray along
// the view axis, hit when 0 < sceneDepth - rayDepth < 2 x tolerance, faded near the screen edge.
// The regular shadow is a stand-in for a shadow map: an exact shadow ray started 0.25 m along the light (its "bias"),
// which is what loses the small contact shadows. Left half: that shadow only. Right half: plus contact shadows.
type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a: V, s: number): V => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = (a: V): V => mul(a, 1 / Math.hypot(a[0], a[1], a[2])), cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
type Prim = { k: "s"; c: V; r: number; col: V } | { k: "b"; lo: V; hi: V; col: V };
const SCENE: Prim[] = [
  { k: "b", lo: [-1.5, 0, 0.1], hi: [-0.8, 0.7, 0.8], col: [0.75, 0.55, 0.4] },
  { k: "s", c: [0.75, 0.45, 0.2], r: 0.45, col: [0.55, 0.65, 0.85] },
  { k: "b", lo: [0.02, 0, 1.15], hi: [0.12, 1.3, 1.25], col: [0.8, 0.8, 0.8] },
  ...[[-0.3, -0.6], [0.2, -0.9], [1.5, -0.5], [-0.9, -0.8], [0.35, -0.3]].map(([x, z], i) => ({ k: "s" as const, c: [x, 0.09 + 0.03 * (i % 2), z] as V, r: 0.1 + 0.03 * (i % 2), col: [0.7, 0.68, 0.62] as V })),
];
function hit(o: V, d: V, tmax = 1e9): { t: number; n: V; col: V } | null { let best: { t: number; n: V; col: V } | null = null;
  if (d[1] < -1e-6) { const t = -o[1] / d[1]; if (t > 1e-4 && t < tmax) best = { t, n: [0, 1, 0], col: [0.42, 0.48, 0.4] }; }
  for (const p of SCENE) { if (p.k === "s") { const oc = sub(o, p.c), b = dot(oc, d), cc = dot(oc, oc) - p.r * p.r, h = b * b - cc; if (h < 0) continue; const t = -b - Math.sqrt(h); if (t > 1e-4 && t < (best ? best.t : tmax)) best = { t, n: norm(sub(add(o, mul(d, t)), p.c)), col: p.col }; }
    else { let t0 = -1e9, t1 = 1e9, ax = 0, sg = 1; for (let a = 0; a < 3; a++) { const inv = 1 / (d[a] || 1e-9); let ta = (p.lo[a] - o[a]) * inv, tb = (p.hi[a] - o[a]) * inv; const s = ta > tb ? 1 : -1; if (ta > tb) [ta, tb] = [tb, ta]; if (ta > t0) { t0 = ta; ax = a; sg = s; } t1 = Math.min(t1, tb); } if (t0 < t1 && t0 > 1e-4 && t0 < (best ? best.t : tmax)) { const n: V = [0, 0, 0]; n[ax] = sg; best = { t: t0, n, col: p.col }; } } }
  return best; }
const EYE: V = [0.1, 2.7, -2.9], TGT: V = [0, 0.15, 0.05], FOV = 0.9, NEAR = 0.1; const FWD = norm(sub(TGT, EYE)), RIGHT = norm(cross([0, 1, 0], FWD)), UP = cross(FWD, RIGHT);
export const ign = (x: number, y: number) => { const f = (v: number) => v - Math.floor(v); return f(52.9829189 * f(x * 0.06711056 + y * 0.00583715)); };
export default (el: HTMLElement, animated: boolean) => {
  const F = 600, RW = 176, RH = 110, A = RW / RH, tf = Math.tan(FOV / 2); let steps = 8, dist = 0.3;
  const proj = (p: V): V => { const q = sub(p, EYE), z = dot(q, FWD); return [0.5 + dot(q, RIGHT) / (z * tf * A) * 0.5, 0.5 - dot(q, UP) / (z * tf) * 0.5, NEAR / z]; };
  const depth = new Float32Array(RW * RH), pos: (V | null)[] = [], nrm: V[] = [], alb: V[] = [];
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const u = ((x + 0.5) / RW) * 2 - 1, v = 1 - ((y + 0.5) / RH) * 2; const d = norm(add(FWD, add(mul(RIGHT, u * tf * A), mul(UP, v * tf)))); const h = hit(EYE, d); const i = y * RW + x;
    if (h) { const p = add(EYE, mul(d, h.t)); pos[i] = p; nrm[i] = h.n; alb[i] = h.col; depth[i] = NEAR / dot(sub(p, EYE), FWD); } else { pos[i] = null; nrm[i] = [0, 1, 0]; alb[i] = [0, 0, 0]; depth[i] = 0; } }
  const off = document.createElement("canvas"); off.width = RW; off.height = RH; const octx = off.getContext("2d")!; const img = octx.createImageData(RW, RH);
  const contact = (i: number, x: number, y: number, L: V) => { const p = pos[i]!; const s = proj(p), e = proj(add(p, mul(L, dist))); const zs = dot(sub(p, EYE), FWD); const ve = NEAR / Math.max(zs - dist, NEAR);
    const dt = 1 / steps, tol = Math.abs(ve - s[2]) * dt; let t = dt * (ign(x, y) - 0.5) + dt, occ = 0, qx = s[0], qy = s[1];
    for (let k = 0; k < steps; k++, t += dt) { qx = s[0] + (e[0] - s[0]) * t; qy = s[1] + (e[1] - s[1]) * t; const qz = s[2] + (e[2] - s[2]) * t; const px = Math.floor(qx * RW), py = Math.floor(qy * RH); if (px < 0 || py < 0 || px >= RW || py >= RH) break; const dz = depth[py * RW + px] - qz; if (Math.abs(tol - dz) < tol) { occ = 1; break; } }
    const fx = Math.max(12 * Math.abs(qx - 0.5) - 5, 0), fy = Math.max(12 * Math.abs(qy - 0.5) - 5, 0); return occ * Math.min(1, Math.max(0, 1 - (fx * fx + fy * fy))); };
  const d: Demo = { frames: F, fps: 30, aspect: 0.66, caption: "Contact shadows from the depth buffer. A low sun swings from one side of a small scene to the other. Left half: only a stand-in for a shadow map, an exact shadow ray pushed 0.25 m along the light like a depth bias, so objects float with no dark line where they touch the floor. Right half: the same plus screen-space contact shadows, a short march towards the sun through the depth buffer, which puts the contact lines back under the pebbles, the ball and the box", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const az = Math.PI + 0.25 + (0.5 - 0.5 * Math.cos((k / F) * Math.PI * 2)) * (Math.PI - 0.5), el = 0.42; // sweeps from the left, past the camera side, to the right
      const L = norm([Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)]);
      let hits = 0; const D = img.data;
      for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const i = y * RW + x, o = i * 4; const p = pos[i]; if (!p) { D[o] = 40; D[o + 1] = 52; D[o + 2] = 70; D[o + 3] = 255; continue; }
        const n = nrm[i], nl = Math.max(0, dot(n, L)); let vis = nl > 0 && !hit(add(p, mul(L, 0.25)), L) ? 1 : 0; if (x >= RW / 2 && vis > 0) { const oc = contact(i, x, y, L); if (oc > 0) hits++; vis *= 1 - oc; }
        const lit = 0.22 + 0.9 * nl * vis; for (let ch = 0; ch < 3; ch++) D[o + ch] = Math.min(255, alb[i][ch] * lit * 255); D[o + 3] = 255; }
      octx.putImageData(img, 0, 0); const ih = h - 34, iw = Math.min(w - 16, ih * A), ix = (w - iw) / 2; ctx.imageSmoothingEnabled = true; ctx.drawImage(off, ix, 20, iw, iw / A);
      ctx.strokeStyle = c.ink; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(ix + iw / 2, 20); ctx.lineTo(ix + iw / 2, 20 + iw / A); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, "shadow map only", ix + 4, 14, c.mut, 10); text(ctx, "+ contact (" + steps + " steps, " + dist.toFixed(2) + " m)", ix + iw, 14, c.ink, 10, "right");
      text(ctx, "sun azimuth " + Math.round(((az * 180) / Math.PI) % 360) + " deg; contact hits this frame: " + hits, 8, h - 6, c.mut, 10);
    }, extra(bar, refresh) { slider(bar, "steps", 2, 16, 1, steps, (v) => { steps = v; refresh(); }); slider(bar, "distance", 0.1, 0.8, 0.05, dist, (v) => { dist = v; refresh(); }); } };
  return run(el, d, animated);
};
