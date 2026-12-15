import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Guard with wall-clipped cone, player walking, suspicion meter and state marks.
const walls: [number, number, number, number][] = [[250, 70, 16, 120], [330, 210, 150, 16]];
function rayWall(x: number, y: number, a: number, max: number) { let best = max; const dx = Math.cos(a), dy = Math.sin(a);
  for (const [wx, wy, ww, wh] of walls) { let t0 = 0, t1 = max; const ps = [-dx, dx, -dy, dy], qs = [x - wx, wx + ww - x, y - wy, wy + wh - y]; let ok = true;
    for (let i = 0; i < 4; i++) { if (ps[i] === 0) { if (qs[i] < 0) { ok = false; break; } } else { const t = qs[i] / ps[i]; if (ps[i] < 0) { if (t > t1) { ok = false; break; } if (t > t0) t0 = t; } else { if (t < t0) { ok = false; break; } if (t < t1) t1 = t; } } }
    if (ok && t0 < best && t0 > 0) best = t0; }
  return best; }
export default define<null>({ domain: "ai", seed: 33, params: { fov: 70, range: 230 }, illustrative: true, animated: true, seconds: 12, stillAt: 4.2,
  alt: "A guard on the left looks right, sweeping its gaze slowly. Its yellow view cone is cut off by a wall and a low barrier. A white player figure walks across the scene and hides behind the wall. A suspicion meter beside the guard fills while the player is in view, a question mark appears while suspicious and an exclamation mark when the meter is full; the meter drains when the player is hidden.",
  setup: () => null,
  draw(g) { backdrop(g, "ai", false); const { ctx } = g; const T = g.t % 12;
    const gx = 110, gy = 200; const look = -0.15 + Math.sin(T * 0.5) * 0.35; const fov = 70 * Math.PI / 180, range = 250;
    const px = 150 + ((T * 45) % 420), py = 150 + Math.sin(T * 0.9) * 70;
    // polygon
    const pts: [number, number][] = [[gx, gy]]; const n = 60;
    for (let i = 0; i <= n; i++) { const a = look - fov / 2 + fov * i / n; const d = rayWall(gx, gy, a, range); pts.push([gx + Math.cos(a) * d, gy + Math.sin(a) * d]); }
    const dx = px - gx, dy = py - gy, dist = Math.hypot(dx, dy), off = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - look), Math.cos(Math.atan2(dy, dx) - look)));
    const inCone = dist <= range && off <= fov / 2; const los = rayWall(gx, gy, Math.atan2(dy, dx), dist + 1) >= dist - 0.5; const seen = inCone && los;
    ctx.fillStyle = seen ? "rgba(255,210,90,0.30)" : "rgba(255,210,90,0.16)"; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,210,90,0.6)"; ctx.lineWidth = 1.5; ctx.stroke();
    for (const [wx, wy, ww, wh] of walls) { ctx.fillStyle = "#5a4a40"; ctx.fillRect(wx, wy, ww, wh); }
    // suspicion over time (simulate quickly)
    let s = 0, state = "calm";
    for (let t = 0; t <= T; t += 0.05) { const qx = 150 + ((t * 45) % 420), qy = 150 + Math.sin(t * 0.9) * 70; const lk = -0.15 + Math.sin(t * 0.5) * 0.35; const ddx = qx - gx, ddy = qy - gy, dd = Math.hypot(ddx, ddy); const o = Math.abs(Math.atan2(Math.sin(Math.atan2(ddy, ddx) - lk), Math.cos(Math.atan2(ddy, ddx) - lk)));
      const sn = dd <= range && o <= fov / 2 && rayWall(gx, gy, Math.atan2(ddy, ddx), dd + 1) >= dd - 0.5;
      if (sn) s = Math.min(1, s + 0.05 * 0.55); else s = Math.max(0, s - 0.05 * 0.25);
      state = s >= 1 ? "alert" : s > 0.05 ? "suspicious" : "calm"; }
    dot(ctx, gx, gy, 13, "#c0525e", 4); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(look) * 20, gy + Math.sin(look) * 20); ctx.stroke();
    if (state !== "calm") { ctx.fillStyle = state === "alert" ? "#ff5a5a" : "#ffd25a"; ctx.font = "bold 26px sans-serif"; ctx.textAlign = "center"; ctx.fillText(state === "alert" ? "!" : "?", gx, gy - 26); }
    // player
    ctx.fillStyle = seen ? "#ffffff" : "#9aa4b8"; ctx.beginPath(); ctx.arc(px, py - 8, 6, 0, 7); ctx.fill(); ctx.fillRect(px - 5, py - 2, 10, 16);
    if (seen) { ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(px, py); ctx.stroke(); ctx.setLineDash([]); }
    // meter
    const mx = 480, my = 110; tag(g, "suspicion", mx, my - 14, { size: 10, color: MUTED });
    ctx.fillStyle = "#2a2438"; rrect(ctx, mx, my, 130, 16, 5); ctx.fill(); ctx.fillStyle = s >= 1 ? "#ff5a5a" : "#ffd25a"; rrect(ctx, mx, my, Math.max(2, 130 * s), 16, 5); ctx.fill();
    tag(g, "state: " + state, mx, my + 40, { size: 10, color: state === "alert" ? "#ff7a70" : state === "suspicious" ? "#ffd25a" : "#9ad29a" });
    tag(g, seen ? "player in view" : "player hidden or outside", mx, my + 66, { size: 9, color: MUTED });
    tag(g, "walls cut the cone", 270, 330, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Vision cones: walls clip sight, suspicion builds over time", 16, 24, { maxW: 610, color: INK }); } });
