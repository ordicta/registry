import { define, backdrop, vignette, tag, pal, clamp, mix, ease, rrect, dot, glowLine, W, H } from "../../../packages/visuals/src/kit.ts";
// Spring-arm camera, top-down: the player walks a loop through a room of pillars; the arm wants the camera 120 units behind,
// sweeps a circle of the camera's radius from the pivot toward that spot and stops at the first hit (the safe fraction).
type Box = [number, number, number, number];
const CAND: Box[] = [[60, 40, 70, 40], [250, 22, 60, 40], [470, 30, 60, 50], [560, 140, 40, 80], [30, 150, 40, 80], [200, 160, 50, 30], [390, 160, 50, 30], [250, 300, 60, 40], [460, 290, 70, 40], [290, 120, 60, 24], [140, 280, 50, 40], [585, 40, 40, 50]];
const PATH: [number, number][] = Array.from({ length: 400 }, (_, i) => { const a = (i / 400) * Math.PI * 2; return [320 + 210 * Math.cos(a), 175 + 99 * Math.sin(2 * a)]; });
// keep only pillars the walk never passes through (at least 18 units clear)
const BOXES: Box[] = CAND.filter(([x, y, w, h]) => PATH.every(([px, py]) => Math.hypot(px - clamp(px, x, x + w), py - clamp(py, y, y + h)) > 18));
function sweep(ax: number, ay: number, bx: number, by: number, r: number) { // smallest t in [0,1] where a circle moving a->b touches a box (Minkowski-expanded slab test, corners rounded by sampling)
  let best = 1; const dx = bx - ax, dy = by - ay;
  for (const [x, y, w, h] of BOXES) { const n = 48; for (let i = 0; i <= n; i++) { const t = i / n; const px = ax + dx * t, py = ay + dy * t; const cx = clamp(px, x, x + w), cy = clamp(py, y, y + h); if ((px - cx) ** 2 + (py - cy) ** 2 < r * r) { best = Math.min(best, Math.max(0, (i - 1) / n)); break; } } }
  return best;
}
function armAt(k: number) { const [px, py] = PATH[k]; const [nx, ny] = PATH[(k + 4) % 400]; let fx = nx - px, fy = ny - py; const fl = Math.hypot(fx, fy) || 1; fx /= fl; fy /= fl; const wx = px - fx * 120, wy = py - fy * 120; const t = sweep(px, py, wx, wy, 12); return { px, py, wx, wy, t, cx: px + (wx - px) * t, cy: py + (wy - py) * t }; }
export default define({ domain: "camera", seed: 11, params: { armLength: 120, probeRadius: 12, steps: 48 }, illustrative: true, animated: true, seconds: 10, stillAt: 0,
  alt: "Top-down room with five pillars. A player walks a closed loop; a dashed line shows where the spring arm wants the camera, 120 units behind the player. Where a pillar is in the way the solid arm stops short at the swept-circle hit, the camera sits there with its view cone, and the shortened length is labelled.",
  setup() { let stillK = 0, bestD = 9; for (let k = 0; k < 400; k++) { const t = armAt(k).t; if (t > 0.25 && t < 0.8 && Math.abs(t - 0.5) < bestD) { bestD = Math.abs(t - 0.5); stillK = k; } } return { path: PATH, stillK }; },
  draw(g, s) {
    backdrop(g, "camera"); const { ctx } = g; const p = pal("camera");
    for (const [x, y, w, h] of BOXES) { ctx.fillStyle = "rgba(160,180,200,.18)"; rrect(ctx, x, y, w, h, 6); ctx.fill(); ctx.strokeStyle = "rgba(220,235,250,.35)"; ctx.stroke(); }
    glowLine(ctx, s.path.map((q: number[]) => [q[0], q[1]] as [number, number]), "rgba(255,255,255,.18)", 1, 0);
    const k = g.still ? s.stillK : Math.floor(g.t * 400) % 400; const { px, py, wx, wy, t, cx, cy } = armAt(k); const L = 120, r = 12;
    ctx.setLineDash([5, 5]); ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(wx, wy); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(wx, wy, r, 0, Math.PI * 2); ctx.strokeStyle = "rgba(255,255,255,.3)"; ctx.stroke();
    glowLine(ctx, [[px, py], [cx, cy]], p.glow, 3, 10);
    const a = Math.atan2(py - cy, px - cx); ctx.fillStyle = "rgba(255,255,255,.07)"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 170, a - 0.45, a + 0.45); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = t < 1 ? "#ffb454" : p.glow; ctx.fill();
    dot(ctx, px, py, 7, "#ffffff", 10);
    tag(g, t < 1 ? "arm blocked: " + Math.round(L * t) + " of " + L + " units" : "arm clear: full " + L + " units", 16, 22, { color: t < 1 ? "#ffb454" : p.glow, maxW: 300 });
    tag(g, "dashed: wanted camera spot   solid: after the sweep", 16, 344, { size: 10, maxW: 360 }); vignette(g, 0.35);
  } });
