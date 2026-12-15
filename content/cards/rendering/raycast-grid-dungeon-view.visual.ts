import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
const M = ["11111111", "10000001", "10110101", "10000101", "11101101", "10000001", "10111101", "11111111"];
export default define<null>({ domain: "rendering", seed: 25, params: {}, illustrative: true, animated: true, seconds: 12, stillAt: 0.5,
  alt: "On the left, a top-down grid dungeon map with the camera position and a fan of rays, one per screen column, each stopping at the first wall. On the right, the first-person view built from those rays: textured wall columns whose height comes from each ray's distance, a floor and ceiling, and a monster billboard. As the camera turns, both views change together.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const { ctx } = g; const T = g.t * 12; const ang = Math.sin(T / 12 * Math.PI * 2) * 1.2 + 0.3;
    const cs = 32, ox = 20, oy = 50; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { ctx.fillStyle = M[y][x] === "1" ? "#6a6f80" : "#2a2e3c"; ctx.fillRect(ox + x * cs, oy + y * cs, cs - 1, cs - 1); }
    const px = 2.5, py = 4.5; const fov = 1.1; const N = 40; const depths: number[] = [];
    for (let i = 0; i < N; i++) { const a = ang - fov / 2 + fov * (i + 0.5) / N; let d = 0; let hx = px, hy = py; for (let k = 0; k < 200; k++) { d += 0.03; hx = px + Math.cos(a) * d; hy = py + Math.sin(a) * d; const mx = Math.floor(hx), my = Math.floor(hy); if (mx < 0 || my < 0 || mx > 7 || my > 7 || M[my][mx] === "1") break; }
      depths.push(d * Math.cos(a - ang)); ctx.strokeStyle = "rgba(242,193,78,0.6)"; ctx.beginPath(); ctx.moveTo(ox + px * cs, oy + py * cs); ctx.lineTo(ox + hx * cs, oy + hy * cs); ctx.stroke(); }
    ctx.fillStyle = "#d9534f"; ctx.beginPath(); ctx.arc(ox + px * cs, oy + py * cs, 5, 0, 7); ctx.fill();
    const vx = 300, vw = 320, vy = 50, vh = 256; ctx.fillStyle = "#1a1c26"; ctx.fillRect(vx, vy, vw, vh / 2); ctx.fillStyle = "#3a3428"; ctx.fillRect(vx, vy + vh / 2, vw, vh / 2);
    for (let i = 0; i < N; i++) { const h = Math.min(vh, 120 / Math.max(0.2, depths[i])); const w = vw / N; const sh = clamp(1 - depths[i] / 7, 0.2, 1); ctx.fillStyle = css([0.55 * sh, 0.5 * sh, 0.45 * sh]); ctx.fillRect(vx + i * w, vy + vh / 2 - h / 2, w + 0.5, h); }
    const bs = 50; ctx.fillStyle = "#7a3f8a"; rrect(ctx, vx + 190, vy + vh / 2 - 10, bs * 0.7, bs, 8); ctx.fill(); ctx.fillStyle = "#ffdd55"; ctx.fillRect(vx + 200, vy + vh / 2 + 5, 5, 5); ctx.fillRect(vx + 214, vy + vh / 2 + 5, 5, 5);
    vignette(g, 0.2); tag(g, "Raycast dungeon: one ray per column builds the view", 16, 24, { maxW: 610, color: INK }); } });
