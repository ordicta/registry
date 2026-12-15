import { run, C, text, btn, type Demo } from "./kit.ts";
// Oblique near-plane clipping following three.js Reflector (MIT) and Lengyel (2005), in a 2D side view (y up, z across).
// The camera is reflected in the mirror line y = 0; the mirror plane is moved into the reflection camera's view space,
// q = ((sign(a) + P8) / P0, (sign(b) + P9) / P5, -1, (1 + P10) / P14), the plane is scaled by 2 / dot(plane, q) and
// written into the projection's third row (+1 on z). Every cell of the scene is then pushed through that matrix: cells
// the reflection camera keeps are shaded. Toggle to compare with the ordinary near plane.
type V = [number, number];
export function reflectionMatrix(cam: V, target: V, fovDeg: number, n: number, f: number, oblique: boolean) {
  const rc: V = [cam[0], -cam[1]], rt: V = [target[0], -target[1]]; const fw0 = [rt[0] - rc[0], rt[1] - rc[1]], L = Math.hypot(fw0[0], fw0[1]); const fw: V = [fw0[0] / L, fw0[1] / L]; const up: V = [-fw[0], fw[1]];
  // view coords: yv = dot(p - rc, upv), zv = -dot(p - rc, fw), with upv perpendicular to fw (2D: rotate fw by 90 degrees towards +y)
  const upv: V = fw[0] >= 0 ? [-fw[1], fw[0]] : [fw[1], -fw[0]]; void up;
  const toView = (p: V): V => { const d: V = [p[0] - rc[0], p[1] - rc[1]]; return [d[0] * upv[0] + d[1] * upv[1], -(d[0] * fw[0] + d[1] * fw[1])]; };
  const e = new Array(16).fill(0); const t = 1 / Math.tan((fovDeg * Math.PI) / 360); e[0] = t; e[5] = t; e[10] = -(f + n) / (f - n); e[14] = (-2 * f * n) / (f - n); e[11] = -1;
  if (oblique) { const nv: V = [upv[1], -fw[1]]; const p0 = toView([0, 0]); const dpl = -(nv[0] * p0[0] + nv[1] * p0[1]); const clip = [0, nv[0], nv[1], dpl];
    const q = [(Math.sign(clip[0]) + e[8]) / e[0], (Math.sign(clip[1]) + e[9]) / e[5], -1, (1 + e[10]) / e[14]]; const dt = clip[0] * q[0] + clip[1] * q[1] + clip[2] * q[2] + clip[3] * q[3]; const cl = clip.map((v) => (v * 2) / dt);
    e[2] = cl[0]; e[6] = cl[1]; e[10] = cl[2] + 1; e[14] = cl[3]; }
  const inside = (p: V) => { const [yv, zv] = toView(p); const w = -zv; if (w <= 0) return false; const yc = e[5] * yv, zc = e[6] * yv + e[10] * zv + e[14]; return Math.abs(yc) <= w && zc >= -w && zc <= w; };
  return { rc, rt, inside, e }; }
export default (el: HTMLElement, animated: boolean) => {
  let oblique = true, drag: V | null = null; const N = 240;
  const camAt = (k: number): V => drag ?? [-3.2 + 1.2 * Math.sin((k / N) * Math.PI * 2), 2.2 + 0.9 * Math.cos((k / N) * Math.PI * 2)]; const target: V = [1.2, 0];
  const rock: V[] = [[1.6, 0.9], [2.6, 0.7], [3.0, -0.6], [2.2, -1.1], [1.5, -0.5]]; const post: V[] = [[-0.4, 0], [-0.2, 0], [-0.2, 1.6], [-0.4, 1.6]];
  let geo = { X: (x: number) => x, Y: (y: number) => y, s: 1, ox: 0, oy: 0 };
  const d: Demo = { frames: N, fps: 30, aspect: 0.72, caption: "Oblique near plane, side view: the camera (orange) looks at a mirror (blue line); the reflection camera (violet) is its mirror image. The shaded cells are what the reflection camera's projection keeps. With the oblique near plane the kept region starts exactly at the mirror, so the part of the rock below the mirror is not drawn into the reflection; switch it off to see the ordinary near plane let it in. Drag to move the camera.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const cam = camAt(k);
      const x0 = -5, x1 = 5, y0 = -3.6, y1 = 3.6; const s = Math.min(w / (x1 - x0), (h - 40) / (y1 - y0)); const ox = (w - s * (x1 - x0)) / 2, oy = 28; const X = (x: number) => ox + (x - x0) * s, Y = (y: number) => oy + (y1 - y) * s; geo = { X, Y, s, ox, oy };
      const M = reflectionMatrix(cam, target, 50, 0.3, 40, oblique); const cell = Math.max(4, s * 0.12);
      ctx.fillStyle = c.a3; ctx.globalAlpha = 0.16; for (let py = oy; py < oy + (y1 - y0) * s; py += cell) for (let px = ox; px < ox + (x1 - x0) * s; px += cell) { const p: V = [x0 + (px + cell / 2 - ox) / s, y1 - (py + cell / 2 - oy) / s]; if (M.inside(p)) ctx.fillRect(px, py, cell, cell); } ctx.globalAlpha = 1;
      const poly = (pts: V[], col: string, alpha: number) => { ctx.fillStyle = col; ctx.globalAlpha = alpha; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])))); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; };
      // rock: part above (kept) and the clipped part tinted by whether the reflection camera keeps it
      poly(rock, c.a2, 0.35); poly(post, c.ink, 0.5);
      for (const p of rock) { const keep = M.inside(p); ctx.fillStyle = keep ? c.a2 : c.mut; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 3.5, 0, 7); ctx.fill(); }
      ctx.strokeStyle = c.a1; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(x0), Y(0)); ctx.lineTo(X(x1), Y(0)); ctx.stroke();
      ctx.strokeStyle = c.a2; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X(cam[0]), Y(cam[1])); ctx.lineTo(X(target[0]), Y(0)); ctx.stroke(); ctx.strokeStyle = c.a3; ctx.beginPath(); ctx.moveTo(X(M.rc[0]), Y(M.rc[1])); ctx.lineTo(X(target[0]), Y(0)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(X(cam[0]), Y(cam[1]), 6, 0, 7); ctx.fill(); ctx.fillStyle = c.a3; ctx.beginPath(); ctx.arc(X(M.rc[0]), Y(M.rc[1]), 6, 0, 7); ctx.fill();
      const under = rock.filter((p) => p[1] < 0 && M.inside(p)).length;
      text(ctx, (oblique ? "oblique near plane: " : "ordinary near plane: ") + (under ? under + " rock corners below the mirror leak in" : "nothing below the mirror is kept"), 8, 16, under ? c.a2 : c.ink, 12);
      text(ctx, "shaded: kept by the reflection camera", 8, h - 8, c.mut, 11); },
    pointer(x, y, kind) { if (kind === "up") return false; const p: V = [(x - geo.ox) / geo.s - 5, 3.6 - (y - geo.oy) / geo.s]; if (p[1] > 0.4) { drag = [Math.max(-4.8, Math.min(4.8, p[0])), Math.min(3.4, p[1])]; return true; } return false; },
    extra(bar, refresh) { const b = btn(bar, "Oblique: on", () => { oblique = !oblique; b.textContent = "Oblique: " + (oblique ? "on" : "off"); refresh(); }); } };
  return run(el, d, animated);
};
