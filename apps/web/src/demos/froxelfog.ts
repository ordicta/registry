import { run, C, text, slider, type Demo } from "./kit.ts";
// Froxel volumetric fog shaped like Godot's volumetric_fog_process.glsl (MIT), seen from above: a view frustum cut into
// columns across the screen and depth slices whose far edge is length x u^spread. Each froxel gets light from a lamp that
// circles the scene (blocked by a wall, scaled by a Henyey-Greenstein phase term), then every column is walked front to
// back: transmittance T = exp(-density x slice length), light added as (L - L T) / density x T so far. The strip at the
// bottom is what each screen column sees: background x T + accumulated light. Every frame is computed from k alone.
const COLS = 28, SL = 20, LEN = 10;
const hg = (c: number, g: number) => (1 - g * g) / (4 * Math.PI * Math.pow(1 + g * g - 2 * g * c, 1.5));
function cross2(ax: number, ay: number, bx: number, by: number) { return ax * by - ay * bx; }
function segHit(px: number, py: number, qx: number, qy: number, ax: number, ay: number, bx: number, by: number) { const rx = qx - px, ry = qy - py, sx = bx - ax, sy = by - ay, d = cross2(rx, ry, sx, sy); if (Math.abs(d) < 1e-9) return false; const t = cross2(ax - px, ay - py, sx, sy) / d, u = cross2(ax - px, ay - py, rx, ry) / d; return t > 0 && t < 1 && u > 0 && u < 1; }
export function solve(k: number, density: number, spread: number, g: number) {
  const ang = (k / 240) * Math.PI * 2, lx = 1.8 * Math.cos(ang), lz = 5.5 + 3.2 * Math.sin(ang); const W0 = [-0.2, 4.2], W1 = [1.6, 4.6];
  const zAt = (u: number) => LEN * Math.pow(u, spread); const light = new Float32Array(COLS * SL); const strip = new Float32Array(COLS * 2);
  for (let c = 0; c < COLS; c++) { const s = -1 + (2 * (c + 0.5)) / COLS; let acc = 0, T = 1, prev = 0;
    for (let i = 0; i < SL; i++) { const z = zAt((i + 0.5) / SL), x = s * z * 0.5; let L = 0;
      if (!segHit(x, z, lx, lz, W0[0], W0[1], W1[0], W1[1])) { const dx = lx - x, dz = lz - z, d2 = dx * dx + dz * dz, d = Math.sqrt(d2); const vx = x / Math.hypot(x, z), vz = z / Math.hypot(x, z); const cos = (-dx / d) * vx + (-dz / d) * vz; L = (6 / (1 + d2)) * hg(-cos, g) * 4 * Math.PI * 0.25; }
      light[c * SL + i] = L; const zEnd = zAt((i + 1) / SL); const len = Math.abs(zEnd - prev); void z; const t = Math.exp(-len * density); const sc = L * density; acc += ((sc - sc * t) / Math.max(density, 1e-5)) * T; T *= t; prev = zEnd; }
    strip[c * 2] = acc; strip[c * 2 + 1] = T; }
  return { light, strip, lx, lz, W0, W1, zAt };
}
export default (el: HTMLElement, animated: boolean) => {
  let density = 0.25, spread = 2, g = 0.4; const N = 240;
  const d: Demo = { frames: N, fps: 30, aspect: 0.78, caption: "Froxel fog seen from above. The camera sits at the bottom; the view frustum is cut into columns (across the screen) and depth slices that get longer with distance. A lamp circles the scene and a wall blocks part of its light, so a shadow wedge moves through the fog. Each froxel's brightness is the light it scatters towards the camera. The strip at the bottom is what each screen column sees after walking its froxels front to back: accumulated light, plus the background dimmed by the remaining transmittance. Sliders: fog density, depth spread (higher puts more slices near the camera) and the phase function's forward bias g.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const S = solve(k, density, spread, g);
      const ox = w / 2, oy = h * 0.8, sc = Math.min((h * 0.72) / LEN, w / (LEN * 1.1)); const P = (x: number, z: number): [number, number] => [ox + x * sc, oy - z * sc];
      for (let cI = 0; cI < COLS; cI++) for (let i = 0; i < SL; i++) { const z0 = S.zAt(i / SL), z1 = S.zAt((i + 1) / SL), s0 = -1 + (2 * cI) / COLS, s1 = s0 + 2 / COLS; const q = [P(s0 * z0 * 0.5, z0), P(s1 * z0 * 0.5, z0), P(s1 * z1 * 0.5, z1), P(s0 * z1 * 0.5, z1)];
        const v = 1 - Math.exp(-3 * S.light[cI * SL + i]); ctx.fillStyle = "rgba(255," + Math.round(180 + 60 * v) + "," + Math.round(90 + 120 * v) + "," + (0.05 + 0.85 * v).toFixed(3) + ")"; ctx.beginPath(); ctx.moveTo(...q[0]); for (const p of q.slice(1)) ctx.lineTo(...p); ctx.closePath(); ctx.fill(); ctx.strokeStyle = c.line; ctx.lineWidth = 0.5; ctx.stroke(); }
      ctx.strokeStyle = c.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(...P(S.W0[0], S.W0[1])); ctx.lineTo(...P(S.W1[0], S.W1[1])); ctx.stroke();
      const [lx, ly] = P(S.lx, S.lz); ctx.fillStyle = "#ffd36b"; ctx.beginPath(); ctx.arc(lx, ly, 6, 0, 7); ctx.fill();
      ctx.fillStyle = c.a1; ctx.beginPath(); ctx.arc(ox, oy, 5, 0, 7); ctx.fill(); text(ctx, "camera", ox + 8, oy + 4, c.mut, 11);
      const sy = h - 22, sw = (w - 16) / COLS; for (let cI = 0; cI < COLS; cI++) { const L = S.strip[cI * 2], T = S.strip[cI * 2 + 1]; const q = 1 - Math.exp(-4 * L); const r = Math.min(1, 0.12 * T + q), gg = Math.min(1, 0.14 * T + q * 0.85), b = Math.min(1, 0.22 * T + q * 0.55); ctx.fillStyle = "rgb(" + Math.round(255 * r) + "," + Math.round(255 * gg) + "," + Math.round(255 * b) + ")"; ctx.fillRect(8 + cI * sw, sy, sw + 0.5, 16); }
      text(ctx, "screen: light + background x T", 8, sy - 5, c.mut, 11); text(ctx, "froxels (top view)", 8, 14, c.mut, 11); },
    extra(bar, refresh) { slider(bar, "density", 0.02, 1, 0.02, density, (v) => { density = v; refresh(); }); slider(bar, "depth spread", 1, 3, 0.1, spread, (v) => { spread = v; refresh(); }); slider(bar, "phase g", -0.6, 0.9, 0.05, g, (v) => { g = v; refresh(); }); } };
  return run(el, d, animated);
};
