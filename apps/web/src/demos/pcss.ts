import { run, C, text, type Demo } from "./kit.ts";
// Percentage-closer soft shadows in a 2D side view, following Fernando (NVIDIA, 2005) and the three.js
// webgl_shadowmap_pcss example (MIT). A 1D shadow map is rendered from the centre of a light bar. For a point on the
// floor: (1) blocker search - average the depths in the map that are nearer than the point, over the region the
// light could be blocked through; (2) penumbra width = (dReceiver - dBlocker) x lightWidth / dBlocker; (3) PCF - the
// fraction of map samples within that width that do not block. The reference is the true visible fraction of the bar.
export interface Scene { H: number; light: number; bx0: number; bx1: number; bh: number }
const TEXELS = 512, HALF_FOV = 1.1, NEAR = 0.5; // tan of the half angle
export function shadowMap(s: Scene) { const m = new Float32Array(TEXELS); const db = s.H - s.bh; for (let i = 0; i < TEXELS; i++) { const u = ((i + 0.5) / TEXELS) * 2 - 1, x = u * HALF_FOV * db; m[i] = x >= s.bx0 && x <= s.bx1 ? db : s.H; } return m; }
const texel = (u: number) => Math.max(0, Math.min(TEXELS - 1, Math.floor(((u + 1) / 2) * TEXELS)));
/** PCSS for a floor point at x. Returns the lit fraction and the intermediate values. */
export function pcss(s: Scene, m: Float32Array, x: number, samples = 32) {
  const zR = s.H, u0 = x / (zR * HALF_FOV), bias = 1e-3;
  // search half-width in map units: the light as seen from the receiver, measured at the near plane (similar triangles)
  const search = ((s.light / 2) * (zR - NEAR)) / (zR * NEAR * HALF_FOV);
  let sum = 0, cnt = 0; for (let i = 0; i < samples; i++) { const u = u0 + (((i + 0.5) / samples) * 2 - 1) * search, d = m[texel(u)]; if (d < zR - bias) { sum += d; cnt++; } }
  if (!cnt) return { lit: 1, blocker: -1, penumbra: 0, search };
  const dB = sum / cnt, pen = ((zR - dB) * s.light) / dB, fr = pen / 2 / (zR * HALF_FOV); let lit = 0;
  for (let i = 0; i < samples; i++) { const u = u0 + (((i + 0.5) / samples) * 2 - 1) * fr; if (zR <= m[texel(u)] + bias) lit++; }
  return { lit: lit / samples, blocker: dB, penumbra: pen, search };
}
export function hard(s: Scene, m: Float32Array, x: number) { return s.H <= m[texel(x / (s.H * HALF_FOV))] + 1e-3 ? 1 : 0; }
/** True visible fraction of the light bar from floor point x (64 points along the bar). */
export function reference(s: Scene, x: number, n = 64) { let v = 0; for (let i = 0; i < n; i++) { const lx = (((i + 0.5) / n) * 2 - 1) * (s.light / 2), t = s.bh / s.H, xb = x + (lx - x) * t; if (!(xb >= s.bx0 && xb <= s.bx1)) v++; } return v / n; }
export default (el: HTMLElement, animated: boolean) => {
  const F = 300; const sc: Scene = { H: 6, light: 1.2, bx0: -0.9, bx1: 0.9, bh: 2 };
  const d: Demo = { frames: F, fps: 30, aspect: 0.85, caption: "A bar floats between a wide light and the floor. As it rises towards the light the shadow's soft edge widens; PCSS (blue) estimates that width from the shadow map and follows the true soft shadow (dashed) where a plain shadow map (grey) stays hard", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const ph = (k / F) * Math.PI * 2; sc.bh = 0.35 + 2.6 * (0.5 - 0.5 * Math.cos(ph)); const m = shadowMap(sc);
      const top = 40, sh = h * 0.5, s = Math.min((w - 20) / 8, sh / sc.H), ox = w / 2, fy = top + sc.H * s; const X = (x: number) => ox + x * s, Y = (y: number) => fy - y * s;
      ctx.fillStyle = "#ffe9a8"; ctx.fillRect(X(-sc.light / 2), Y(sc.H) - 3, sc.light * s, 5); ctx.fillStyle = c.a3; ctx.fillRect(X(sc.bx0), Y(sc.bh) - 3, (sc.bx1 - sc.bx0) * s, 6);
      // shaded floor strip
      const half = 4; for (let i = 0; i < w - 20; i += 2) { const x = (i + 10 - ox) / s; if (Math.abs(x) > half) continue; const v = reference(sc, x); ctx.fillStyle = "rgba(255,233,168," + (0.12 + 0.6 * v).toFixed(3) + ")"; ctx.fillRect(10 + i, fy, 2, 8); }
      // probe point moving along the floor, with its blocker-search cone and penumbra
      const px = -2.2 + 4.4 * (0.5 - 0.5 * Math.cos(ph * 3)); const r = pcss(sc, m, px);
      ctx.strokeStyle = c.mut; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(px), fy); ctx.lineTo(X(-sc.light / 2), Y(sc.H)); ctx.moveTo(X(px), fy); ctx.lineTo(X(sc.light / 2), Y(sc.H)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(X(px), fy, 4, 0, 6.283); ctx.fill();
      if (r.blocker > 0) { ctx.strokeStyle = c.a1; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(px - r.penumbra / 2), fy + 12); ctx.lineTo(X(px + r.penumbra / 2), fy + 12); ctx.stroke(); }
      // profiles
      const gy = fy + 34, gh = h - gy - 26; ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(10, gy, w - 20, gh);
      const curve = (f: (x: number) => number, col: string, dash: number[], lw: number) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash); ctx.beginPath(); for (let i = 0; i <= w - 20; i += 2) { const x = (i + 10 - ox) / s, v = f(x), yy = gy + gh - v * (gh - 6) - 3; i ? ctx.lineTo(10 + i, yy) : ctx.moveTo(10 + i, yy); } ctx.stroke(); ctx.setLineDash([]); };
      curve((x) => hard(sc, m, x), c.mut, [], 1.5); curve((x) => pcss(sc, m, x).lit, c.a1, [], 2.5); curve((x) => reference(sc, x), c.a2, [5, 4], 2);
      const geo = (sc.bh * sc.light) / (sc.H - sc.bh); // (dReceiver - dBlocker) x light / dBlocker
      text(ctx, "blocker height " + sc.bh.toFixed(2) + "   true penumbra: " + geo.toFixed(2), 10, 16, c.ink, 11);
      text(ctx, r.blocker > 0 ? "probe: average blocker depth " + r.blocker.toFixed(2) + ", PCSS width " + r.penumbra.toFixed(2) + " (blue bar)" : "probe: no blocker found in the search, fully lit", 10, 30, c.mut, 10);
      text(ctx, "grey: plain shadow map   blue: PCSS   dashed: true soft shadow", 10, h - 8, c.mut, 10); } };
  return run(el, d, animated);
};
