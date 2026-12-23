import { define, backdrop, tag, pal, dot, camera, project, drawTris, boxTris, rrect, type Cam, type Tri, type V3, type RGB, type G } from "../../../packages/visuals/src/kit.ts";
// Off-screen markers run for real. A camera turns on the spot among five goals. Each goal is measured along the camera's right, up and
// forward axes; in view it gets a diamond, otherwise the right and up values are scaled to the safe area's border.
// Hollow marks show where goals behind the camera would be pinned if the mirrored projection were not reversed.
const VX = 14, VY = 36, VW = 432, VH = 290, FOV = 58, MARGIN = 10, ICON = 18;
const GOALS: { p: V3; c: string; n: string }[] = [
  { p: [1.5, 1.5, -13], c: "#a3e635", n: "A" }, { p: [12, 4.4, -5], c: "#38bdf8", n: "B" }, { p: [7, 1.2, 10], c: "#fbbf24", n: "C" }, { p: [-6, 3.6, 9], c: "#fb7185", n: "D" }, { p: [-12, 4.2, -4], c: "#c4b5fd", n: "E" } ];
type S = { tris: Tri[]; rocks: [number, number, number][] };
type M = { on: boolean; x: number; y: number; a: number; behind: boolean };
const cx = VX + VW / 2, cy = VY + VH / 2, hx = VW / 2 - MARGIN - ICON / 2, hy = VH / 2 - MARGIN - ICON / 2;
const dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function mark(c: Cam, p: V3, reverse = true): M {
  const d: V3 = [p[0] - c.eye[0], p[1] - c.eye[1], p[2] - c.eye[2]], r = dot3(d, c.right), u = dot3(d, c.up), f = dot3(d, c.fwd), k = (c.f * c.scale) / 2;
  if (f > 0 && Math.abs((r * k) / f) <= hx && Math.abs((u * k) / f) <= hy) return { on: true, x: cx + (r * k) / f, y: cy - (u * k) / f, a: 0, behind: false };
  const s = f <= 0 && !reverse ? -1 : 1; let dx = r * s, dy = -u * s; if (Math.hypot(dx, dy) < 1e-6) { dx = 0; dy = 1; }
  const m = Math.min(hx / Math.max(Math.abs(dx), 1e-9), hy / Math.max(Math.abs(dy), 1e-9)); return { on: false, x: cx + dx * m, y: cy + dy * m, a: Math.atan2(dy, dx), behind: f <= 0 };
}
function arrow(g: G, m: M, col: string, hollow: boolean) { const { ctx } = g; ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.a); ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-7, -8); ctx.lineTo(-3, 0); ctx.lineTo(-7, 8); ctx.closePath();
  if (hollow) { ctx.setLineDash([2, 2]); ctx.strokeStyle = col; ctx.globalAlpha = 0.75; ctx.lineWidth = 1.2; ctx.stroke(); } else { ctx.fillStyle = col; ctx.shadowColor = "#000"; ctx.shadowBlur = 5; ctx.fill(); } ctx.restore(); }
function letter(g: G, s: string, x: number, y: number, col: string, size = 10) { const { ctx } = g; ctx.font = "700 " + size + "px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(6,9,14,0.85)"; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; }
export default define<S>({ domain: "ui", seed: 7, params: { goals: 5, fovDegrees: FOV, margin: MARGIN, icon: ICON }, illustrative: true, animated: true, seconds: 14, stillAt: 0.05,
  alt: "A first-person view across a dark plain of stone blocks, beside a plan of the same scene seen from above. In the first-person view, a goal that is visible carries a diamond marker, while goals out of view have solid coloured arrows pinned around the edge of the screen. Hollow dashed arrows on the opposite sides show where goals behind the camera would wrongly appear without the correction. The plan shows the viewing wedge and the five lettered goals around the player.",
  setup: (rand) => { const tris: Tri[] = [], rocks: [number, number, number][] = [];
    for (let i = 0; i < 46; i++) { const a = rand() * Math.PI * 2, d = 5 + rand() * 19, x = Math.cos(a) * d, z = Math.sin(a) * d, s = 0.35 + rand() * 0.8, h = 0.4 + rand() * rand() * 3.4; if (GOALS.some((q) => Math.hypot(q.p[0] - x, q.p[2] - z) < 1.8)) continue; const k = 0.44 + rand() * 0.2; tris.push(...boxTris([x - s, 0, z - s], [x + s, h, z + s], [k * 1.02, k * 0.9, k * 1.2] as RGB)); rocks.push([x, z, s]); }
    for (const q of GOALS) tris.push(...boxTris([q.p[0] - 0.35, 0, q.p[2] - 0.35], [q.p[0] + 0.35, q.p[1] - 0.7, q.p[2] + 0.35], [0.62, 0.6, 0.68]));
    return { tris, rocks }; },
  draw(g, s) { backdrop(g, "ui", false); const { ctx } = g, p = pal("ui"); const yaw = g.t * Math.PI * 2, pitch = -0.05 + 0.03 * Math.sin(yaw * 2); const eye: V3 = [0, 1.7, 0], fw: V3 = [Math.sin(yaw), pitch, -Math.cos(yaw)];
    const cam = camera(eye, [eye[0] + fw[0], eye[1] + fw[1], eye[2] + fw[2]], FOV, cx, cy, VH);
    ctx.save(); rrect(ctx, VX, VY, VW, VH, 8); ctx.clip(); const hor = cy + ((pitch * cam.f * VH) / 2) * 1; const sky = ctx.createLinearGradient(0, VY, 0, hor); sky.addColorStop(0, "#0c0f20"); sky.addColorStop(1, "#6b3a72"); ctx.fillStyle = sky; ctx.fillRect(VX, VY, VW, VH); const gr = ctx.createLinearGradient(0, hor, 0, VY + VH); gr.addColorStop(0, "#4a2f58"); gr.addColorStop(1, "#130f1d"); ctx.fillStyle = gr; ctx.fillRect(VX, hor, VW, VH);
    ctx.strokeStyle = "rgba(248,204,255,0.09)"; ctx.lineWidth = 0.8; ctx.beginPath(); const seg = (a: V3, b: V3) => { const A = project(cam, a), B = project(cam, b); if (A[2] < 0.6 || B[2] < 0.6) return; ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); }; for (let i = -24; i <= 24; i += 3) for (let j = -24; j < 24; j += 1.5) { seg([i, 0, j], [i, 0, j + 1.5]); seg([j, 0, i], [j + 1.5, 0, i]); } ctx.stroke();
    drawTris(g, cam, s.tris, { light: [-0.5, 0.8, 0.3], ambient: 0.4, fog: [8, 26, [0.38, 0.22, 0.42]] });
    ctx.setLineDash([4, 5]); ctx.strokeStyle = "rgba(255,255,255,0.22)"; ctx.lineWidth = 1; ctx.strokeRect(cx - hx, cy - hy, hx * 2, hy * 2); ctx.setLineDash([]);
    for (const q of GOALS) { const m = mark(cam, q.p); if (m.behind) arrow(g, mark(cam, q.p, false), q.c, true); }
    for (const q of GOALS) { const m = mark(cam, q.p); if (m.on) { ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(Math.PI / 4); ctx.fillStyle = q.c; ctx.shadowColor = q.c; ctx.shadowBlur = 10; ctx.fillRect(-6, -6, 12, 12); ctx.restore(); letter(g, q.n + "  " + Math.round(Math.hypot(q.p[0], q.p[1] - 1.7, q.p[2])) + " m", m.x, m.y - 17, q.c); }
      else { arrow(g, m, q.c, false); letter(g, q.n, m.x - Math.cos(m.a) * 17, m.y - Math.sin(m.a) * 17, q.c); } }
    ctx.restore(); ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.lineWidth = 1; rrect(ctx, VX, VY, VW, VH, 8); ctx.stroke();
    // plan view
    const px = 542, py = 128, R = 84, sc = R / 17; ctx.fillStyle = "rgba(255,255,255,0.035)"; ctx.beginPath(); ctx.arc(px, py, R + 6, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.14)"; ctx.stroke(); ctx.save(); ctx.clip();
    for (const [x, z, r] of s.rocks) { ctx.fillStyle = "rgba(200,180,220,0.17)"; ctx.fillRect(px + (x - r) * sc, py + (z - r) * sc, r * 2 * sc, r * 2 * sc); }
    const half = Math.atan((Math.tan((FOV * Math.PI) / 360) * VW) / VH), a0 = yaw - Math.PI / 2; ctx.fillStyle = "rgba(248,204,255,0.17)"; ctx.beginPath(); ctx.moveTo(px, py); ctx.arc(px, py, R + 6, a0 - half, a0 + half); ctx.closePath(); ctx.fill(); ctx.restore(); dot(ctx, px, py, 4, "#fff", 6);
    for (const q of GOALS) { dot(ctx, px + q.p[0] * sc, py + q.p[2] * sc, 4.5, q.c, 5); letter(g, q.n, px + q.p[0] * sc, py + q.p[2] * sc - 11, q.c, 9); }
    const key = [[0, "goal in view"], [1, "goal out of view"], [2, "wrong side: goal behind,"]] as [number, string][]; ctx.font = "600 10px ui-sans-serif, system-ui, sans-serif";
    key.forEach(([k, t], i) => { const y = 250 + i * 22, m = { on: false, x: 470, y, a: 0, behind: false }; if (k) arrow(g, m, p.glow, k === 2); else { ctx.save(); ctx.translate(470, y); ctx.rotate(Math.PI / 4); ctx.fillStyle = p.glow; ctx.fillRect(-5, -5, 10, 10); ctx.restore(); } ctx.fillStyle = "#eaf1f8"; ctx.fillText(t, 488, y + 3.5); }); ctx.fillStyle = "#eaf1f8"; ctx.fillText("direction not reversed", 488, 311);
    tag(g, "Off-screen objective markers", 14, 18, { maxW: 420, color: p.glow }); tag(g, "seen from above", px, 24, { size: 9, align: "center" }); } });
