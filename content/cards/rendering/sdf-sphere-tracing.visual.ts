import { define, backdrop, tag, pixels, vignette, ramp, type RGB } from "../../../packages/visuals/src/kit.ts";
// Sphere tracing, run for real. A scene made only of distance functions (two spheres joined by a polynomial smooth
// minimum with k = 0.25, a torus and a ground plane) is ray marched per pixel: step forward by the distance to the
// nearest surface, stop when it drops below 0.001 or after 128 steps or 20 units. Left: the shaded result, with the
// normal from central differences of the distance and a soft shadow traced the same way. Right: the same rays
// coloured by how many steps each took, so grazing rays along silhouettes and the horizon show up bright.
const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const map = (x: number, y: number, z: number) => { const s1 = Math.hypot(x + 0.55, y - 0.15, z) - 0.6, s2 = Math.hypot(x - 0.25, y - 0.55, z + 0.1) - 0.42; const blob = smin(s1, s2, 0.25);
  const tq = Math.hypot(Math.hypot(x - 1.05, z - 0.2) - 0.42, y - 0.05) - 0.15; const pl = y + 0.45; return Math.min(blob, tq, pl); };
const MAXS = 128, EPS = 0.001, FAR = 20;
const cam = (u: number, v: number, asp: number) => { const ro = [0, 0.5, -3.4]; let dx = (u - 0.5) * 2 * asp, dy = (0.5 - v) * 2 - 0.12, dz = 1.9; const l = Math.hypot(dx, dy, dz); return { ro, rd: [dx / l, dy / l, dz / l] }; };
const march = (ro: number[], rd: number[]) => { let t = 0; for (let i = 1; i <= MAXS; i++) { const d = map(ro[0] + rd[0] * t, ro[1] + rd[1] * t, ro[2] + rd[2] * t); if (d < EPS) return { t, i, hit: true }; t += d; if (t > FAR) return { t, i, hit: false }; } return { t, i: MAXS, hit: false }; };
const heat = ramp([[0, "#0b1020"], [0.15, "#2b3a8c"], [0.35, "#7c3aed"], [0.6, "#f43f5e"], [0.85, "#f59e0b"], [1, "#fff7d6"]]);
export default define({ domain: "rendering", seed: 3, params: { steps: MAXS, epsilon: EPS, far: FAR, smin_k: 0.25 }, illustrative: false, animated: false,
  alt: "Two renders of the same scene side by side. On the left, a soft-shaded image of two spheres melted smoothly into one blob, a ring floating beside it and a ground plane with soft shadows, all drawn from distance functions with no triangles. On the right, the same view as a heatmap of how many steps each ray needed: open sky and flat faces are dark blue, while the outlines of the shapes and the far horizon glow orange and white because rays there creep along close to a surface.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const pw = 296, ph = 262, y0 = 52, xa = 16, xb = 640 - 16 - pw; const asp = pw / ph; const L = [-0.5, 0.8, -0.35]; const ll = Math.hypot(...L); const ld = L.map((c) => c / ll);
    pixels(g, xa, y0, pw, ph, (u, v, out) => { const { ro, rd } = cam(u, v, asp); const r = march(ro, rd); if (!r.hit) { const s = 0.5 + 0.5 * rd[1]; out[0] = 0.16 + 0.2 * s; out[1] = 0.22 + 0.25 * s; out[2] = 0.34 + 0.32 * s; return; }
      const p = [ro[0] + rd[0] * r.t, ro[1] + rd[1] * r.t, ro[2] + rd[2] * r.t], e = 0.001; const n = [map(p[0] + e, p[1], p[2]) - map(p[0] - e, p[1], p[2]), map(p[0], p[1] + e, p[2]) - map(p[0], p[1] - e, p[2]), map(p[0], p[1], p[2] + e) - map(p[0], p[1], p[2] - e)]; const nl = Math.hypot(...n); for (let k = 0; k < 3; k++) n[k] /= nl;
      let sh = 1, t = 0.02; for (let k = 0; k < 48 && t < 6; k++) { const d = map(p[0] + ld[0] * t, p[1] + ld[1] * t, p[2] + ld[2] * t); if (d < 1e-4) { sh = 0; break; } sh = Math.min(sh, (8 * d) / t); t += Math.min(Math.max(d, 0.01), 0.3); }
      const dif = Math.max(0, n[0] * ld[0] + n[1] * ld[1] + n[2] * ld[2]) * Math.max(0, sh); const amb = 0.18 + 0.14 * n[1]; const ground = p[1] < -0.449; const base: RGB = ground ? (((Math.floor(p[0] * 2) + Math.floor(p[2] * 2)) & 1) ? [0.5, 0.5, 0.55] : [0.38, 0.38, 0.44]) : p[0] > 0.6 ? [0.95, 0.62, 0.25] : [0.35, 0.75, 0.95];
      const fog = Math.exp(-0.06 * r.t); for (let k = 0; k < 3; k++) out[k] = (base[k] * (amb + 0.95 * dif)) * fog + 0.25 * (1 - fog); }, 1);
    pixels(g, xb, y0, pw, ph, (u, v, out) => { const { ro, rd } = cam(u, v, asp); const r = march(ro, rd); const c = heat(Math.min(1, r.i / 64)); out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; }, 1);
    vignette(g); tag(g, "shaded: distance functions only", xa, 34, { maxW: pw }); tag(g, "steps per ray (dark 1, white 64+)", xb, 34, { maxW: pw }); tag(g, "smooth-min blob, torus, ground plane; stop at 0.001, 128 steps or 20 units", 320, y0 + ph + 18, { align: "center", size: 10, maxW: 600 }); } });
