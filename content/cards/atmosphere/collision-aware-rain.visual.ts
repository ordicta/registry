import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng, ease, smooth, camera, project, camRay, hitSphere, v3 } from "../../../packages/visuals/src/kit.ts";
import type { V3 } from "../../../packages/visuals/src/kit.ts";
// Collision-aware rain, run for real in a side view: drops fall inside a box centred ahead of a moving camera and wrap
// horizontally with a modulo of the box width, respawning at the top. A height map of blockers (ground, a roof, a tree
// canopy) hides drops below the stored height. Splash instances move to a hashed random spot each cycle and sit at the
// height-map surface.
const BW = 420, BH = 300, ND = 700, NS = 40, TOP = 30;
const ground = (x: number) => 320 - 12 * Math.sin(x * 0.01) - 8 * Math.sin(x * 0.027);
const roof = (x: number) => { const m = ((x % 900) + 900) % 900; return m > 300 && m < 470 ? 190 + Math.abs(m - 385) * 0.5 : 1e9; };
const tree = (x: number) => { const m = ((x % 900) + 900) % 900; const d = Math.abs(m - 690); return d < 60 ? 210 + (d * d) / 90 : 1e9; };
const height = (x: number) => Math.min(ground(x), roof(x), tree(x));
const hash = (n: number) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
export default define<{ d: [number, number, number][] }>({ domain: "atmosphere", seed: 7, params: { drops: ND, splashes: NS, boxWidth: BW }, illustrative: false, animated: true, seconds: 12, stillAt: 0.45,
  alt: "A side view of rolling ground with a small house and a round tree, scrolling as a camera moves right. Rain streaks fill a box just ahead of the camera, stop on the roof, the tree canopy and the ground instead of passing through, and small splash rings pop up on those surfaces. The dry areas under the roof and canopy stay clear of rain, and a faint line traces the height map.",
  setup(rand) { return { d: Array.from({ length: ND }, () => [rand() * BW, rand() * BH, 0.8 + rand() * 0.4] as [number, number, number]) }; },
  draw(g, S) { backdrop(g, "atmosphere", false); const { ctx } = g; const time = g.t * 12; const camX = time * 60; const view = camX - 200; const cx = camX + 120; const left = cx - BW / 2; const p = pal("atmosphere");
    ctx.fillStyle = "#1e2a24"; ctx.beginPath(); ctx.moveTo(0, 360); for (let s = 0; s <= 640; s += 4) ctx.lineTo(s, ground(view + s)); ctx.lineTo(640, 360); ctx.fill();
    for (let s = 0; s <= 640; s += 2) { const x = view + s; const r = roof(x), t = tree(x); if (r < 1e8) { ctx.fillStyle = "#5a3d34"; ctx.fillRect(s, r, 2, 6); ctx.fillStyle = "#2e3440"; ctx.fillRect(s, r + 6, 2, ground(x) - r - 6); } if (t < 1e8) { ctx.fillStyle = "#24543a"; ctx.fillRect(s, t, 2, 26 - Math.abs(((x % 900) + 900) % 900 - 690) * 0.3); } }
    ctx.strokeStyle = "#ffd36b55"; ctx.setLineDash([2, 4]); ctx.beginPath(); for (let s = 0; s <= 640; s += 4) { const y = height(view + s); s === 0 ? ctx.moveTo(s, y) : ctx.lineTo(s, y); } ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = "#ffffff22"; ctx.strokeRect(left - view, TOP, BW, BH);
    ctx.strokeStyle = "rgba(170,200,255,0.75)"; ctx.lineWidth = 1; ctx.beginPath(); for (const [x0, y0, sp] of S.d) { const wx = x0 - time * 40; const x = left + ((((wx - left) % BW) + BW) % BW); const y = TOP + ((((y0 + time * 420 * sp) % BH) + BH) % BH); if (y > height(x)) continue; const sx = x - view; ctx.moveTo(sx, y); ctx.lineTo(sx + 2, y - 9); } ctx.stroke();
    for (let i = 0; i < NS; i++) { const ph = hash(i * 31 + 7); const cyc = Math.floor(time * 1.5 + ph); const age = time * 1.5 + ph - cyc; const x = left + hash(i * 977 + cyc * 131) * BW; const y = height(x); ctx.strokeStyle = "rgba(200,220,255," + (1 - age) * 0.8 + ")"; ctx.beginPath(); ctx.ellipse(x - view, y - 1, 2 + age * 8, 1 + age * 2, 0, 0, Math.PI * 2); ctx.stroke(); }
    dot(ctx, camX - view, 120, 6, p.glow, 10); tag(g, "camera", camX - view, 140, { align: "center", size: 9 });
    tag(g, "drops wrap in a box ahead of the camera", 18, 22, { maxW: 320 }); tag(g, "dashed: top-down height map", 622, 22, { align: "right", size: 10, maxW: 230, color: "#ffd36b" }); } });
