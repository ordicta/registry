import { define, backdrop, vignette, tag, pal, css, glowLine, dot, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// camera-controls style orbit: input moves the end values of azimuth, polar angle and distance; every frame each
// current value moves toward its end by a fraction set from the smoothing time and delta time, so the camera glides
// and settles. The right panel plots the end value stepping and the damped value following it.
const DT = 1 / 60, N = 720, SMOOTH = 0.25;
function sim() { let az = 0.3, end = 0.3, dist = 6, dEnd = 6; const out: { az: number; end: number; dist: number; dEnd: number }[] = [];
  for (let f = 0; f < N; f++) { if (f === 40) end += 1.4; if (f === 170) end -= 2.2; if (f === 300) dEnd = 3.6; if (f === 420) { end += 1.1; dEnd = 6.5; } if (f === 560) end -= 0.8;
    const k = 1 - Math.exp(-DT / SMOOTH * 2.2); az += (end - az) * k; dist += (dEnd - dist) * k; out.push({ az, end, dist, dEnd }); }
  return out; }
const frames = sim();
export default define<typeof frames>({ domain: "camera", seed: 4, params: { smoothingTime: SMOOTH, dt: DT }, illustrative: false, animated: true, seconds: 12,
  alt: "Left, a top-down view of an orbit camera circling a target at the centre. A dashed marker shows where the input wants the camera to be, and the camera glides after it along the orbit ring and settles. Right, a chart over time: the target angle jumps in steps when input arrives, while the actual angle follows each step as a smooth curve that eases into place.",
  setup: () => frames,
  draw(g, s) { backdrop(g, "camera", false); const { ctx } = g; const p = pal("camera"); const fi = Math.floor(g.t * s.length) % s.length; const f = s[fi];
    const cx = 160, cy = 200, r = f.dist * 17; ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    dot(ctx, cx, cy, 6, p.glow, 10);
    const ex = cx + Math.cos(f.end) * r, ey = cy + Math.sin(f.end) * r; ctx.strokeStyle = css(p.B, 0.9); ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(ex, ey, 8, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    const trail: [number, number][] = []; for (let i = Math.max(0, fi - 90); i <= fi; i++) trail.push([cx + Math.cos(s[i].az) * s[i].dist * 17, cy + Math.sin(s[i].az) * s[i].dist * 17]); glowLine(ctx, trail, css(p.A, 0.6), 2, 6);
    const kx = cx + Math.cos(f.az) * r, ky = cy + Math.sin(f.az) * r; ctx.strokeStyle = "rgba(255,255,255,0.3)"; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(cx, cy); ctx.stroke(); dot(ctx, kx, ky, 6, INK, 6);
    tag(g, "camera", kx + 10, ky - 8, { size: 9 }); tag(g, "input target", ex + 10, ey + 14, { size: 9, color: p.b });
    const gx = 340, gy = 70, gw = 280, gh = 230; ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.strokeRect(gx, gy, gw, gh);
    const all = s.flatMap((q) => [q.az, q.end]); const lo = Math.min(...all) - 0.2, hi = Math.max(...all) + 0.2; const px = (i: number) => gx + i / (s.length - 1) * gw, py = (v: number) => gy + gh - (v - lo) / (hi - lo) * gh;
    ctx.strokeStyle = css(p.B, 0.8); ctx.setLineDash([4, 3]); ctx.beginPath(); s.forEach((q, i) => i ? ctx.lineTo(px(i), py(q.end)) : ctx.moveTo(px(i), py(q.end))); ctx.stroke(); ctx.setLineDash([]);
    glowLine(ctx, s.slice(0, fi + 1).map((q, i) => [px(i), py(q.az)] as [number, number]), p.glow, 2, 6);
    ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.beginPath(); ctx.moveTo(px(fi), gy); ctx.lineTo(px(fi), gy + gh); ctx.stroke();
    tag(g, "end value (input)", gx + 8, gy + 16, { size: 9, color: p.b }); tag(g, "damped value", gx + 8, gy + 32, { size: 9 });
    vignette(g, 0.25); tag(g, "Orbit controls: input sets end values, each frame damps toward them", 16, 24, { maxW: 560, color: INK }); tag(g, "top-down orbit", 20, 346, { size: 9, color: MUTED }); } });
