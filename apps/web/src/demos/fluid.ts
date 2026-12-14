import { run, C, text, slider, type Demo } from "./kit.ts";
// Stable fluids on a 64x40 grid (Stam's steps): add a swirling force and dye, advect velocity by tracing back, compute divergence, run Jacobi passes for pressure, subtract its gradient, advect dye. Simulated incrementally as the demo plays; scrubbing back restarts.
export default (el: HTMLElement, animated: boolean) => {
  let iters = 20; const NX = 64, NY = 40, N = NX * NY; let u = new Float32Array(N), v = new Float32Array(N), dye = new Float32Array(N), last = -1;
  const I = (x: number, y: number) => Math.min(NY - 1, Math.max(0, y)) * NX + Math.min(NX - 1, Math.max(0, x));
  const samp = (f: Float32Array, x: number, y: number) => { x = Math.min(NX - 1.001, Math.max(0, x)); y = Math.min(NY - 1.001, Math.max(0, y)); const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j; return (1 - b) * ((1 - a) * f[I(i, j)] + a * f[I(i + 1, j)]) + b * ((1 - a) * f[I(i, j + 1)] + a * f[I(i + 1, j + 1)]); };
  const adv = (f: Float32Array, dt: number, decay: number) => { const o = new Float32Array(N); for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = y * NX + x; o[i] = samp(f, x - dt * u[i], y - dt * v[i]) / (1 + decay * dt); } return o; };
  const reset = () => { u = new Float32Array(N); v = new Float32Array(N); dye = new Float32Array(N); last = -1; };
  const step = (k: number) => { const t = k / 30, cx = 32 + 18 * Math.cos(t * 1.3), cy = 20 + 10 * Math.sin(t * 1.7), fx = -Math.sin(t * 1.3) * 30, fy = Math.cos(t * 1.7) * 30;
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const r = (x - cx) ** 2 + (y - cy) ** 2; if (r < 9) { const i = y * NX + x, s = Math.exp(-r / 4); u[i] += fx * s * 0.2; v[i] += fy * s * 0.2; dye[i] = Math.min(3, dye[i] + s); } }
    const dt = 1, U = adv(u, dt, 0.05), V = adv(v, dt, 0.05); u = U; v = V; const div = new Float32Array(N), p = new Float32Array(N);
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) div[y * NX + x] = 0.5 * (u[I(x + 1, y)] - u[I(x - 1, y)] + v[I(x, y + 1)] - v[I(x, y - 1)]);
    let q = p; for (let it = 0; it < iters; it++) { const nq = new Float32Array(N); for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) nq[y * NX + x] = (q[I(x - 1, y)] + q[I(x + 1, y)] + q[I(x, y - 1)] + q[I(x, y + 1)] - div[y * NX + x]) * 0.25; q = nq; }
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = y * NX + x; u[i] -= 0.5 * (q[I(x + 1, y)] - q[I(x - 1, y)]); v[i] -= 0.5 * (q[I(x, y + 1)] - q[I(x, y - 1)]); }
    dye = adv(dye, dt, 0.02); };
  const d: Demo = { frames: 300, fps: 30, aspect: 0.66, caption: "A moving stir pushes dye around; each step traces back along the flow and removes any squeezing with a pressure solve", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); if (k < last) reset(); while (last < k) step(++last);
    const H = h - 26, cw = w / NX, ch = H / NY; for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const s = Math.min(1, dye[y * NX + x] / 2); if (s < 0.02) continue; ctx.fillStyle = "rgba(92,200,255," + s.toFixed(3) + ")"; ctx.fillRect(x * cw, y * ch, cw + 0.5, ch + 0.5); }
    ctx.strokeStyle = c.a2; ctx.globalAlpha = 0.6; ctx.beginPath(); for (let y = 2; y < NY; y += 4) for (let x = 2; x < NX; x += 4) { const i = y * NX + x; ctx.moveTo((x + 0.5) * cw, (y + 0.5) * ch); ctx.lineTo((x + 0.5 + u[i] * 1.5) * cw, (y + 0.5 + v[i] * 1.5) * ch); } ctx.stroke(); ctx.globalAlpha = 1;
    text(ctx, "64 x 40 grid, " + iters + " pressure passes; orange: velocity", 10, h - 8, c.mut, 12); },
    extra(bar, refresh) { slider(bar, "pressure passes", 0, 40, 5, iters, (val) => { iters = val; reset(); refresh(); }); } };
  return run(el, d, animated);
};
