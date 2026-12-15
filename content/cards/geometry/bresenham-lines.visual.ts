import { define, backdrop, tag, vignette, pal, rng } from "../../../packages/visuals/src/kit.ts";
// Ray-cast field of view with libtcod's Bresenham lines (src/libtcod/bresenham_c.c, fov_circular_raycasting.c; BSD-3-Clause)
// on a seeded 40 x 22 cave of walls: one line from the viewer to every border cell of the square of radius 14, lighting
// transparent cells until the first wall. Lit cells are shaded by how many rays crossed them.
type S = { wall: Uint8Array; hits: Uint16Array; vx: number; vy: number };
const GW = 40, GH = 22, R = 14;
function line(x0: number, y0: number, x1: number, y1: number) { let dx = x1 - x0, dy = y1 - y0; const sx = Math.sign(dx), sy = Math.sign(dy); const xm = sx * dx > sy * dy; let e = xm ? sx * dx : sy * dy; dx *= 2; dy *= 2; const out: [number, number][] = []; let x = x0, y = y0;
  for (;;) { if (xm) { if (x === x1) break; x += sx; e -= sy * dy; if (e < 0) { y += sy; e += sx * dx; } } else { if (y === y1) break; y += sy; e -= sx * dx; if (e < 0) { x += sx; e += sy * dy; } } out.push([x, y]); } return out; }
export default define<S>({ domain: "geometry", seed: 3, params: { width: GW, height: GH, radius: R }, illustrative: true, animated: false,
  alt: "A grid map of dark wall blocks scattered over a floor. Around a bright orange viewer near the centre, a roughly round patch of floor cells is lit in pale blue, brightest near the viewer where many lines cross. Behind each wall block a dark wedge-shaped shadow stretches away from the viewer, and near the edge of the lit patch a few cells stay dark between neighbouring rays.",
  setup: () => { const r = rng(3); const wall = new Uint8Array(GW * GH); for (let i = 0; i < GW * GH; i++) wall[i] = r() < 0.12 ? 1 : 0; for (let k = 0; k < 6; k++) { const x = Math.floor(r() * (GW - 5)), y = Math.floor(r() * GH); for (let j = 0; j < 5; j++) wall[y * GW + x + j] = 1; }
    const vx = 20, vy = 11; wall[vy * GW + vx] = 0; const hits = new Uint16Array(GW * GH); hits[vy * GW + vx] = 1; const ring: [number, number][] = [];
    for (let x = vx - R; x <= vx + R; x++) ring.push([x, vy - R], [x, vy + R]); for (let y = vy - R + 1; y < vy + R; y++) ring.push([vx - R, y], [vx + R, y]);
    for (const [tx, ty] of ring) for (const [x, y] of line(vx, vy, tx, ty)) { if (x < 0 || y < 0 || x >= GW || y >= GH || (x - vx) ** 2 + (y - vy) ** 2 > R * R) break; hits[y * GW + x]++; if (wall[y * GW + x]) break; }
    return { wall, hits, vx, vy }; },
  draw(g, s) { backdrop(g, "geometry", false); const p = pal("geometry"); const { ctx } = g; const cs = 15, ox = (640 - GW * cs) / 2, oy = 22 + (338 - GH * cs) / 2;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x, h = s.hits[i]; if (s.wall[i]) ctx.fillStyle = h ? "rgba(150,160,180,0.8)" : "rgba(60,68,84,0.9)"; else if (h) { const t = Math.min(1, 0.35 + Math.log2(1 + h) / 6); ctx.fillStyle = "rgba(" + Math.round(90 + 120 * t) + "," + Math.round(160 + 80 * t) + ",255," + (0.25 + 0.6 * t) + ")"; } else ctx.fillStyle = "rgba(255,255,255,0.03)"; ctx.fillRect(ox + x * cs + 1, oy + y * cs + 1, cs - 2, cs - 2); }
    ctx.fillStyle = "#ffb454"; ctx.shadowColor = "#ffb454"; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(ox + (s.vx + 0.5) * cs, oy + (s.vy + 0.5) * cs, 6, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    vignette(g, 0.25); tag(g, "Bresenham rays to every border cell: field of view", 16, 18, { maxW: 440, color: p.glow }); tag(g, "brighter = crossed by more rays", 624, 344, { align: "right", size: 10 }); } });
