import { define, backdrop, tag, pal, pixels, clamp } from "../../../packages/visuals/src/kit.ts";
// Screen-space reflections, run for real on a small ray-cast scene: a dark checker floor and five coloured boxes. Pass 1
// ray casts colour and view depth into a 400 x 225 buffer. Pass 2 reflects every floor pixel: the left half marches
// the reflected ray through the depth buffer (10 jittered linear steps, 5 bisection steps, thickness test, as in Bevy's
// SSR) and reuses the on-screen colour; the right half traces the real boxes as a reference. The tall box's top is
// above the frame, so its reflection is cut short on the screen-space side.
type V = [number, number, number];
const BW = 400, BH = 225;
const BOXES: { lo: V; hi: V; col: V }[] = [
  { lo: [-3.2, 0, 1.6], hi: [-2.0, 1.3, 2.8], col: [0.95, 0.5, 0.25] }, { lo: [-1.0, 0, 3.0], hi: [0.4, 9.0, 4.0], col: [0.3, 0.68, 1] },
  { lo: [1.0, 0, 0.9], hi: [1.9, 0.9, 1.8], col: [0.55, 0.92, 0.45] }, { lo: [2.5, 0, 3.2], hi: [3.7, 2.0, 4.4], col: [0.85, 0.42, 0.95] }, { lo: [-0.3, 0, -0.4], hi: [0.3, 0.45, 0.2], col: [1, 0.82, 0.35] }];
function hitBox(o: V, d: V, b: { lo: V; hi: V }) { let t0 = 1e-4, t1 = 1e9, ax = -1; for (let a = 0; a < 3; a++) { const inv = 1 / (d[a] || 1e-9); let ta = (b.lo[a] - o[a]) * inv, tb = (b.hi[a] - o[a]) * inv; if (ta > tb) [ta, tb] = [tb, ta]; if (ta > t0) { t0 = ta; ax = a; } if (tb < t1) t1 = tb; if (t0 > t1) return null; } return { t: t0, ax }; }
function trace(o: V, d: V, floor: boolean): { t: number; kind: number; col: V } { let best = 1e9, col: V = [0, 0, 0], kind = 0, sh = 1; for (const b of BOXES) { const h = hitBox(o, d, b); if (h && h.t < best) { best = h.t; col = b.col; kind = 2; sh = h.ax === 0 ? 0.68 : h.ax === 1 ? 1 : 0.84; } }
  if (floor && d[1] < -1e-6) { const t = -o[1] / d[1]; if (t > 1e-4 && t < best) { best = t; kind = 1; } }
  if (kind === 0) { const s = clamp(0.5 + 0.5 * d[1]); return { t: 1e9, kind, col: [0.06 + 0.1 * s, 0.09 + 0.14 * s, 0.16 + 0.22 * s] }; }
  if (kind === 1) { const x = o[0] + d[0] * best, z = o[2] + d[2] * best; const c = (Math.floor(x) + Math.floor(z)) & 1 ? 0.13 : 0.08; return { t: best, kind, col: [c, c, c + 0.03] }; }
  return { t: best, kind, col: [col[0] * sh, col[1] * sh, col[2] * sh] }; }
export default define({ domain: "rendering", seed: 31, params: { buffer: "400x225", linearSteps: 10, bisectionSteps: 5, thickness: 0.6 }, illustrative: true, animated: false,
  alt: "A dark checkered floor with five coloured boxes, seen from slightly above. The floor is shiny. On the left half the reflections come from marching rays through the depth buffer: they match the boxes, except that the tall blue box, whose top is cut off by the top of the frame, reflects only partly. On the right half the same floor is ray traced against the real boxes, so the tall box's full reflection appears. A glowing line divides the halves and labels name the two methods.",
  setup() { const eye: V = [0.4, 2.4, -5.4], tgt: V = [0.2, 1.0, 2.2]; let fx = tgt[0] - eye[0], fy = tgt[1] - eye[1], fz = tgt[2] - eye[2]; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl; let rx = fz, rz = -fx; const rl = Math.hypot(rx, rz); rx /= rl; rz /= rl; const ux = fy * rz, uy = fz * rx - fx * rz, uz = -fy * rx; const F = 1.2, asp = BW / BH;
    const proj = (p: V) => { const dx = p[0] - eye[0], dy = p[1] - eye[1], dz = p[2] - eye[2]; const z = dx * fx + dy * fy + dz * fz; if (z < 0.05) return null; const x = ((dx * rx + dz * rz) / z) * F, y = ((dx * ux + dy * uy + dz * uz) / z) * F; return [(x / asp * 0.5 + 0.5) * BW, (0.5 - y * 0.5) * BH, z] as const; };
    const depth = new Float32Array(BW * BH), kind = new Uint8Array(BW * BH), col = new Float32Array(BW * BH * 3), pos = new Float32Array(BW * BH * 3), out = new Float32Array(BW * BH * 3);
    for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) { const sx = (((x + 0.5) / BW) * 2 - 1) * asp / F, sy = (1 - ((y + 0.5) / BH) * 2) / F; let dx = fx + rx * sx + ux * sy, dy = fy + uy * sy, dz = fz + rz * sx + uz * sy; const dl = Math.hypot(dx, dy, dz); dx /= dl; dy /= dl; dz /= dl; const r = trace(eye, [dx, dy, dz], true); const i = y * BW + x; kind[i] = r.kind; col.set(r.col, i * 3); depth[i] = r.kind ? r.t * (dx * fx + dy * fy + dz * fz) : 1e9; pos[i * 3] = eye[0] + dx * r.t; pos[i * 3 + 2] = eye[2] + dz * r.t; }
    for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) { const i = y * BW + x; let o: V = [col[i * 3], col[i * 3 + 1], col[i * 3 + 2]];
      if (kind[i] === 1) { const P: V = [pos[i * 3], 0.001, pos[i * 3 + 2]]; let vx = P[0] - eye[0], vy = P[1] - eye[1], vz = P[2] - eye[2]; const vl = Math.hypot(vx, vy, vz); vx /= vl; vy /= vl; vz /= vl; const R: V = [vx, -vy, vz]; let refl: V = [0.12, 0.16, 0.24];
        if (x < BW / 2) { const L = 9; const dist = (t: number) => { const q = proj([P[0] + R[0] * L * t, P[1] + R[1] * L * t, P[2] + R[2] * L * t]); if (!q) return null; const u = Math.floor(q[0]), v = Math.floor(q[1]); if (u < 0 || v < 0 || u >= BW || v >= BH) return null; return { d: depth[v * BW + u] - q[2], j: v * BW + u }; };
          let lo = 0, hi = -1; const jit = ((x * 7 + y * 13) % 8) / 8; for (let s = 0; s < 10; s++) { const t = (s + jit) / 10, r = dist(t); if (!r) break; if (r.d < 0) { hi = t; break; } lo = t; }
          if (hi > 0) { for (let b = 0; b < 5; b++) { const m = (lo + hi) / 2, r = dist(m); if (r && r.d < 0) hi = m; else lo = m; } const r = dist(hi); if (r && -r.d < 0.6) refl = [col[r.j * 3], col[r.j * 3 + 1], col[r.j * 3 + 2]]; } }
        else refl = trace(P, R, false).col;
        o = [o[0] * 0.5 + refl[0] * 0.55, o[1] * 0.5 + refl[1] * 0.55, o[2] * 0.5 + refl[2] * 0.55]; }
      out.set(o, i * 3); }
    return { out }; },
  draw(g, s) { backdrop(g, "rendering", false); const O = s.out as Float32Array; const p = pal("rendering");
    pixels(g, 0, 0, 640, 360, (u, v, c) => { const x = Math.min(BW - 1, Math.floor(u * BW)), y = Math.min(BH - 1, Math.floor(v * BH)), i = (y * BW + x) * 3; c[0] = O[i]; c[1] = O[i + 1]; c[2] = O[i + 2]; }, 0.6);
    const { ctx } = g; ctx.save(); ctx.shadowColor = p.glow; ctx.shadowBlur = 10; ctx.fillStyle = p.glow; ctx.fillRect(319, 0, 2, 360); ctx.restore();
    tag(g, "screen-space reflections", 14, 22, { maxW: 290 }); tag(g, "ray traced reference", 626, 22, { align: "right", maxW: 290 });
    tag(g, "10 steps + 5 bisection, depth buffer only", 14, 340, { size: 10, maxW: 296 }); tag(g, "off-screen box top: missing on the left", 626, 340, { size: 10, align: "right", maxW: 296 }); } });
