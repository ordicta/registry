import { run, C, text, btn, type Demo } from "./kit.ts";
// Morph targets as in three.js morphtarget_vertex (MIT): position = base x baseInfluence + sum(weight_i x offset_i),
// with baseInfluence 1 because the targets are stored as offsets (morphTargetsRelative). A face of 68 vertices has four
// targets (smile, jaw open, blink, brows up) whose weights follow their own curves. The strip on the right is the
// layout three.js packs into its data texture: one layer per target, one texel per vertex, brightness = offset length.
type P = [number, number];
const base: P[] = [], groups: [number, number, boolean][] = [];
const ring = (cx: number, cy: number, rx: number, ry: number, n: number) => { const s = base.length; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; base.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } groups.push([s, n, true]); };
const strip = (pts: P[]) => { const s = base.length; base.push(...pts); groups.push([s, pts.length, false]); };
ring(0, 0, 1, 1.25, 28); ring(-0.38, -0.3, 0.17, 0.1, 10); ring(0.38, -0.3, 0.17, 0.1, 10); ring(0, 0.55, 0.36, 0.06, 12);
strip([[-0.6, -0.55], [-0.45, -0.62], [-0.3, -0.6], [-0.18, -0.55]]); strip([[0.18, -0.55], [0.3, -0.6], [0.45, -0.62], [0.6, -0.55]]);
const NV = base.length; const zero = () => base.map(() => [0, 0] as P);
const smile = zero(), jaw = zero(), blink = zero(), brow = zero();
const mouth = groups[3][0]; for (let i = 0; i < 12; i++) { const [x, y] = base[mouth + i]; smile[mouth + i] = [x * 0.25, -Math.pow(Math.abs(x) / 0.36, 2) * 0.16 + (y > 0.55 ? 0.03 : 0)]; jaw[mouth + i] = [0, y > 0.55 ? 0.26 : 0.02]; }
for (let i = 0; i < 28; i++) { const [, y] = base[i]; if (y > 0.3) jaw[i] = [0, ((y - 0.3) / 0.95) * 0.3]; }
for (const g of [1, 2]) { const [s, n] = groups[g]; for (let i = 0; i < n; i++) { const [, y] = base[s + i]; blink[s + i] = [0, (-0.3 - y) * 0.9]; } }
for (const g of [4, 5]) { const [s, n] = groups[g]; for (let i = 0; i < n; i++) brow[s + i] = [0, -0.16 - (i === 0 || i === n - 1 ? 0 : 0.04)]; }
const TARGETS = [{ name: "smile", d: smile }, { name: "jaw open", d: jaw }, { name: "blink", d: blink }, { name: "brows up", d: brow }];
export function morph(weights: number[]): P[] { return base.map((b, v) => { let x = b[0], y = b[1]; TARGETS.forEach((t, i) => { if (weights[i] !== 0) { x += t.d[v][0] * weights[i]; y += t.d[v][1] * weights[i]; } }); return [x, y]; }); }
export default (el: HTMLElement, animated: boolean) => {
  const F = 480; let arrows = false;
  const wts = (k: number) => { const t = k / F; const bump = (c: number, wd: number) => { const d = Math.min(Math.abs(t - c), 1 - Math.abs(t - c)); return Math.max(0, 1 - (d / wd) ** 2); };
    return [bump(0.2, 0.18), bump(0.55, 0.14), Math.max(bump(0.4, 0.025), bump(0.82, 0.025)), bump(0.7, 0.16) * 0.9 + bump(0.2, 0.1) * 0.4]; };
  const d: Demo = { frames: F, fps: 30, aspect: 0.72, caption: "A face of 68 vertices with four morph targets: smile, jaw open, blink and brows up. Each target stores how far every vertex moves; the face is the base plus each offset times its weight. Bars show the weights, and the strip shows the per-vertex offsets as they would be packed into three.js's data texture", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const W = wts(k), P = morph(W); const fw = w * 0.6, s = Math.min(fw, h) * 0.36, ox = fw / 2, oy = h * 0.5;
      const X = (p: P) => ox + p[0] * s, Y = (p: P) => oy + p[1] * s;
      groups.forEach(([st, n, closed], g) => { ctx.strokeStyle = g === 0 ? c.ink : g === 3 ? c.a2 : c.a1; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < n; i++) { const p = P[st + i]; i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)); } if (closed) ctx.closePath(); ctx.stroke(); });
      if (arrows) { ctx.strokeStyle = c.a3; ctx.lineWidth = 1; for (let v = 0; v < NV; v++) { const b = base[v], p = P[v]; if (Math.hypot(p[0] - b[0], p[1] - b[1]) < 0.005) continue; ctx.beginPath(); ctx.moveTo(X(b), Y(b)); ctx.lineTo(X(p), Y(p)); ctx.stroke(); ctx.fillStyle = c.a3; ctx.fillRect(X(b) - 1, Y(b) - 1, 2, 2); } }
      const rx = fw + 4, bw = w - rx - 10; TARGETS.forEach((t, i) => { const y = 24 + i * 34; text(ctx, t.name + "  " + W[i].toFixed(2), rx, y, c.ink, 11); ctx.fillStyle = c.line; ctx.fillRect(rx, y + 5, bw, 6); ctx.fillStyle = c.a2; ctx.fillRect(rx, y + 5, bw * W[i], 6); });
      const ty = 24 + 4 * 34 + 6; text(ctx, "data texture: layer per target,", rx, ty, c.mut, 10); text(ctx, "texel per vertex", rx, ty + 13, c.mut, 10);
      const cell = bw / NV; TARGETS.forEach((t, i) => { for (let v = 0; v < NV; v++) { const m = Math.min(1, Math.hypot(t.d[v][0], t.d[v][1]) / 0.3); ctx.fillStyle = m > 0 ? "rgba(92,200,255," + (0.15 + 0.85 * m) + ")" : c.line; ctx.fillRect(rx + v * cell, ty + 22 + i * 14, Math.max(1, cell - 0.3), 10); } });
      text(ctx, NV + " vertices, " + TARGETS.length + " targets", 8, h - 10, c.mut, 10);
    }, extra(bar, refresh) { const b = btn(bar, "Show offsets", () => { arrows = !arrows; b.textContent = arrows ? "Hide offsets" : "Show offsets"; refresh(); }); } };
  return run(el, d, animated);
};
