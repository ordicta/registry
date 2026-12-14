import { define, backdrop, vignette, tag, pal, css, rng, dot, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// three.quarks-style emitter: a fractional emission counter spawns whole particles, a cone shape sets start direction,
// particles live in a pooled array with a live count, gravity and colour/size over life act as behaviours, and dead
// particles are removed by swapping with the last live one. Animated over a loop.
type Pt = { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number };
const RATE = 70, DT = 1 / 60, STEPS = 420;
function simulate(R: () => number) {
  const pool: Pt[] = []; let live = 0, wait = 0; const frames: { pts: number[]; spawned: number }[] = [];
  for (let f = 0; f < STEPS; f++) {
    wait += DT * RATE; const n = Math.ceil(wait); wait -= n; let spawned = 0;
    for (let k = 0; k < n; k++) { live++; spawned++; while (pool.length < live) pool.push({ x: 0, y: 0, vx: 0, vy: 0, age: 0, life: 1, size: 1 });
      const p = pool[live - 1]; const ang = -Math.PI / 2 + (R() - 0.5) * 0.7; const sp = 120 + R() * 70; p.x = 0; p.y = 0; p.vx = Math.cos(ang) * sp; p.vy = Math.sin(ang) * sp; p.age = 0; p.life = 1.4 + R() * 0.8; p.size = 3 + R() * 3; }
    for (let i = 0; i < live; i++) { const p = pool[i]; p.vy += 90 * DT; p.x += p.vx * DT; p.y += p.vy * DT; p.age += DT; }
    for (let i = 0; i < live; i++) { if (pool[i].age >= pool[i].life) { const t = pool[i]; pool[i] = pool[live - 1]; pool[live - 1] = t; live--; i--; } }
    const pts: number[] = []; for (let i = 0; i < live; i++) { const p = pool[i]; pts.push(p.x, p.y, p.age / p.life, p.size); }
    frames.push({ pts, spawned });
  }
  return frames;
}
export default define<ReturnType<typeof simulate>>({ domain: "rendering", seed: 11, params: { rate: RATE, gravity: 90, dt: DT }, illustrative: false, animated: true, seconds: 7,
  alt: "A fountain of particles rising from a cone emitter at the bottom centre and falling back under gravity. Young particles near the emitter are bright yellow and large, older ones turn orange then dim red and shrink as they age. A side panel shows the pooled particle array as a row of slots: live particles fill the left part, free slots stay dark, and the live count is printed.",
  setup: (R) => simulate(R),
  draw(g, frames) { backdrop(g, "rendering", false); const { ctx } = g; const p = pal("rendering"); const fr = frames[Math.floor(g.t * frames.length) % frames.length];
    const ox = 250, oy = 318; ctx.strokeStyle = css(p.B, 0.8); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox - 22, oy - 30); ctx.moveTo(ox, oy); ctx.lineTo(ox + 22, oy - 30); ctx.stroke();
    for (let i = 0; i < fr.pts.length; i += 4) { const u = fr.pts[i + 2]; const col = u < 0.5 ? [1, 0.9 - u * 0.6, 0.3] : [1 - (u - 0.5) * 0.6, 0.6 - (u - 0.5) * 0.9, 0.25]; ctx.fillStyle = "rgba(" + Math.round(col[0] * 255) + "," + Math.round(col[1] * 255) + "," + Math.round(col[2] * 255) + "," + (1 - u * 0.6).toFixed(2) + ")"; ctx.beginPath(); ctx.arc(ox + fr.pts[i], oy + fr.pts[i + 1], fr.pts[i + 3] * (1 - u * 0.5), 0, Math.PI * 2); ctx.fill(); }
    const live = fr.pts.length / 4; const px = 470, py = 80; tag(g, "particle pool", px, py - 14, { size: 10 });
    const cols = 12, cell = 12; for (let i = 0; i < 180; i++) { const cx = px + (i % cols) * cell, cy = py + Math.floor(i / cols) * cell; ctx.fillStyle = i < live ? css(p.GL, 0.35 + 0.6 * (1 - fr.pts[i * 4 + 2])) : "rgba(255,255,255,0.06)"; ctx.fillRect(cx, cy, cell - 2, cell - 2); }
    tag(g, "live count " + live, px, py + 15 * cell + 14, { size: 10 }); tag(g, "dead ones swapped", px, py + 15 * cell + 30, { size: 9, color: MUTED }); tag(g, "with the last live slot", px, py + 15 * cell + 42, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Emitter: rate " + RATE + "/s, cone shape, gravity, colour and size over life", 16, 24, { maxW: 440, color: INK }); } });
