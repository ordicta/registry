import { run, C, text, btn, type Demo } from "./kit.ts";
// Box-projected reflection probe, top-down, following Godot's reflection_process
// (servers/rendering/renderer_rd/shaders/scene_forward_lights_inc.glsl, MIT). A shaded point glides across the floor
// of a room; its reflected ray is intersected with the probe's box (nearest exit plane per axis) and the cube map is
// looked up towards that exit point from the capture point. The dashed line is the uncorrected lookup along the raw ray
// from the capture point, which lands somewhere else on the wall. Drag to move the point; the walls are colour-coded so
// the coloured dot shows which wall colour each lookup would return.
type P = [number, number];
export function project(ext: P, p: P, d: P): P { const l = Math.hypot(d[0], d[1]); const n: P = [d[0] / l, d[1] / l]; const t = Math.min(...[0, 1].map((i) => (n[i] > 0 ? (ext[i] - p[i]) / n[i] : (-ext[i] - p[i]) / n[i]))); return [p[0] + n[0] * t, p[1] + n[1] * t]; }
const wallAt = (ext: P, q: P) => (Math.abs(q[0] - ext[0]) < 1e-6 ? 0 : Math.abs(q[0] + ext[0]) < 1e-6 ? 1 : Math.abs(q[1] - ext[1]) < 1e-6 ? 2 : 3);
export default (el: HTMLElement, animated: boolean) => {
  const N = 240; const ext: P = [5, 3.2]; let drag: P | null = null; let correct = true; let geo = { s: 1, cx: 0, cy: 0 };
  const pos = (k: number): P => drag ?? [Math.sin((k / N) * Math.PI * 2) * 3.8, Math.cos((k / N) * Math.PI * 4) * 1.8 - 0.4];
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "Box-projected reflection probe from above: a point moves across a room, its reflected ray is cut at the box wall, and the lookup direction from the capture point is corrected to aim at that spot",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = Math.min((w - 24) / (2 * ext[0]), (h - 50) / (2 * ext[1])); const cx = w / 2, cy = h / 2 + 8; geo = { s, cx, cy };
      const X = (u: number) => cx + u * s, Y = (v: number) => cy - v * s; const wc = [c.a1, c.a2, c.a3, c.ink];
      ctx.lineWidth = 5; [[ext[0], -ext[1], ext[0], ext[1]], [-ext[0], -ext[1], -ext[0], ext[1]], [-ext[0], ext[1], ext[0], ext[1]], [-ext[0], -ext[1], ext[0], -ext[1]]].forEach((q, i) => { ctx.strokeStyle = wc[i]; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.moveTo(X(q[0]), Y(q[1])); ctx.lineTo(X(q[2]), Y(q[3])); ctx.stroke(); }); ctx.globalAlpha = 1;
      ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.strokeStyle = c.line; ctx.strokeRect(X(-ext[0] + 1), Y(ext[1] - 1), (2 * ext[0] - 2) * s, (2 * ext[1] - 2) * s); ctx.setLineDash([]);
      const p = pos(k); const dir: P = [0.8, 0.6 + 0.3 * Math.sin(k / 20)]; const hit = project(ext, p, dir); const raw = project(ext, [0, 0], dir); const look = correct ? hit : raw;
      ctx.fillStyle = c.mut; ctx.beginPath(); ctx.arc(X(0), Y(0), 5, 0, 7); ctx.fill(); text(ctx, "capture", X(0) + 8, Y(0) + 14, c.mut, 10);
      ctx.strokeStyle = c.a2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(p[0]), Y(p[1])); ctx.lineTo(X(hit[0]), Y(hit[1])); ctx.stroke();
      ctx.strokeStyle = c.mut; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(raw[0]), Y(raw[1])); ctx.stroke(); ctx.setLineDash([]);
      if (correct) { ctx.strokeStyle = c.a1; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(hit[0]), Y(hit[1])); ctx.stroke(); }
      ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 6, 0, 7); ctx.fill(); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(X(hit[0]), Y(hit[1]), 4, 0, 7); ctx.fill();
      const ok = wallAt(ext, look) === wallAt(ext, hit) && Math.hypot(look[0] - hit[0], look[1] - hit[1]) < 0.05;
      text(ctx, (correct ? "box-projected" : "raw direction") + ": lookup lands " + (ok ? "on the spot the ray hits" : Math.hypot(look[0] - hit[0], look[1] - hit[1]).toFixed(1) + " m away from it"), 8, 15, c.ink, 11); },
    pointer(x, y, kind) { if (kind === "up") return false; const u = (x - geo.cx) / geo.s, v = (geo.cy - y) / geo.s; drag = [Math.max(-ext[0] + 0.1, Math.min(ext[0] - 0.1, u)), Math.max(-ext[1] + 0.1, Math.min(ext[1] - 0.1, v))]; return true; },
    extra(bar, refresh) { const b = btn(bar, "Correction: on", () => { correct = !correct; b.textContent = "Correction: " + (correct ? "on" : "off"); refresh(); }); btn(bar, "Release point", () => { drag = null; refresh(); }); } };
  return run(el, d, animated);
};
