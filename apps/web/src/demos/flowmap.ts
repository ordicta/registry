import { run, C, text, slider, type Demo } from "./kit.ts";
// Flow map water following three.js Water2 (examples/jsm/objects/Water2.js, MIT): two copies of a tiling ripple
// pattern are pushed along a flow field by offsets half a cycle apart, and blended with weight |half - offset0| / half
// so each copy jumps back while it is invisible. The flow field bends with the river and swings around a rock.
// Set "layers" to 1 to see the single-layer version reset with a visible pop every cycle.
export const phase = (t: number, cycle: number) => { const half = cycle / 2; const o0 = t % cycle; const o1 = (o0 + half) % cycle; return { o0, o1, w: Math.abs(half - o0) / half }; };
const ripple = (u: number, v: number) => 0.5 + 0.22 * Math.sin(6.283 * (3 * u + Math.sin(6.283 * v) * 0.15)) * Math.sin(6.283 * 2 * v) + 0.18 * Math.sin(6.283 * (5 * u + 3 * v));
export default (el: HTMLElement, animated: boolean) => {
  let cycle = 0.6, layers = 2; const N = 300, speed = 0.12;
  const flow = (x: number, y: number): [number, number] => { const cy = 0.5 + 0.18 * Math.sin(x * 3.2); let fx = 1, fy = 0.18 * 3.2 * Math.cos(x * 3.2) + (cy - y) * 0.8;
    const dx = x - 0.55, dy = y - 0.5, r2 = dx * dx + dy * dy; if (r2 < 0.04) { const k = (0.04 - r2) / 0.04; fx += -k * 0.9; fy += k * Math.sign(dy || 1) * 1.4; } const l = Math.hypot(fx, fy) || 1; return [fx / l, fy / l]; };
  const d: Demo = { frames: N, fps: 30, aspect: 0.6, caption: "Flow map water: a ripple pattern drifts along a river that bends and splits around a rock; two layers half a cycle apart cross-fade so neither visibly resets, shown with the phase bar of both offsets and the blend weight",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const top = 22, bot = 26, H = h - top - bot;
      const t = (k / N) * N / 30 * speed; const p = phase(t, cycle); const cell = Math.max(4, Math.round(w / 70));
      for (let py = 0; py < H; py += cell) for (let px = 0; px < w; px += cell) { const x = px / w, y = py / H; const cy = 0.5 + 0.18 * Math.sin(x * 3.2); const bank = Math.abs(y - cy);
        if (bank > 0.3) { ctx.fillStyle = c.line; ctx.fillRect(px, top + py, cell, cell); continue; }
        const rock = Math.hypot(x - 0.55, y - 0.5) < 0.05; if (rock) { ctx.fillStyle = c.mut; ctx.fillRect(px, top + py, cell, cell); continue; }
        const [fx, fy] = flow(x, y); const u = x * 3, v = y * 2; const A = ripple(u - fx * p.o0 * 4, v - fy * p.o0 * 4); const B = ripple(u - fx * p.o1 * 4, v - fy * p.o1 * 4);
        const val = layers === 2 ? A * (1 - p.w) + B * p.w : A; ctx.fillStyle = c.a1; ctx.globalAlpha = 0.15 + 0.75 * Math.max(0, Math.min(1, val)); ctx.fillRect(px, top + py, cell, cell); }
      ctx.globalAlpha = 1; const by = h - 16, bw = w - 16;
      ctx.fillStyle = c.line; ctx.fillRect(8, by, bw, 6); ctx.fillStyle = c.a1; ctx.fillRect(8 + (p.o0 / cycle) * bw - 2, by - 3, 4, 12); if (layers === 2) { ctx.fillStyle = c.a3; ctx.fillRect(8 + (p.o1 / cycle) * bw - 2, by - 3, 4, 12); }
      text(ctx, layers === 2 ? "weight A " + (1 - p.w).toFixed(2) + ", B " + p.w.toFixed(2) + " (each restarts at weight 0)" : "one layer: the pattern jumps back every cycle", 8, 15, c.ink, 11);
      text(ctx, "offsets A, B over one cycle", w - 8, by - 5, c.mut, 10, "right"); },
    extra(bar, refresh) { slider(bar, "cycle", 0.2, 1.5, 0.05, cycle, (x) => { cycle = x; refresh(); }); slider(bar, "layers", 1, 2, 1, layers, (x) => { layers = x; refresh(); }); } };
  return run(el, d, animated);
};
