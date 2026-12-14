import { run, C, rng, text, btn, slider, type Demo } from "./kit.ts";
// Boids: separation, alignment and cohesion from neighbours in a radius, with a speed limit; recorded frame by frame so scrubbing is exact.
export default (el: HTMLElement, animated: boolean) => {
  const N = 90, FR = 480, W = 160, H = 110; let seed = 5, sepW = 1.6, frames: Float32Array[] = [];
  const sim = () => { const R = rng(seed); const p = new Float32Array(N * 4); for (let i = 0; i < N; i++) { p[i * 4] = R() * W; p[i * 4 + 1] = R() * H; const a = R() * 6.283; p[i * 4 + 2] = Math.cos(a); p[i * 4 + 3] = Math.sin(a); } frames = [p.slice()];
    for (let f = 1; f < FR; f++) { const q = frames[f - 1], o = q.slice(); for (let i = 0; i < N; i++) { const x = q[i * 4], y = q[i * 4 + 1]; let sx = 0, sy = 0, ax = 0, ay = 0, cx = 0, cy = 0, n = 0;
      for (let j = 0; j < N; j++) { if (j === i) continue; let dx = q[j * 4] - x, dy = q[j * 4 + 1] - y; if (dx > W / 2) dx -= W; if (dx < -W / 2) dx += W; if (dy > H / 2) dy -= H; if (dy < -H / 2) dy += H; const d2 = dx * dx + dy * dy; if (d2 > 225 || d2 < 1e-6) continue; n++; ax += q[j * 4 + 2]; ay += q[j * 4 + 3]; cx += dx; cy += dy; if (d2 < 36) { sx -= dx / d2; sy -= dy / d2; } }
      let vx = q[i * 4 + 2], vy = q[i * 4 + 3]; if (n) { vx += (ax / n - vx) * 0.05 + (cx / n) * 0.004 + sx * sepW * 0.5; vy += (ay / n - vy) * 0.05 + (cy / n) * 0.004 + sy * sepW * 0.5; } const sp = Math.hypot(vx, vy) || 1, lim = Math.min(1.4, Math.max(0.6, sp)); vx = (vx / sp) * lim; vy = (vy / sp) * lim;
      o[i * 4 + 2] = vx; o[i * 4 + 3] = vy; o[i * 4] = (x + vx * 0.6 + W) % W; o[i * 4 + 1] = (y + vy * 0.6 + H) % H; } frames.push(o); } };
  sim();
  const d: Demo = { frames: FR, fps: 30, aspect: 0.7, caption: "Boids forming flocks from three local rules", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = Math.min(w / W, (h - 40) / H), ox = (w - W * s) / 2; const q = frames[Math.min(k, FR - 1)];
    for (let i = 0; i < N; i++) { const x = ox + q[i * 4] * s, y = q[i * 4 + 1] * s, a = Math.atan2(q[i * 4 + 3], q[i * 4 + 2]); ctx.fillStyle = i === 0 ? c.a2 : c.a1; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); ctx.lineTo(x + Math.cos(a + 2.5) * 4, y + Math.sin(a + 2.5) * 4); ctx.lineTo(x + Math.cos(a - 2.5) * 4, y + Math.sin(a - 2.5) * 4); ctx.fill(); }
    ctx.strokeStyle = c.a2; ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.arc(ox + q[0] * s, q[1] * s, 15 * s, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
    let ax = 0, ay = 0; for (let i = 0; i < N; i++) { const l = Math.hypot(q[i * 4 + 2], q[i * 4 + 3]) || 1; ax += q[i * 4 + 2] / l; ay += q[i * 4 + 3] / l; }
    text(ctx, N + " boids, heading agreement " + Math.round((Math.hypot(ax, ay) / N) * 100) + "%", 10, h - 24, c.ink, 12); text(ctx, "orange ring = one boid's neighbourhood", 10, h - 8, c.mut, 11); },
    extra(bar, refresh) { btn(bar, "New seed", () => { seed = (Math.random() * 1e9) | 0; sim(); refresh(); }); slider(bar, "separation", 0, 4, 0.2, sepW, (v) => { sepW = v; sim(); refresh(); }); } };
  return run(el, d, animated);
};
