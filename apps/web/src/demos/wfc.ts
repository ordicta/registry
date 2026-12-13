import { run, C, rng, text, btn, type Demo } from "./kit.ts";
// Simple tiled WFC: 4 terrain tiles with adjacency (water-sand-grass-forest). Records every observe/propagate step for scrubbing.
export default (el: HTMLElement, animated: boolean) => {
  const W = 16, H = 10, T = 4; const ok = (a: number, b: number) => Math.abs(a - b) <= 1; const wt = [3, 2, 4, 3];
  let frames: Uint8Array[] = [];
  const solve = (seed: number) => { const R = rng(seed); for (let tries = 0; tries < 20; tries++) { const wave = new Uint8Array(W * H).fill(15); frames = [wave.slice()]; let fail = false;
      while (true) { let best = -1, be = 99; for (let i = 0; i < W * H; i++) { const n = popc(wave[i]); if (n > 1 && n + R() * .5 < be) { be = n + R() * .5; best = i; } } if (best < 0) break;
        const opts = [0, 1, 2, 3].filter((t) => wave[best] >> t & 1); let tot = opts.reduce((s, t) => s + wt[t], 0), r = R() * tot, pick = opts[0]; for (const t of opts) { r -= wt[t]; if (r <= 0) { pick = t; break; } } wave[best] = 1 << pick;
        const st = [best]; while (st.length) { const i = st.pop()!; const x = i % W, y = (i / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny * W + nx; let m = 0; for (let t = 0; t < T; t++) if (wave[j] >> t & 1) for (let u = 0; u < T; u++) if (wave[i] >> u & 1 && ok(t, u)) { m |= 1 << t; break; } if (m !== wave[j]) { wave[j] = m; if (!m) fail = true; st.push(j); } } }
        frames.push(wave.slice()); if (fail) break; } if (!fail) return; } };
  const popc = (v: number) => (v & 1) + (v >> 1 & 1) + (v >> 2 & 1) + (v >> 3 & 1);
  solve(3);
  const d: Demo = { frames: 1, fps: 14, aspect: 0.66, loop: false, caption: "Wave function collapse filling a map", render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const f = frames[Math.min(k, frames.length - 1)]; const s = Math.min(w / W, (h - 24) / H), x0 = (w - s * W) / 2; const col = ["#2f6fb3", "#d9c27a", "#5aa05a", "#2e6b3e"];
      for (let i = 0; i < W * H; i++) { const x = x0 + (i % W) * s, y = ((i / W) | 0) * s, v = f[i], n = popc(v); if (n === 1) { ctx.fillStyle = col[Math.log2(v)]; ctx.fillRect(x + 1, y + 1, s - 2, s - 2); } else { ctx.fillStyle = c.line; ctx.fillRect(x + 1, y + 1, s - 2, s - 2); text(ctx, String(n), x + s / 2, y + s / 2 + 4, c.mut, 11, "center"); } }
      text(ctx, "step " + Math.min(k, frames.length - 1) + " / " + (frames.length - 1) + "   numbers = tiles still possible", 10, h - 6, c.ink, 13); },
    extra(bar, refresh) { btn(bar, "New seed", () => { solve((Math.random() * 1e9) | 0); d.frames = frames.length; refresh(); }); } };
  d.frames = frames.length;
  return run(el, d, animated);
};