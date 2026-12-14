import { define, backdrop, tag, pal, dot, glowLine, rrect, clamp, mix, rng, pixels, noise2, fbm } from "../../../packages/visuals/src/kit.ts";
// Black hole lensing, rendered for real per pixel: each ray marches 128 fixed steps through a unit sphere, bending toward
// the centre by step x power / r^2 (faded near the edge), accumulating a thin noisy disc in the local xy plane front to back
// with a hot-to-dark colour ramp; inside the core radius the colour is black and opaque. The camera sits slightly above the disc.
const STEPS = 128, STEP = 0.0071 * 2.2, POWER = 0.3, CORE = 0.13, WIDTH = 0.03;
export default define<{ n: (x: number, y: number) => number }>({ domain: "rendering", seed: 13, params: { steps: STEPS, power: POWER, coreRadius: CORE, discWidth: WIDTH }, illustrative: false, animated: false, seconds: 0, stillAt: 0,
  alt: "A black hole on a dark starry background. A glowing orange ring of disc light wraps all the way round a black shadow: the thin disc lies nearly edge-on, and because rays bend round the centre its far side is lifted into view above and below the shadow. The ring is brightest and hottest at its inner edge and dims to dark red outwards, with faint streaks from the rotating noise.",
  setup() { return { n: fbm(noise2(13), 4) }; },
  draw(g, S) { backdrop(g, "rendering", false); const tilt = 0.32; const ct = Math.cos(tilt), st = Math.sin(tilt);
    pixels(g, 0, 0, 640, 360, (u, v, out) => { const sx = (u * 640 - 320) / 150, sy = (v * 360 - 180) / 150; const star = (Math.sin(u * 913.1 + v * 77.7) * 43758.5) % 1; out[0] = out[1] = out[2] = star > 0.9965 ? 0.8 : 0.02;
      const dx0 = sx * 0.35, dy0 = -sy * 0.35; let o = [0, -3, 0]; let d = [dx0, 1, dy0]; const L = Math.hypot(d[0], d[1], d[2]); d = d.map((x) => x / L);
      // enter sphere r=1
      const b = o[0] * d[0] + o[1] * d[1] + o[2] * d[2], c = o[0] ** 2 + o[1] ** 2 + o[2] ** 2 - 1, h = b * b - c; if (h < 0) return; let p = [o[0] + d[0] * (-b - Math.sqrt(h)), o[1] + d[1] * (-b - Math.sqrt(h)), o[2] + d[2] * (-b - Math.sqrt(h))];
      let col = [0, 0, 0], a = 0;
      for (let i = 0; i < STEPS && a < 0.99; i++) { const r = Math.hypot(p[0], p[1], p[2]); if (r > 1.05) break; const fade = clamp((1 - r) / 0.5); const m = (STEP * POWER) / (r * r) * fade; d = [d[0] - (p[0] / r) * m, d[1] - (p[1] / r) * m, d[2] - (p[2] / r) * m]; const dl = Math.hypot(d[0], d[1], d[2]); d = d.map((x) => x / dl); p = [p[0] + d[0] * STEP, p[1] + d[1] * STEP, p[2] + d[2] * STEP];
        const lx = p[0], ly = p[1] * ct - p[2] * st, lz = p[1] * st + p[2] * ct; const rr = Math.hypot(lx, ly, lz);
        if (rr < CORE) { col = col.map((x) => x * 1); a = 1; break; }
        const xy = Math.hypot(lx, ly), ang = Math.atan2(ly, lx) + xy * 4.27; const nz = S.n(Math.cos(ang) * xy * 6 + 3, Math.sin(ang) * xy * 6 + 3); const band = WIDTH * (0.6 + nz); const radial = clamp(1 - xy); const al = clamp(1 - Math.abs(lz) / band) * radial * (0.4 + nz) * 0.9;
        const k = clamp((xy - 0.15) / 0.75); const ramp = k < 0.45 ? [mix(2.4, 0.5, k / 0.45), mix(1.6, 0.15, k / 0.45), mix(0.8, 0.06, k / 0.45)] : [mix(0.5, 0, (k - 0.45) / 0.55), mix(0.15, 0, (k - 0.45) / 0.55), mix(0.06, 0, (k - 0.45) / 0.55)];
        const w = (1 - a) * al; col = [col[0] + ramp[0] * w, col[1] + ramp[1] * w, col[2] + ramp[2] * w]; a = a + w; }
      out[0] = col[0] + out[0] * (1 - a); out[1] = col[1] + out[1] * (1 - a); out[2] = col[2] + out[2] * (1 - a); }, 0.5);
    tag(g, "128 steps, each bent toward the centre by step x power / r^2", 18, 22, { maxW: 480 }); } });
