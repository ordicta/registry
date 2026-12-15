import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix, noise2, pixels } from "../../../packages/visuals/src/kit.ts";
// Scene with a campfire (heat haze above), a pond (ripples) and a shockwave ring expanding from an impact.
const N = noise2(4);
function scene(x: number, y: number, out: number[]) { // x,y in pixels of the 640x360 frame
  // sky
  let r = mix(0.18, 0.45, y / 200), gg = mix(0.22, 0.5, y / 200), b = mix(0.4, 0.7, y / 200);
  if (y > 200) { r = 0.25; gg = 0.36; b = 0.2; const k = ((Math.floor(x / 8) + Math.floor(y / 8)) & 1) ? 0.03 : 0; r += k; gg += k; }
  // stripes to show distortion
  if (y > 60 && y < 200 && Math.floor(x / 14) % 2 === 0) { r *= 0.85; gg *= 0.88; }
  // pond
  const dx = (x - 470) / 110, dy = (y - 270) / 45; if (dx * dx + dy * dy < 1) { r = 0.15; gg = 0.38 + 0.08 * Math.sin(x * 0.2); b = 0.55; }
  // fire
  const fx = x - 150, fy = y - 250; if (fx * fx / 200 + fy * fy / 500 < 1 && y < 262) { r = 1; gg = 0.6 - fy * 0.01; b = 0.2; }
  if (Math.abs(x - 150) < 26 && y > 256 && y < 266) { r = 0.35; gg = 0.22; b = 0.12; }
  out[0] = r; out[1] = gg; out[2] = b; }
const waves: { at: number; x: number; y: number }[] = [{ at: 1.0, x: 320, y: 200 }, { at: 5.0, x: 300, y: 230 }];
export default define<null>({ domain: "rendering", seed: 4, params: { regions: 3 }, illustrative: true, animated: true, seconds: 8, stillAt: 0.3,
  alt: "A striped sky over grass, with a campfire on the left and a pond on the right. Above the fire the stripes shimmer and bend upward like heat haze, and inside the pond they ripple. A bright ring spreads outward from an impact in the middle, pushing the picture outward along the ring and fading as it grows.",
  setup: () => null,
  draw(g) { const T = g.t * 8.0; backdrop(g, "rendering", false); const { ctx } = g; const t = T;
    pixels(g, 0, 40, 640, 320, (u, v, out) => { let x = u * 640, y = 40 + v * 320;
      // heat region above fire
      if (x > 100 && x < 200 && y > 120 && y < 250) { const k = (250 - y) < 130 ? clamp((250 - y) / 130) : 0; const w = 1 - Math.abs(x - 150) / 50; x += Math.sin(y * 0.18 - t * 6 + N(x * 0.05, y * 0.05) * 3) * 5 * w * (1.2 - k * 0.5); }
      const dx = (x - 470) / 110, dy = (y - 270) / 45; if (dx * dx + dy * dy < 1) { x += Math.sin(y * 0.25 + t * 3) * 3; y += Math.cos(x * 0.2 + t * 2.5) * 2; }
      let shine = 0;
      for (const wv of waves) { const age = (t - wv.at + 8) % 8; if (age > 1.6) continue; const pr = age / 1.6; const R = 150 * (1 - Math.pow(1 - pr, 2)); const d = Math.hypot(x - wv.x, y - wv.y); const band = Math.exp(-Math.pow((d - R) / 12, 2)); const amp = 14 * (1 - pr); if (d > 0.1) { x -= (x - wv.x) / d * band * amp; y -= (y - wv.y) / d * band * amp; } shine += band * (1 - pr) * 0.5; }
      scene(x, y, out as any); out[0] += shine; out[1] += shine; out[2] += shine; }, 0.5);
    tag(g, "heat haze", 118, 112, { size: 10, color: "#ffd2a0" }); tag(g, "water ripples", 432, 330, { size: 10, color: "#bfe6ff" }); tag(g, "shockwave ring", 280, 120, { size: 10, color: INK });
    vignette(g, 0.25); tag(g, "Screen distortion: heat, water and shockwaves bend the picture", 16, 24, { maxW: 610, color: INK }); } });
