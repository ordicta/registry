import { define, backdrop, tag, vignette, pal, pixels, noise2, fbm, type RGB } from "../../../packages/visuals/src/kit.ts";
// Soft particles following Godot's proximity fade (scene/resources/material.cpp, MIT), ported: a small scene of
// rolling ground and rocks has a depth buffer; smoke puffs are flat camera-facing sprites at fixed depths. Each sprite
// pixel is depth tested and, on the right, its alpha is multiplied by 1 - smoothstep(zScene + d, zScene, zSprite)
// with d = 1.2. Left: the same sprites cut by the depth test only, with hard straight seams where they meet the ground.
type Puff = { x: number; y: number; z: number; r: number };
export default define<{ puffs: Puff[] }>({ domain: "rendering", seed: 4, params: { fadeDistance: 1.2, sprites: 18 }, illustrative: true, animated: false,
  alt: "Two copies of the same scene side by side: white smoke puffs lying low over dark green rolling hills with a grey rock, under a dusky purple sky. On the left, the puffs are sliced by the depth test along hard edges that follow the outline of the nearer hill and the rock, so the smoke looks like a flat card stuck into the ground. On the right, the same puffs thin out smoothly as they approach the surfaces behind them, so the edges where smoke meets ground are soft.",
  setup: (rand) => ({ puffs: Array.from({ length: 18 }, () => ({ x: rand() * 2 - 1, y: -0.62 + rand() * 0.3, z: 2.5 + rand() * 4.5, r: 0.3 + rand() * 0.3 })) }),
  draw(g, s) { backdrop(g, "rendering", false); const p = pal("rendering"); const n = fbm(noise2(7), 4);
    const groundY = (x: number, z: number) => -0.55 + 0.25 * n(x * 0.6, z * 0.6) + (Math.hypot(x - 0.3, z - 5) < 0.6 ? 0.4 * Math.sqrt(Math.max(0, 0.36 - (x - 0.3) ** 2 - (z - 5) ** 2)) : 0);
    const scene = (sx: number, sy: number): [number, RGB] => { for (let z = 1.5; z < 14; z += 0.05) { const x = sx * z, y = sy * z; const gy = groundY(x, z); if (y <= gy) { const rock = Math.hypot(x - 0.3, z - 5) < 0.6; const sh = 0.6 + 0.4 * n(x * 3, z * 3); return [z, rock ? [0.22 * sh, 0.2 * sh, 0.22 * sh] : [0.16 * sh, 0.32 * sh, 0.14 * sh]]; } } return [1e9, [0.32 - sy * 0.3, 0.3 - sy * 0.2, 0.42]]; };
    for (const [x0, soft] of [[16, false], [324, true]] as [number, boolean][]) {
      pixels(g, x0, 50, 300, 270, (u, v, out) => { const sx = (u - 0.5) * 0.9, sy = (0.5 - v) * 0.8 - 0.05; const [zs, col] = scene(sx, sy); let c: RGB = [col[0], col[1], col[2]];
        for (const q of [...s.puffs].sort((a, b) => b.z - a.z)) { if (q.z >= zs) continue; const dx = sx * q.z - q.x, dy = sy * q.z - q.y; const rr = (dx * dx + dy * dy) / (q.r * q.r); if (rr > 1) continue; let a = 0.55 * (1 - rr) * (1 - rr);
          if (soft) { const gap = zs - q.z, d = 1.2; const t = Math.min(1, Math.max(0, (gap - d) / -d)); a *= 1 - t * t * (3 - 2 * t); }
          for (let i = 0; i < 3; i++) c[i] = c[i] * (1 - a) + 0.78 * a; }
        out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; }, 0.5);
      tag(g, soft ? "soft: alpha fades near the surface behind" : "hard: depth test only", x0 + 150, 312, { align: "center", size: 11, color: soft ? p.glow : "#eaf1f8" }); }
    vignette(g, 0.18); tag(g, "Soft particles: the same smoke sprites cut by the depth test (left) and faded by depth (right)", 16, 16, { maxW: 600, color: p.glow }); } });
