import { run, C, text, slider, type Demo } from "./kit.ts";
// Screen-space reflections, in software. A tiny scene (a shiny floor and four boxes) is ray cast into a 120 x 76 colour
// and depth buffer while the camera pans. Floor pixels then reflect: the left half marches the reflected ray through
// the depth buffer (linear steps, then bisection, thickness test, as in Bevy's SSR), reusing the colour already on
// screen; the right half traces the same ray against the real boxes as a reference. Box tops cut off by the top edge
// cannot appear in the screen-space half, which is the method's main limit.
type V = [number, number, number];
const BOXES: { lo: V; hi: V; col: V }[] = [
  { lo: [-2.6, 0, 1.2], hi: [-1.6, 1.4, 2.2], col: [0.95, 0.55, 0.25] }, { lo: [-0.6, 0, 2.6], hi: [0.6, 2.6, 3.4], col: [0.35, 0.7, 1] },
  { lo: [1.3, 0, 0.6], hi: [2.1, 0.8, 1.4], col: [0.6, 0.9, 0.45] }, { lo: [2.8, 0, 3], hi: [3.8, 1.9, 4], col: [0.85, 0.45, 0.95] }];
const GW = 120, GH = 76;
function hitBox(o: V, d: V, b: { lo: V; hi: V }) { let t0 = 1e-4, t1 = 1e9, ax = -1; for (let a = 0; a < 3; a++) { const inv = 1 / (d[a] || 1e-9); let ta = (b.lo[a] - o[a]) * inv, tb = (b.hi[a] - o[a]) * inv; if (ta > tb) [ta, tb] = [tb, ta]; if (ta > t0) { t0 = ta; ax = a; } if (tb < t1) t1 = tb; if (t0 > t1) return null; } return { t: t0, ax }; }
function trace(o: V, d: V, floor: boolean) { let best = 1e9, col: V = [0, 0, 0], kind = 0, shade = 1; for (const b of BOXES) { const h = hitBox(o, d, b); if (h && h.t < best) { best = h.t; col = b.col; kind = 2; shade = h.ax === 0 ? 0.7 : h.ax === 1 ? 1 : 0.85; } }
  if (floor && d[1] < -1e-6) { const t = -o[1] / d[1]; if (t > 1e-4 && t < best) { best = t; kind = 1; } }
  if (kind === 0) { const s = 0.5 + 0.5 * d[1]; return { t: 1e9, kind, col: [0.25 + 0.2 * s, 0.32 + 0.25 * s, 0.45 + 0.35 * s] as V }; }
  if (kind === 1) { const x = o[0] + d[0] * best, z = o[2] + d[2] * best; const c = (Math.floor(x) + Math.floor(z)) & 1 ? 0.2 : 0.13; return { t: best, kind, col: [c, c, c + 0.03] as V }; }
  return { t: best, kind, col: [col[0] * shade, col[1] * shade, col[2] * shade] as V };
}
export default (el: HTMLElement, animated: boolean) => {
  let steps = 10; const BIS = 5, THICK = 0.6;
  const cv = document.createElement("canvas"); cv.width = GW; cv.height = GH; const g = cv.getContext("2d")!; const img = g.createImageData(GW, GH);
  const depth = new Float32Array(GW * GH), kind = new Uint8Array(GW * GH), colr = new Float32Array(GW * GH * 3), pos = new Float32Array(GW * GH * 3);
  const d: Demo = { frames: 600, fps: 30, aspect: 0.86, caption: "A camera pans over a shiny floor and four boxes; the left half reflects by marching rays through the depth buffer, the right half traces the real scene for comparison", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);
    const yaw = Math.sin((k / 600) * Math.PI * 2) * 0.55; const eye: V = [Math.sin(yaw) * -5.2 + 0.6, 2.1, -Math.cos(yaw) * 5.2 + 2.2]; const tgt: V = [0.6, 0.9, 2.2];
    let fx = tgt[0] - eye[0], fy = tgt[1] - eye[1], fz = tgt[2] - eye[2]; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
    let rx = fz, rz = -fx; const rl = Math.hypot(rx, rz); rx /= rl; rz /= rl; const ux = fy * rz, uy = fz * rx - fx * rz, uz = -fy * rx; const F = 1.25, asp = GW / GH;
    const proj = (p: V) => { const dx = p[0] - eye[0], dy = p[1] - eye[1], dz = p[2] - eye[2]; const z = dx * fx + dy * fy + dz * fz; if (z < 0.05) return null; const x = (dx * rx + dz * rz) / z * F, y = (dx * ux + dy * uy + dz * uz) / z * F; return [(x / asp * 0.5 + 0.5) * GW, (0.5 - y * 0.5) * GH, z] as const; };
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const sx = ((x + 0.5) / GW * 2 - 1) * asp / F, sy = (1 - (y + 0.5) / GH * 2) / F; let dx = fx + rx * sx + ux * sy, dy = fy + uy * sy, dz = fz + rz * sx + uz * sy; const dl = Math.hypot(dx, dy, dz); dx /= dl; dy /= dl; dz /= dl;
      const r = trace(eye, [dx, dy, dz], true); const i = y * GW + x; kind[i] = r.kind; colr.set(r.col, i * 3); const z = r.t * (dx * fx + dy * fy + dz * fz); depth[i] = r.kind ? z : 1e9; pos[i * 3] = eye[0] + dx * r.t; pos[i * 3 + 1] = eye[1] + dy * r.t; pos[i * 3 + 2] = eye[2] + dz * r.t; }
    let hits = 0, tries = 0;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x; let out: V = [colr[i * 3], colr[i * 3 + 1], colr[i * 3 + 2]];
      if (kind[i] === 1) { const P: V = [pos[i * 3], 0.001, pos[i * 3 + 2]]; let vx = P[0] - eye[0], vy = P[1] - eye[1], vz = P[2] - eye[2]; const vl = Math.hypot(vx, vy, vz); vx /= vl; vy /= vl; vz /= vl; const R: V = [vx, -vy, vz]; let refl: V;
        if (x < GW / 2) { tries++; const L = 7; const at = (t: number): V => [P[0] + R[0] * L * t, P[1] + R[1] * L * t, P[2] + R[2] * L * t];
          const dist = (t: number) => { const q = proj(at(t)); if (!q) return { ok: false, d: 1, u: 0, v: 0 }; const u = Math.floor(q[0]), v = Math.floor(q[1]); if (u < 0 || v < 0 || u >= GW || v >= GH) return { ok: false, d: 1, u, v }; return { ok: true, d: depth[v * GW + u] - q[2], u, v }; };
          let lo = 0, hi = -1; const jit = ((x * 7 + y * 13) % 8) / 8; for (let s = 0; s < steps; s++) { const t = (s + jit) / steps; const r = dist(t); if (!r.ok) break; if (r.d < 0) { hi = t; break; } lo = t; }
          let hit = false, hu = 0, hv = 0; if (hi > 0) { for (let b = 0; b < BIS; b++) { const m = (lo + hi) / 2; if (dist(m).d < 0) hi = m; else lo = m; } const r = dist(hi); if (r.ok && -r.d < THICK) { hit = true; hu = r.u; hv = r.v; } }
          if (hit) { hits++; const j = hv * GW + hu; refl = [colr[j * 3], colr[j * 3 + 1], colr[j * 3 + 2]]; } else refl = [0.3, 0.38, 0.5];
        } else refl = trace(P, R, false).col;
        out = [out[0] * 0.55 + refl[0] * 0.45, out[1] * 0.55 + refl[1] * 0.45, out[2] * 0.55 + refl[2] * 0.45]; }
      const o = i * 4; img.data[o] = Math.min(255, out[0] * 255); img.data[o + 1] = Math.min(255, out[1] * 255); img.data[o + 2] = Math.min(255, out[2] * 255); img.data[o + 3] = 255; }
    g.putImageData(img, 0, 0); const pw = w - 20, ph = Math.round(pw * GH / GW); ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 10, 26, pw, ph);
    ctx.fillStyle = c.a2; ctx.fillRect(10 + pw / 2 - 1, 26, 2, ph); text(ctx, "screen space", 12, 18, c.mut, 11); text(ctx, "ray traced reference", w - 12, 18, c.mut, 11, "right");
    const y0 = 26 + ph + 18; text(ctx, steps + " linear steps + " + BIS + " bisection steps", 10, y0, c.ink, 11);
    text(ctx, Math.round((100 * hits) / Math.max(1, tries)) + "% of floor rays hit something on screen", 10, y0 + 16, c.mut, 11);
    text(ctx, "box tops above the frame cannot be reflected", 10, y0 + 32, c.mut, 11); },
    extra(bar, refresh) { slider(bar, "steps", 2, 32, 1, steps, (v) => { steps = v; refresh(); }); } };
  return run(el, d, animated);
};
