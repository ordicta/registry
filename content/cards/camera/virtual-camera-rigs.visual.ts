import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng, ease, smooth, camera, project, camRay, hitSphere, v3 } from "../../../packages/visuals/src/kit.ts";
import type { V3 } from "../../../packages/visuals/src/kit.ts";
// Virtual camera rigs, run for real: three virtual cameras compute their own pose every frame (a damped follow camera
// behind a runner, a fixed doorway camera, a framing camera that keeps the runner and a goal in view). Priorities change
// twice per loop; the host picks the highest, records the real camera's pose and tweens (smoothstep, 1.2 s) to the
// winner's live pose, then copies it directly.
type P = { x: number; y: number; a: number };
const SEC = 12, TW = 1.2, dt = 1 / 60;
const runner = (t: number) => ({ x: 320 + 200 * Math.cos(t * Math.PI * 2), y: 195 + 80 * Math.sin(t * Math.PI * 4) });
const goal = { x: 560, y: 80 }, door = { x: 70, y: 320 };
const prios = (t: number) => (t < 1 / 3 ? [10, 5, 1] : t < 2 / 3 ? [10, 20, 1] : [10, 20, 30]);
const NAMES = ["follow", "doorway", "framing"];
const angTo = (p: { x: number; y: number }, q: { x: number; y: number }) => Math.atan2(q.y - p.y, q.x - p.x);
const lerpA = (a: number, b: number, k: number) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * k; };
function sim(t: number) {
  const n = Math.round(t * SEC / dt); let r = runner(0); const f = { x: r.x - 70, y: r.y + 50 };
  let cams: P[] = []; let host: P = { x: 0, y: 0, a: 0 }; let active = -1; let from: P = host; let tw = 1;
  for (let i = 0; i <= n; i++) {
    const tt = i * dt / SEC; r = runner(tt); const ahead = runner(tt + 0.01); const dir = angTo(r, ahead);
    const tx = r.x - Math.cos(dir) * 70, ty = r.y - Math.sin(dir) * 70; f.x += (tx - f.x) * 0.06; f.y += (ty - f.y) * 0.06;
    const mid = { x: (r.x + goal.x) / 2, y: (r.y + goal.y) / 2 };
    cams = [{ x: f.x, y: f.y, a: angTo(f, r) }, { x: door.x, y: door.y, a: -0.55 }, { x: mid.x - 40, y: mid.y + 150, a: angTo({ x: mid.x - 40, y: mid.y + 150 }, mid) }];
    const pr = prios(tt); let best = 0; for (let k = 1; k < 3; k++) if (pr[k] > pr[best]) best = k;
    if (best !== active) { from = active < 0 ? cams[best] : { ...host }; active = best; tw = active < 0 ? 1 : 0; }
    tw = Math.min(1, tw + dt / TW); const e = ease(tw); const c = cams[active];
    host = tw < 1 ? { x: mix(from.x, c.x, e), y: mix(from.y, c.y, e), a: lerpA(from.a, c.a, e) } : { ...c };
  }
  return { cams, host, active, tw, r, pr: prios(t) };
}
export default define<{}>({ domain: "camera", seed: 1, params: { virtualCameras: 3, tweenSeconds: TW, priorityChanges: 2 }, illustrative: false, animated: true, seconds: SEC, stillAt: 0.36,
  alt: "Top-down room with a runner looping around it. Three dashed camera cones mark virtual cameras: one trails the runner, one is fixed at a doorway, one frames the runner and a goal flag. A solid glowing cone, the real camera, sits on the highest-priority virtual camera and sweeps smoothly to another one each time priorities change.",
  setup() { return {}; },
  draw(g) { backdrop(g, "camera", true); const { ctx } = g; const p = pal("camera"); const S = sim(g.t); const cols = ["#7fd1ff", "#ffb86b", "#c79bff"];
    const cone = (c: P, col: string, solid: boolean) => { const L = solid ? 120 : 80, h = 0.42; ctx.save(); ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + Math.cos(c.a - h) * L, c.y + Math.sin(c.a - h) * L); ctx.lineTo(c.x + Math.cos(c.a + h) * L, c.y + Math.sin(c.a + h) * L); ctx.closePath(); if (solid) { ctx.fillStyle = p.a + "40"; ctx.shadowColor = p.glow; ctx.shadowBlur = 14; ctx.fill(); ctx.strokeStyle = p.glow; ctx.lineWidth = 2; ctx.stroke(); } else { ctx.setLineDash([4, 4]); ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.stroke(); } ctx.restore(); };
    ctx.strokeStyle = "#ffffff30"; ctx.lineWidth = 1; ctx.strokeRect(30, 40, 580, 300);
    ctx.fillStyle = "#ffd36b"; ctx.fillRect(goal.x - 1, goal.y - 16, 2, 16); ctx.beginPath(); ctx.moveTo(goal.x + 1, goal.y - 16); ctx.lineTo(goal.x + 14, goal.y - 11); ctx.lineTo(goal.x + 1, goal.y - 6); ctx.fill();
    S.cams.forEach((c, k) => { cone(c, cols[k], false); dot(ctx, c.x, c.y, 4, cols[k]); tag(g, NAMES[k] + " p" + S.pr[k], c.x + 8, c.y + 14, { size: 9, color: cols[k], maxW: 110 }); });
    cone(S.host, p.glow, true); dot(ctx, S.host.x, S.host.y, 6, p.glow, 12); dot(ctx, S.r.x, S.r.y, 6, "#ffffff", 10);
    tag(g, "active: " + NAMES[S.active] + (S.tw < 1 ? " (tweening " + Math.round(S.tw * 100) + "%)" : " (copying pose)"), 18, 22, { maxW: 360 });
    tag(g, "highest priority wins", 622, 22, { align: "right", size: 10, maxW: 200 }); } });
