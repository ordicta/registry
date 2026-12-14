import { run, C, text, btn, type Demo } from "./kit.ts";
// Rectangular area light, diffuse part, as in three.js LTC_Evaluate (MIT) with the identity matrix: corners built
// counter-clockwise from centre and half extents, back-face test, frame from normal and view, corners normalised, four
// edge terms with the rational fit to theta / sin(theta) / 2 pi, then the clipped-sphere horizon step. A 2 m x 1 m light
// drifts, turns and tilts over a floor; each cell shows the result. "Point light" swaps in the same light squeezed to
// a point at its centre (area x cos x cos / (pi r^2)), which is far too bright up close and has the wrong shape.
type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V): V => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const edge = (v1: V, v2: V): V => { const x = dot(v1, v2), y = Math.abs(x); const a = 0.8543985 + (0.4965155 + 0.0145206 * y) * y, b = 3.417594 + (4.1616724 + y) * y, v = a / b;
  const t = x > 0 ? v : 0.5 / Math.sqrt(Math.max(1 - x * x, 1e-7)) - v; const c = cross(v1, v2); return [c[0] * t, c[1] * t, c[2] * t]; };
export function ltcDiffuse(P: V, Nn: V, Vw: V, r: V[]): number {
  const ln = cross(sub(r[1], r[0]), sub(r[3], r[0])); if (dot(ln, sub(P, r[0])) < 0) return 0;
  const T1 = norm(sub(Vw, [Nn[0] * dot(Vw, Nn), Nn[1] * dot(Vw, Nn), Nn[2] * dot(Vw, Nn)])); const T2c = cross(Nn, T1), T2: V = [-T2c[0], -T2c[1], -T2c[2]];
  const c = r.map((q) => { const d = sub(q, P); return norm([dot(T1, d), dot(T2, d), dot(Nn, d)]); }); let f: V = [0, 0, 0];
  for (let i = 0; i < 4; i++) { const e = edge(c[i], c[(i + 1) % 4]); f = [f[0] + e[0], f[1] + e[1], f[2] + e[2]]; }
  const l = Math.hypot(f[0], f[1], f[2]); return Math.max((l * l + f[2]) / (l + 1), 0); }
export default (el: HTMLElement, animated: boolean) => {
  const F = 480; let point = false; const buf = document.createElement("canvas"); const N: V = [0, 0, 1], VIEW: V = [0, -0.6, 0.8];
  const light = (k: number) => { const t = (k / F) * Math.PI * 2; const c: V = [1.6 * Math.sin(t), 0.7 * Math.sin(2 * t), 1.25 + 0.6 * Math.cos(t)]; const a = 0.6 * t, tilt = 0.55 * Math.sin(3 * t);
    const hw: V = [Math.cos(a), Math.sin(a), 0], hh: V = [-0.5 * Math.sin(a) * Math.cos(tilt), 0.5 * Math.cos(a) * Math.cos(tilt), 0.5 * Math.sin(tilt)];
    const r: V[] = [[c[0] + hw[0] - hh[0], c[1] + hw[1] - hh[1], c[2] + hw[2] - hh[2]], [c[0] - hw[0] - hh[0], c[1] - hw[1] - hh[1], c[2] - hw[2] - hh[2]], [c[0] - hw[0] + hh[0], c[1] - hw[1] + hh[1], c[2] - hw[2] + hh[2]], [c[0] + hw[0] + hh[0], c[1] + hw[1] + hh[1], c[2] + hw[2] + hh[2]]];
    return { c, r, ln: norm(cross(sub(r[1], r[0]), sub(r[3], r[0]))), area: 4 * Math.hypot(...hw) * Math.hypot(...hh) }; };
  const d: Demo = { frames: F, fps: 30, aspect: 0.7, caption: "A 2 m by 1 m rectangular light drifting, turning and tilting over a floor seen from above. Each cell is lit with three.js's linearly transformed cosine code (diffuse part). Point light mode squeezes the same light into a point, which is too bright underneath and loses the light's shape", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const L = light(k);
      const top = 22, ph = h - top - 40, cols = Math.max(48, Math.min(96, Math.floor(w / 6))), rows = Math.round((cols * ph) / w); const X0 = -4, X1 = 4, Y0 = -2.6, Y1 = 2.6;
      let peak = 0; const vals: number[] = [];
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const P: V = [X0 + ((i + 0.5) / cols) * (X1 - X0), Y1 - ((j + 0.5) / rows) * (Y1 - Y0), 0]; let e: number;
        if (point) { const dv = sub(L.c, P), r2 = dot(dv, dv), dn = norm(dv); e = Math.max(0, dn[2]) * Math.max(0, -dot(L.ln, dn)) * L.area / (Math.PI * r2); } else e = ltcDiffuse(P, N, VIEW, L.r);
        vals.push(e); if (e > peak) peak = e; }
      if (buf.width !== cols || buf.height !== rows) { buf.width = cols; buf.height = rows; } const bc = buf.getContext("2d")!, img = bc.createImageData(cols, rows);
      for (let q = 0; q < vals.length; q++) { const v = Math.min(1, Math.sqrt(vals[q] / 0.6)); img.data[q * 4] = 18 + 237 * v; img.data[q * 4 + 1] = 24 + 196 * v * v; img.data[q * 4 + 2] = 32 + 120 * v * v * v; img.data[q * 4 + 3] = 255; }
      bc.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(buf, 0, top, w, ph);
      const sx = (x: number) => ((x - X0) / (X1 - X0)) * w, sy = (y: number) => top + ((Y1 - y) / (Y1 - Y0)) * ph;
      ctx.strokeStyle = c.a1; ctx.lineWidth = 2; ctx.beginPath(); L.r.forEach((q, i) => (i ? ctx.lineTo(sx(q[0]), sy(q[1])) : ctx.moveTo(sx(q[0]), sy(q[1])))); ctx.closePath(); ctx.stroke();
      text(ctx, point ? "point light at the centre (same power)" : "area light, three.js LTC diffuse", 8, 15, c.ink, 11);
      text(ctx, "light height " + L.c[2].toFixed(2) + " m, tilt " + Math.round((Math.acos(Math.min(1, Math.abs(L.ln[2]))) * 180) / Math.PI) + " deg", 8, h - 22, c.mut, 10);
      text(ctx, "brightest floor value " + peak.toFixed(3) + (point ? " (overestimate)" : ""), 8, h - 8, point ? c.a2 : c.mut, 10);
    }, extra(bar, refresh) { const b = btn(bar, "Point light", () => { point = !point; b.textContent = point ? "Area light" : "Point light"; refresh(); }); } };
  return run(el, d, animated);
};
