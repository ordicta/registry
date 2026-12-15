import { define, backdrop, vignette, tag, pal, css, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// Fixed 1/180 s flight steps: frame time x rate feeds an accumulator; whole steps run; the autopilot refreshes every 1/60 s of sim time.
const H = 1 / 180;
type F = { frames: { dt: number; steps: number; dropped: number; rate: number }[]; sim: number; apTick: number[] };
function sim(): F {
  const seq: [number, number][] = [];
  for (let i = 0; i < 60; i++) seq.push([1 / 60, 1]);
  for (let i = 0; i < 30; i++) seq.push([1 / 60, 4]);
  seq.push([0.5, 1]);
  for (let i = 0; i < 40; i++) seq.push([1 / 60, 1]);
  let acc = 0, sim = 0; const frames: F["frames"] = []; const apTick: number[] = [];
  let apDue = 0;
  for (const [dt, rate] of seq) {
    const want = acc + dt * rate; const cap = H * 45 * rate; acc = Math.min(want, cap); const dropped = Math.max(0, want - cap);
    let steps = 0; const maxS = 45 * rate;
    while (acc >= H - 1e-12 && steps < maxS) { acc -= H; steps++; sim += H; apDue -= H; if (apDue <= 0) { apTick.push(sim); apDue += 1 / 60; } }
    frames.push({ dt, steps, dropped, rate });
  }
  return { frames, sim, apTick };
}
const S = sim();
export default define<F>({ domain: "physics", seed: 3, params: { stepHz: 180, cap: 45 }, illustrative: false, animated: true, seconds: 12,
  alt: "A timeline of rendered frames along the bottom, each split into small equal flight-physics steps of 1/180 second. At normal speed each frame holds about three steps; when time runs four times faster, frames hold about twelve steps of the same length. A stalled half-second frame would need ninety steps but is clamped to forty-five, shown in red as dropped time. Marks above show the autopilot refreshing once every three steps.",
  setup: () => S,
  draw(g, s) { backdrop(g, "physics", false); const { ctx } = g; const p = pal("physics");
    const n = s.frames.length; const upto = Math.floor(g.t * (n + 8));
    const x0 = 24, x1 = 616, fw = (x1 - x0) / n;
    let stepIdx = 0;
    for (let i = 0; i < n; i++) {
      const f = s.frames[i]; const x = x0 + i * fw;
      const active = i < upto;
      ctx.fillStyle = f.rate > 1 ? css(p.B, active ? 0.18 : 0.06) : "rgba(255,255,255,0.04)"; ctx.fillRect(x, 70, fw - 1, 210);
      const show = Math.min(f.steps, 14);
      for (let k = 0; k < show; k++) {
        const y = 272 - (k + 1) * 14;
        ctx.fillStyle = active ? css(p.A, 0.85) : css(p.A, 0.2); ctx.fillRect(x + 0.5, y + 1, Math.max(1, fw - 2), 12);
        if (fw > 3.5) { ctx.strokeStyle = "rgba(0,0,0,0.55)"; ctx.lineWidth = 0.6; ctx.strokeRect(x + 0.5, y + 1, fw - 2, 12); }
        if ((stepIdx + k) % 3 === 0 && active) { ctx.fillStyle = "#ffe08a"; ctx.fillRect(x + 0.5, 60, Math.max(1, fw - 2), 6); }
      }
      
      if (f.dropped > 0 && active) { ctx.fillStyle = "rgba(255,90,90,0.55)"; ctx.fillRect(x, 40, fw * 6, 14); tag(g, Math.round(f.dropped / H) + " steps dropped", x + fw * 6 + 4, 51, { size: 9, color: "#ff9a9a" }); }
      stepIdx += f.steps;
    }
    tag(g, "autopilot refresh, every 1/60 s of simulated time", 24, 56, { size: 9, color: "#ffe08a" });
    tag(g, "1x", x0 + 4, 296, { size: 9, color: MUTED });
    tag(g, "4x: same step, more of them", x0 + 60 * fw + 4, 296, { size: 9, color: p.b });
    tag(g, "stall: clamped to 45", x0 + 90 * fw - 4, 312, { size: 9, color: "#ff9a9a" });
    vignette(g, 0.25); tag(g, "Fixed-step flight physics: whole 1/180 s steps, capped per frame", 16, 24, { maxW: 610, color: INK }); void rrect; } });
