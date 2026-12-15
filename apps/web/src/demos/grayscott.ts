import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// Gray-Scott reaction-diffusion following the jsexp shader (grayscott/index.html, BSD-3-Clause): 5-point Laplacian, u diffuses at 0.2097 and v at 0.105,
// reaction u*v*v, feed F*(1-u), kill (F+k)*v, wrap-around edges, several passes per frame. Runs on the CPU on a small grid; tap to paint v.
const G = 96;
export function gsStep(u: Float32Array, v: Float32Array, u2: Float32Array, v2: Float32Array, F: number, K: number, dt: number) {
  for (let y = 0; y < G; y++) { const ym = ((y + G - 1) % G) * G, yp = ((y + 1) % G) * G, yc = y * G;
    for (let x = 0; x < G; x++) { const xm = (x + G - 1) % G, xp = (x + 1) % G, i = yc + x; const a = u[i], b = v[i];
      const lu = u[yc + xm] + u[yc + xp] + u[ym + x] + u[yp + x] - 4 * a, lv = v[yc + xm] + v[yc + xp] + v[ym + x] + v[yp + x] - 4 * b; const r = a * b * b;
      u2[i] = a + dt * (0.2097 * lu - r + F * (1 - a)); v2[i] = b + dt * (0.105 * lv + r - (F + K) * b); } } }
export default (el: HTMLElement, animated: boolean) => {
  const presets: [string, number, number][] = [["worms", 0.037, 0.06], ["spots", 0.03, 0.062], ["mazes", 0.029, 0.057], ["spreading spots", 0.025, 0.06]]; let p = 0;
  let u = new Float32Array(G * G), v = new Float32Array(G * G), u2 = new Float32Array(G * G), v2 = new Float32Array(G * G); let at = -1; const paints: [number, number, number][] = [];
  const reset = () => { u.fill(1); v.fill(0); const r = rng(7); for (let s = 0; s < 14; s++) { const cx = Math.floor(r() * G), cy = Math.floor(r() * G); for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) v[((cy + dy + G) % G) * G + ((cx + dx + G) % G)] = 0.9; } at = 0; };
  const paint = (gx: number, gy: number) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy < 5) v[((gy + dy + G) % G) * G + ((gx + dx + G) % G)] = 0.9; };
  const N = 400, PER = 8; const off = document.createElement("canvas"); off.width = G; off.height = G; const octx = off.getContext("2d")!; const im = octx.createImageData(G, G);
  const advance = (k: number) => { if (k < at || at < 0) { reset(); for (const q of paints) if (q[2] <= 0) paint(q[0], q[1]); } while (at < k) { for (let s = 0; s < PER; s++) { gsStep(u, v, u2, v2, presets[p][1], presets[p][2], 1); [u, u2] = [u2, u]; [v, v2] = [v2, v]; } at++; for (const q of paints) if (q[2] === at) paint(q[0], q[1]); } };
  let geo = { ox: 0, oy: 0, s: 1 };
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "Two chemicals on a 96 by 96 grid with wrap-around edges, updated eight times per frame with the jsexp equations: both spread to their neighbours, u plus two v becomes three v, u is fed at rate F and v is removed at F plus k. Brightness shows v. Patches seeded at the start grow into the pattern the preset's feed and kill pair produces. Tap or drag to paint more v; the button cycles presets.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); advance(k);
      for (let i = 0; i < G * G; i++) { const t = Math.min(1, Math.max(0, v[i] * 2.6)); im.data[i * 4] = 20 + t * 235; im.data[i * 4 + 1] = 30 + t * 150; im.data[i * 4 + 2] = 60 + t * 24 + (1 - t) * 60; im.data[i * 4 + 3] = 255; }
      octx.putImageData(im, 0, 0); const s = Math.min(w - 16, h - 44); geo = { ox: (w - s) / 2, oy: 40, s }; ctx.imageSmoothingEnabled = true; ctx.drawImage(off, geo.ox, geo.oy, s, s);
      text(ctx, presets[p][0] + ": F " + presets[p][1] + "  k " + presets[p][2], 8, 16, c.ink, 11); text(ctx, "steps: " + at * PER, 8, 32, c.mut, 11); },
    pointer(x, y, kind) { if (kind === "up") return false; const gx = Math.floor(((x - geo.ox) / geo.s) * G), gy = Math.floor(((y - geo.oy) / geo.s) * G); if (gx < 0 || gy < 0 || gx >= G || gy >= G) return false; paint(gx, gy); paints.push([gx, gy, at]); return true; },
    extra(bar, refresh) { const b = btn(bar, "Preset: worms", () => { p = (p + 1) % presets.length; b.textContent = "Preset: " + presets[p][0]; paints.length = 0; at = -1; refresh(); }); } };
  return run(el, d, animated);
};
