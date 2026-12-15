import { run, C, text, btn, slider, type Demo } from "./kit.ts";
// Curl noise after Bridson, Hourihan and Nordenstam (2007), as Godot's particle turbulence uses it
// (scene/resources/particle_process_material.cpp, MIT), in 2D: a smooth noise potential psi; particles move with
// v = (dpsi/dy, -dpsi/dx) by central differences, which has no sources or sinks. The button switches to moving down the
// gradient of the same noise, where particles pile into sinks. Particles are re-seeded on a fixed schedule.
const hash = (i: number, j: number) => { let h = (i * 374761393 + j * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j; const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
export const psi = (x: number, y: number, t: number) => vnoise(x * 3 + t * 0.2, y * 3) + 0.5 * vnoise(x * 6 - t * 0.3, y * 6 + 7);
export const curl = (x: number, y: number, t: number, e = 1e-3): [number, number] => [(psi(x, y + e, t) - psi(x, y - e, t)) / (2 * e), -(psi(x + e, y, t) - psi(x - e, y, t)) / (2 * e)];
const grad = (x: number, y: number, t: number, e = 1e-3): [number, number] => [-(psi(x + e, y, t) - psi(x - e, y, t)) / (2 * e), -(psi(x, y + e, t) - psi(x, y - e, t)) / (2 * e)];
export default (el: HTMLElement, animated: boolean) => {
  let useCurl = true, count = 500; const N = 300, LIFE = 150; let pts: Float32Array = new Float32Array(0), at = -1;
  const seed = () => { pts = new Float32Array(count * 2); let s = 9; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < count * 2; i++) pts[i] = r(); };
  const step = (k: number) => { const f = useCurl ? curl : grad; const t = k / 30; for (let i = 0; i < count; i++) { let x = pts[2 * i], y = pts[2 * i + 1]; const v = f(x, y, t); x += v[0] * 0.0025; y += v[1] * 0.0025; x = (x + 1) % 1; y = (y + 1) % 1; pts[2 * i] = x; pts[2 * i + 1] = y; } };
  const advance = (k: number) => { const k0 = Math.floor(k / LIFE) * LIFE; if (at < k0 || at > k) { seed(); at = k0; } while (at < k) { at++; step(at); } };
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "Curl noise: particles that start evenly spread move along the curl of a smooth noise field and keep circulating without bunching; switching to the noise gradient makes them pile into a few sinks",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); advance(k); const top = 22, H = h - top;
      const cell = Math.max(10, Math.round(w / 28)); ctx.strokeStyle = c.line; ctx.lineWidth = 1;
      for (let py = cell / 2; py < H; py += cell) for (let px = cell / 2; px < w; px += cell) { const x = px / w, y = py / H; const v = (useCurl ? curl : grad)(x, y, k / 30); const l = Math.hypot(v[0], v[1]) || 1; const s = cell * 0.4;
        ctx.beginPath(); ctx.moveTo(px - (v[0] / l) * s, top + py - (v[1] / l) * s); ctx.lineTo(px + (v[0] / l) * s, top + py + (v[1] / l) * s); ctx.stroke(); }
      ctx.fillStyle = useCurl ? c.a1 : c.a2; for (let i = 0; i < count; i++) ctx.fillRect(pts[2 * i] * w - 1.2, top + pts[2 * i + 1] * H - 1.2, 2.4, 2.4);
      text(ctx, (useCurl ? "curl: no sinks, particles circulate" : "gradient: particles pile into sinks") + " (re-seeded every " + LIFE / 30 + " s)", 8, 15, c.ink, 11); },
    extra(bar, refresh) { const b = btn(bar, "Show gradient", () => { useCurl = !useCurl; b.textContent = useCurl ? "Show gradient" : "Show curl"; at = -1; refresh(); }); slider(bar, "particles", 100, 1200, 50, count, (x) => { count = x; at = -1; refresh(); }); } };
  return run(el, d, animated);
};
