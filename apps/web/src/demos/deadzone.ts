import { run, C, text, slider, type Demo } from "./kit.ts";
// Thumbstick dead zones, following Godot's Input.get_vector (core/input/input.cpp, MIT): zero inside a circle of radius
// d, clamp to length 1, and otherwise rescale the length from d..1 to 0..1. A simulated stick sweeps around, eases in
// towards the centre and wobbles at rest like a worn stick; three panels show what an axial dead zone, a plain radial
// one and the rescaled radial one hand to the game. Drag on any panel to push the stick yourself.
type P = [number, number];
export const getVector = (x: number, y: number, dz: number): P => { const l = Math.hypot(x, y); if (l <= dz) return [0, 0]; if (l > 1) return [x / l, y / l]; const k = (l - dz) / (1 - dz) / l; return [x * k, y * k]; };
const axial = (x: number, y: number, dz: number): P => [Math.abs(x) < dz ? 0 : x, Math.abs(y) < dz ? 0 : y];
const radial = (x: number, y: number, dz: number): P => (Math.hypot(x, y) < dz ? [0, 0] : [x, y]);
export default (el: HTMLElement, animated: boolean) => {
  let dz = 0.2; let drag: P | null = null; const N = 300; let geo = { R: 1, cy: 0, cxs: [0, 0, 0] };
  const stick = (k: number): P => { if (drag) return drag; const t = k / N; if (t < 0.45) { const a = t * 14; return [Math.cos(a) * 1.05, Math.sin(a) * 1.05]; } if (t < 0.8) { const u = (t - 0.45) / 0.35, r = 1 - u * 0.95, a = t * 14; return [Math.cos(a) * r, Math.sin(a) * r]; } return [0.08 * Math.sin(k * 0.7), 0.06 * Math.cos(k * 0.53)]; };
  const d: Demo = { frames: N, fps: 30, aspect: 0.5, caption: "Thumbstick dead zones: the same stick input through an axial, a plain radial and a rescaled radial dead zone, with the raw stick as a hollow dot and the game's input as a filled dot and line",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const R = Math.min(w / 7.2, (h - 60) / 2.2), cy = 28 + R * 1.05; const cxs = [w / 6, w / 2, (5 * w) / 6]; geo = { R, cy, cxs };
      const raw = stick(k); const outs = [axial(raw[0], raw[1], dz), radial(raw[0], raw[1], dz), getVector(raw[0], raw[1], dz)]; const names = ["axial", "radial", "radial, rescaled"];
      cxs.forEach((cx, i) => { ctx.strokeStyle = c.line; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.fillStyle = c.a3; ctx.globalAlpha = 0.25;
        if (i === 0) { const hh = R * dz; ctx.fillRect(cx - R, cy - hh, 2 * R, 2 * hh); ctx.fillRect(cx - hh, cy - R, 2 * hh, 2 * R); } else { ctx.beginPath(); ctx.arc(cx, cy, R * dz, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
        const o = outs[i]; ctx.strokeStyle = c.a1; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + o[0] * R, cy - o[1] * R); ctx.stroke(); ctx.fillStyle = c.a1; ctx.beginPath(); ctx.arc(cx + o[0] * R, cy - o[1] * R, 5, 0, 7); ctx.fill();
        ctx.strokeStyle = c.a2; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx + raw[0] * R, cy - raw[1] * R, 6, 0, 7); ctx.stroke();
        text(ctx, names[i], cx, cy + R + 16, c.ink, 11, "center"); text(ctx, "length " + Math.hypot(o[0], o[1]).toFixed(2), cx, cy + R + 30, c.mut, 10, "center"); });
      text(ctx, "raw stick (" + raw[0].toFixed(2) + ", " + raw[1].toFixed(2) + "), length " + Math.hypot(raw[0], raw[1]).toFixed(2), 8, 15, c.ink, 11); },
    pointer(x, y, kind) { if (kind === "up") { drag = null; return true; } const { R, cy, cxs } = geo; const i = cxs.reduce((b, cx, j) => (Math.abs(x - cx) < Math.abs(x - cxs[b]) ? j : b), 0); drag = [(x - cxs[i]) / R, (cy - y) / R]; return true; },
    extra(bar, refresh) { slider(bar, "dead zone", 0.05, 0.5, 0.05, dz, (x) => { dz = x; refresh(); }); } };
  return run(el, d, animated);
};
