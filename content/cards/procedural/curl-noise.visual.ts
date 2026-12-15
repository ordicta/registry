import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Curl noise after Bridson, Hourihan and Nordenstam (2007), as in Godot's particle turbulence
// (scene/resources/particle_process_material.cpp, MIT), in 2D: a smooth random potential psi (a sum of ten plane waves
// with random whole-number frequencies, so it tiles and particles can wrap around the edges) and velocity
// (dpsi/dy, -dpsi/dx) by central differences. 1400 particles start on a jittered grid and are traced for 120 steps; the
// last 40 steps of each path are drawn as a trail ending in a white dot. Left: the same particles moved down the gradient.
type Path = [number, number][];
export default define<{ left: Path[]; right: Path[] }>({ domain: "procedural", seed: 8, params: { particles: 1400, steps: 120, waves: 10 }, illustrative: true, animated: false,
  alt: "Two square panels of short coloured particle trails, each ending in a white dot, over a dark background. The particles started evenly spread in both. Left, moved down the gradient of a smooth random field, they have collected into a few thin lines and isolated points, leaving most of the panel empty. Right, moved along the curl of the same field, the trails curve in swirls and closed eddies that fill the whole panel, and the white dots are still spread across it.",
  setup: (rand) => { const waves = Array.from({ length: 10 }, () => { let kx = 0, ky = 0; while (kx === 0 && ky === 0) { kx = Math.round(rand() * 8 - 4); ky = Math.round(rand() * 8 - 4); } return { kx, ky, ph: rand() * 6.283, a: 1 / Math.hypot(kx, ky) }; });
    const psi = (x: number, y: number) => { let s = 0; for (const w of waves) s += w.a * Math.sin(6.283 * (w.kx * x + w.ky * y) + w.ph); return s; }; const e = 1e-4;
    const curl = (x: number, y: number): [number, number] => [(psi(x, y + e) - psi(x, y - e)) / (2 * e), -(psi(x + e, y) - psi(x - e, y)) / (2 * e)];
    const down = (x: number, y: number): [number, number] => [-(psi(x + e, y) - psi(x - e, y)) / (2 * e), -(psi(x, y + e) - psi(x, y - e)) / (2 * e)];
    const jit: [number, number][] = Array.from({ length: 1400 }, (_, i) => [((i % 37) + rand()) / 37, (Math.floor(i / 37) + rand()) / 38]);
    const trace = (f: (x: number, y: number) => [number, number]) => jit.map(([x, y]) => { const path: Path = []; for (let k = 0; k < 120; k++) { const v = f(x, y); x = (x + v[0] * 0.0005 + 1) % 1; y = (y + v[1] * 0.0005 + 1) % 1; if (k >= 80) path.push([x, y]); } return path; });
    return { left: trace(down), right: trace(curl) }; },
  draw(g, s) { backdrop(g, "procedural", false); const p = pal("procedural"); const ctx = g.ctx;
    const panel = (x0: number, paths: Path[], col: string) => { const S = 272, y0 = 44; ctx.fillStyle = "rgba(4,6,10,0.8)"; ctx.fillRect(x0, y0, S, S); ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, S, S); ctx.clip(); ctx.lineWidth = 1; ctx.strokeStyle = col; ctx.globalAlpha = 0.55;
      for (const path of paths) { ctx.beginPath(); path.forEach(([x, y], j) => { const jump = j > 0 && Math.hypot(x - path[j - 1][0], y - path[j - 1][1]) > 0.5; if (!j || jump) ctx.moveTo(x0 + x * S, y0 + y * S); else ctx.lineTo(x0 + x * S, y0 + y * S); }); ctx.stroke(); }
      ctx.globalAlpha = 0.95; ctx.fillStyle = "#ffffff"; for (const path of paths) { const [x, y] = path[path.length - 1]; ctx.fillRect(x0 + x * S - 1, y0 + y * S - 1, 2, 2); } ctx.restore(); };
    panel(30, s.left, "#ffb454"); panel(338, s.right, p.glow);
    tag(g, "down the gradient: particles pile into sinks", 166, 330, { align: "center", size: 11, maxW: 290 }); tag(g, "along the curl: swirls with no sinks", 474, 330, { align: "center", size: 11, maxW: 290, color: p.glow });
    vignette(g, 0.15); tag(g, "Curl noise: 1400 particles traced through the same smooth field, by gradient (left) and by curl (right)", 16, 16, { maxW: 600, color: p.glow }); } });
