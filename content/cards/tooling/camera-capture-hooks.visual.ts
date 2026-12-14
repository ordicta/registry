import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng, ease, smooth, camera, project, camRay, hitSphere, v3 } from "../../../packages/visuals/src/kit.ts";
import type { V3 } from "../../../packages/visuals/src/kit.ts";
// Camera capture hooks, run for real: a gameplay rig follows a runner each frame. A hook can set a named view or an
// arbitrary pose, applied after the rig. A plain override moves the camera but leaves streaming centred on the player,
// so far views show unloaded tiles; the view() hook also recentres the origin and updates streaming for that pose.
type P = { x: number; y: number; a: number };
const TILE = 40, RAD = 2.2;
const runner = (t: number) => ({ x: 150 + 70 * Math.cos(t * Math.PI * 6), y: 220 + 50 * Math.sin(t * Math.PI * 6) });
const NAMED: Record<string, P> = { bridge: { x: 280, y: 110, a: 0.5 }, far: { x: 520, y: 260, a: -2.4 } };
const phase = (t: number) => t < 0.22 ? { call: "", pose: null as P | null, stream: false } : t < 0.45 ? { call: "hook.setCamera('bridge')", pose: NAMED.bridge, stream: false } : t < 0.62 ? { call: "freecam = far pose (no streaming)", pose: NAMED.far, stream: false } : t < 0.85 ? { call: "hook.view(far pose)", pose: NAMED.far, stream: true } : { call: "override cleared", pose: null, stream: false };
export default define<{}>({ domain: "tooling", seed: 2, params: { tile: TILE, streamRadiusTiles: RAD, namedViews: 2 }, illustrative: false, animated: true, seconds: 12, stillAt: 0.75,
  alt: "Top-down tile map with loaded tiles shaded around a focus point. A runner loops on the left with a dashed gameplay camera cone behind it. A solid cone shows the camera actually used: it follows the rig, then jumps to a named bridge view, then to a far view where the tiles are unloaded, then the view hook moves the streaming focus there and the tiles fill in, and finally control returns to the rig.",
  setup() { return {}; },
  draw(g) { backdrop(g, "tooling", false); const { ctx } = g; const p = pal("tooling"); const r = runner(g.t), ah = runner(g.t + 0.005); const ra = Math.atan2(ah.y - r.y, ah.x - r.x);
    const rig: P = { x: r.x - Math.cos(ra) * 55, y: r.y - Math.sin(ra) * 55, a: ra }; const ph = phase(g.t); const cam = ph.pose ?? rig; const focus = ph.stream ? cam : r;
    for (let ty = 1; ty < 9; ty++) for (let tx = 0; tx < 16; tx++) { const cx = tx * TILE + TILE / 2, cy = ty * TILE + TILE / 2; const loaded = Math.hypot(cx - focus.x, cy - focus.y) < RAD * TILE; ctx.fillStyle = loaded ? "rgba(90,160,120," + (0.35 + 0.25 * (((tx * 7 + ty * 3) % 5) / 5)) + ")" : "#ffffff08"; ctx.fillRect(tx * TILE + 1, ty * TILE + 1, TILE - 2, TILE - 2); }
    const cone = (c: P, col: string, solid: boolean) => { const L = solid ? 110 : 70, h = 0.4; ctx.save(); ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + Math.cos(c.a - h) * L, c.y + Math.sin(c.a - h) * L); ctx.lineTo(c.x + Math.cos(c.a + h) * L, c.y + Math.sin(c.a + h) * L); ctx.closePath(); if (solid) { ctx.fillStyle = p.a + "44"; ctx.fill(); ctx.strokeStyle = p.glow; ctx.lineWidth = 2; ctx.stroke(); } else { ctx.setLineDash([4, 4]); ctx.strokeStyle = col; ctx.stroke(); } ctx.restore(); };
    cone(rig, "#ffffffa0", false); cone(cam, p.glow, true); dot(ctx, r.x, r.y, 5, "#ffffff", 8); dot(ctx, cam.x, cam.y, 5, p.glow, 10);
    ctx.strokeStyle = "#ffd36b"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(focus.x - 8, focus.y); ctx.lineTo(focus.x + 8, focus.y); ctx.moveTo(focus.x, focus.y - 8); ctx.lineTo(focus.x, focus.y + 8); ctx.stroke();
    tag(g, ph.call ? ph.call : "gameplay rig drives the camera", 18, 22, { maxW: 380 }); tag(g, "+ = origin and streaming focus", 622, 22, { align: "right", size: 10, maxW: 220, color: "#ffd36b" });
    if (g.t >= 0.45 && g.t < 0.62) tag(g, "tiles missing at the shot", NAMED.far.x, NAMED.far.y + 30, { align: "center", size: 9, maxW: 180 }); } });
