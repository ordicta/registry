import { define, backdrop, tag, pixels, vignette, type RGB } from "../../../packages/visuals/src/kit.ts";
// Triplanar mapping, run for real. Four ray-traced views of the same rock-like object (a sphere with a box cut into a
// rounded union, no UVs) under one light. Texture coordinates come only from the object-space position, as in Godot's
// generated triplanar shader: the x weight samples (-z, y), the y weight (x, z), the z weight (x, y), and weights are
// |normal| ^ sharpness divided by their sum. Panel 1 uses the y projection alone; panels 2 and 3 blend all three at
// sharpness 1 and 8; panel 4 paints the weights as red, green and blue.
const brick = (u: number, v: number): RGB => { const row = Math.floor(v * 4); const uu = u * 2 + (row & 1) * 0.5; const fu = uu - Math.floor(uu), fv = v * 4 - row; if (fu < 0.06 || fv < 0.1) return [0.8, 0.78, 0.72]; const t = Math.sin(Math.floor(uu) * 12.9 + row * 78.2) * 43758.5; const r = t - Math.floor(t); return [0.58 + 0.25 * r, 0.25 + 0.08 * r, 0.17 + 0.05 * r]; };
// distance to a sphere smoothly merged with a rounded box, sphere traced; normal from central differences
const sdf = (x: number, y: number, z: number) => { const s = Math.hypot(x, y, z) - 0.62; const qx = Math.abs(x - 0.25) - 0.42, qy = Math.abs(y + 0.25) - 0.3, qz = Math.abs(z) - 0.42; const b = Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - 0.05; const k = 0.12, h = Math.min(1, Math.max(0, 0.5 + (0.5 * (b - s)) / k)); return b + (s - b) * h - k * h * (1 - h); };
export default define({ domain: "rendering", seed: 5, params: { views: 4, sharpness: "1 and 8", texture: "procedural brick" }, illustrative: false, animated: false,
  alt: "Four views of the same lumpy rock shape made from a sphere melted into a box, lit from the upper left, with a brick texture applied without any texture coordinates. In the first, bricks are projected only from above, so the sides show long vertical streaks. In the second and third, the bricks are projected along all three axes and blended by the surface normal, looking even on every side, with a softer blend at sharpness 1 and crisp seams at sharpness 8. The fourth paints the three blend weights as red, green and blue.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const pw = 146, gap = 10, x0 = (640 - 4 * pw - 3 * gap) / 2, y0 = 92; const yaw = 0.7, pitch = 0.42, ca = Math.cos(yaw), sa = Math.sin(yaw), cb = Math.cos(pitch), sb = Math.sin(pitch);
    const rot = (x: number, y: number, z: number) => { const x1 = x * ca - z * sa, z1 = x * sa + z * ca; return [x1, y * cb - z1 * sb, y * sb + z1 * cb]; };
    const L = (() => { const l = rot(-0.5, 0.75, -0.45); const n = Math.hypot(l[0], l[1], l[2]); return [l[0] / n, l[1] / n, l[2] / n]; })(); const rd = rot(0, 0, 1);
    const modes: [number, number, string][] = [[0, 1, "top projection only"], [1, 1, "triplanar, sharpness 1"], [1, 8, "triplanar, sharpness 8"], [2, 4, "weights: red x, green y, blue z"]];
    modes.forEach(([mode, sharp, label], i) => { const px = x0 + i * (pw + gap);
      pixels(g, px, y0, pw, pw, (u, v, out) => { const ro = rot((u - 0.5) * 2.3, (0.5 - v) * 2.3, -4); let t = 0, hit = false; for (let k = 0; k < 90; k++) { const d = sdf(ro[0] + rd[0] * t, ro[1] + rd[1] * t, ro[2] + rd[2] * t); if (d < 0.0015) { hit = true; break; } t += d; if (t > 8) break; }
        if (!hit) { out[0] = 0.05; out[1] = 0.06; out[2] = 0.09; return; } const P = [ro[0] + rd[0] * t, ro[1] + rd[1] * t, ro[2] + rd[2] * t], e = 0.002;
        let nx = sdf(P[0] + e, P[1], P[2]) - sdf(P[0] - e, P[1], P[2]), ny = sdf(P[0], P[1] + e, P[2]) - sdf(P[0], P[1] - e, P[2]), nz = sdf(P[0], P[1], P[2] + e) - sdf(P[0], P[1], P[2] - e); const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        let wx = Math.pow(Math.abs(nx), sharp), wy = Math.pow(Math.abs(ny), sharp), wz = Math.pow(Math.abs(nz), sharp); const sm = wx + wy + wz; wx /= sm; wy /= sm; wz /= sm; const S = 1.5;
        let c: RGB; if (mode === 2) c = [wx, wy, wz]; else if (mode === 0) c = brick(P[0] * S, P[2] * S); else { const a = brick(-P[2] * S, P[1] * S), b = brick(P[0] * S, P[2] * S), q = brick(P[0] * S, P[1] * S); c = [a[0] * wx + b[0] * wy + q[0] * wz, a[1] * wx + b[1] * wy + q[1] * wz, a[2] * wx + b[2] * wy + q[2] * wz]; }
        const lam = mode === 2 ? 0.75 + 0.25 * Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]) : 0.22 + 0.9 * Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]); out[0] = c[0] * lam; out[1] = c[1] * lam; out[2] = c[2] * lam; });
      tag(g, label, px + pw / 2, y0 + pw + 22, { align: "center", size: 10, maxW: pw + gap }); });
    tag(g, "One brick texture, no UVs: projected along x, y and z and blended by the surface normal", 320, 40, { align: "center", maxW: 600 });
    tag(g, "weight = |normal| ^ sharpness, divided by the sum of the three", 320, 66, { align: "center", size: 10, maxW: 600 }); vignette(g, 0.35); } });
