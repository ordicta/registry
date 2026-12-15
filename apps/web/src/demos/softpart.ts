import { run, C, text, slider, type Demo } from "./kit.ts";
// Soft particles, following Godot's proximity fade (scene/resources/material.cpp, MIT): each sprite pixel's alpha is
// multiplied by 1 - smoothstep(zScene + d, zScene, zFrag), so it fades to nothing where it meets the surface behind it.
// Side view: smoke puffs drift over uneven ground; the left half draws them hard (depth test only) and the right half
// with the fade. The slider sets the fade distance d in the same units as the ground.
export const fade = (gap: number, dist: number) => { const t = Math.min(1, Math.max(0, (gap - dist) / (0 - dist))); return Math.min(1, Math.max(0, 1 - t * t * (3 - 2 * t))); };
export default (el: HTMLElement, animated: boolean) => {
  let dist = 0.6; const N = 240;
  const ground = (x: number) => 2.2 + 0.5 * Math.sin(x * 1.3) + 0.25 * Math.sin(x * 3.1 + 1);
  const d: Demo = { frames: N, fps: 30, aspect: 0.55, caption: "Soft particles: smoke sprites drift across uneven ground; on the left they are cut by the depth test with hard edges, on the right their alpha fades to zero as they approach the ground behind them",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const top = 24, sc = (h - top) / 5, W = w / sc;
      const Y = (v: number) => h - v * sc; const cell = Math.max(3, Math.round(w / 110));
      ctx.fillStyle = c.line; ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 4) ctx.lineTo(x, Y(ground(x / sc))); ctx.lineTo(w, h); ctx.fill();
      for (let i = 0; i < 14; i++) { const ph = (i * 0.37) % 1; const x0 = ((ph * W + (k / N) * W * 0.5 + i * 0.9) % (W + 2)) - 1; const y0 = 1.6 + ((i * 0.53) % 1) * 1.6 + 0.3 * Math.sin(k / 25 + i); const r = 0.55 + ((i * 0.29) % 1) * 0.4;
        for (let py = -r; py <= r; py += cell / sc) for (let px = -r; px <= r; px += cell / sc) { const q = Math.hypot(px, py) / r; if (q > 1) continue; const wx = x0 + px, wy = y0 + py; const g = ground(wx); if (wy < g) continue;
          const soft = wx * sc > w / 2; const a = (1 - q * q) * 0.45 * (soft ? fade(wy - g, dist) : 1); if (a <= 0.01) continue; ctx.fillStyle = c.ink; ctx.globalAlpha = a; ctx.fillRect(wx * sc - cell / 2, Y(wy) - cell / 2, cell, cell); } }
      ctx.globalAlpha = 1; ctx.strokeStyle = c.a2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(w / 2, top); ctx.lineTo(w / 2, h); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, "hard: depth test only", 8, 15, c.ink, 11); text(ctx, "soft: fade over d = " + dist.toFixed(2), w - 8, 15, c.a2, 11, "right"); },
    extra(bar, refresh) { slider(bar, "fade distance", 0.1, 1.5, 0.05, dist, (x) => { dist = x; refresh(); }); } };
  return run(el, d, animated);
};
