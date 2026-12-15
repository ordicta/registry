import { run, C, text, slider, type Demo } from "./kit.ts";
// Shadow acne and its two fixes, in a 2D cross-section following Godot's directional-light shadow lookup (MIT):
// an orthographic shadow map with 0.1 m texels stores the nearest depth at each texel centre; a receiver on flat ground
// is moved towards the light by the depth bias, and along its geometric normal by (normal bias x texel size), with the
// part of that offset that lies along the light removed. A 2 m board floats 0.3 m above the ground. The sun's elevation
// sweeps from 8 to 70 degrees; each strip shows which ground points test as shadowed.
type Sim = (x: number) => boolean;
export function shadowSim(elevDeg: number, texel: number, bias: number, normal: number, box = [-1, 1, 0.3, 0.4]): Sim {
  const e = (elevDeg * Math.PI) / 180, L = [Math.cos(e), Math.sin(e)], T = [-Math.sin(e), Math.cos(e)], u0 = -8, n = Math.ceil(16 / texel), map = new Float64Array(n);
  for (let i = 0; i < n; i++) { const u = u0 + (i + 0.5) * texel; let z = (u * L[0]) / L[1], t0 = -1e9, t1 = 1e9;
    for (const ax of [0, 1]) { const a = u * T[ax], d = -L[ax], lo = box[ax * 2], hi = box[ax * 2 + 1]; let ta = (lo - a) / d, tb = (hi - a) / d; if (ta > tb) [ta, tb] = [tb, ta]; t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); }
    if (t0 <= t1) z = Math.min(z, t0); map[i] = z; }
  return (x: number) => { const fac = 1 - Math.max(0, -L[1]); let nx = 0, ny = fac * normal * texel; const k = nx * L[0] + ny * L[1]; nx -= L[0] * k; ny -= L[1] * k;
    const px = x + L[0] * bias + nx, py = L[1] * bias + ny; const u = px * T[0] + py * T[1], z = -(px * L[0] + py * L[1]); const i = Math.floor((u - u0) / texel); return i >= 0 && i < n && z > map[i] + 1e-9; };
}
export default (el: HTMLElement, animated: boolean) => {
  let bias = 0.09, normal = 1; const N = 180, elev = (k: number) => 8 + 62 * (0.5 - 0.5 * Math.cos((k / N) * 2 * Math.PI));
  const d: Demo = { frames: N, fps: 30, aspect: 0.78, caption: "Shadow acne and its fixes in a side view. The sun's elevation sweeps from 8 to 70 degrees above flat ground with a board floating 0.3 m above it; the shadow map has 0.1 m texels. Top strip: no bias, so about half of every texel's worth of ground wrongly shadows itself (stripes). Middle: a constant depth bias towards the light, which works at steep angles but leaves acne when the sun is low. Bottom: a normal offset of a set number of texels, as in Godot, which removes acne at every angle but thins the shadow edge. Bright = lit, dark = shadowed; the outlined span is where the true shadow falls. Sliders set the depth bias (metres) and the normal bias (texels).",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const el0 = elev(k), e = (el0 * Math.PI) / 180;
      const rows: [string, Sim][] = [["no bias", shadowSim(el0, 0.1, 0, 0)], ["depth bias " + bias.toFixed(2) + " m", shadowSim(el0, 0.1, bias, 0)], ["normal offset " + normal.toFixed(1) + " texel", shadowSim(el0, 0.1, 0, normal)]];
      const xmin = -5, xmax = 3, X = (x: number) => 10 + ((x - xmin) / (xmax - xmin)) * (w - 20); const s0 = -1 - 0.4 / Math.tan(e), s1 = 1 - 0.3 / Math.tan(e);
      text(ctx, "sun " + el0.toFixed(0) + " deg", w - 10, 18, c.ink, 12, "right"); ctx.strokeStyle = c.a2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w - 60, 30); ctx.lineTo(w - 60 - 30 * Math.cos(e), 30 + 30 * Math.sin(e)); ctx.stroke();
      const rh = (h - 40) / 3;
      rows.forEach(([lab, sim], r) => { const y0 = 34 + r * rh, gy = y0 + rh * 0.62, sc = (w - 20) / (xmax - xmin); let acne = 0, lit = 0, kept = 0, sh = 0;
        ctx.fillStyle = c.a3; ctx.fillRect(X(-1), gy - 0.4 * sc * 0.5, X(1) - X(-1), 0.1 * sc * 0.5 + 1);
        for (let px = 10; px < w - 10; px++) { const x = xmin + ((px - 10) / (w - 20)) * (xmax - xmin); const dark = sim(x); const tr = x >= s0 && x <= s1; if (tr) { sh++; if (dark) kept++; } else { lit++; if (dark) acne++; } ctx.fillStyle = dark ? c.line : c.a2; ctx.fillRect(px, gy, 1, 8); }
        ctx.strokeStyle = c.ink; ctx.lineWidth = 1; ctx.strokeRect(X(Math.max(xmin, s0)), gy - 1, X(s1) - X(Math.max(xmin, s0)), 10);
        text(ctx, lab, 10, y0 + 12, c.ink, 12); text(ctx, "wrongly dark " + ((100 * acne) / Math.max(1, lit)).toFixed(0) + "%, shadow kept " + ((100 * kept) / Math.max(1, sh)).toFixed(0) + "%", 10, gy + 24, c.mut, 11); }); },
    extra(bar, refresh) { slider(bar, "depth bias m", 0, 0.3, 0.01, bias, (v) => { bias = v; refresh(); }); slider(bar, "normal bias texels", 0, 2, 0.1, normal, (v) => { normal = v; refresh(); }); } };
  return run(el, d, animated);
};
