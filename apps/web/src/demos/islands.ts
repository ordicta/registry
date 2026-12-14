import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// Island sleeping, following Box2D v3 (MIT): bodies joined by touching contacts form islands (static ground is never
// part of one). Each step a body's sleep timer grows while its speed stays under sleepThreshold (0.05 m/s by default)
// and resets otherwise; an island sleeps only when every body in it has been slow for B2_TIME_TO_SLEEP (0.5 s), and
// then none of its bodies are simulated. A new contact between an awake body and a sleeping one wakes the sleeping
// island at once (b2LinkContact). Box2D keeps islands persistent and splits them lazily; to stay short this demo
// rebuilds islands each step with union-find (path halving), which gives the same grouping. Discs, position-based
// contacts, 60 Hz.
export interface Body { x: number; y: number; vx: number; vy: number; r: number; sleep: number; asleep: boolean; island: number }
export const SLEEP_THRESHOLD = 0.05, TIME_TO_SLEEP = 0.5, DT = 1 / 60, HALF_W = 5.5;
/** static posts on the ground (x0, x1, top): static bodies, shared by islands but never part of one */
export const POSTS: [number, number, number][] = [[-1.75, -1.45, 1.3], [1.75, 2.05, 1.3]];
const find = (p: number[], n: number) => { while (p[n] !== n) { const g = p[p[n]]; p[n] = g; n = g; } return n; };
export function world(seed: number) {
  const r = rng(seed); const bodies: Body[] = []; let t = 0, steps = 0, ev = 0;
  const drop = (cx: number, n: number, y0: number) => { for (let i = 0; i < n; i++) bodies.push({ x: cx + (r() - 0.5) * 1.1, y: y0 + i * 0.75, vx: 0, vy: 0, r: 0.3 + r() * 0.14, sleep: 0, asleep: false, island: -1 }); };
  const events: [number, () => void][] = [[0, () => { drop(-3.6, 6, 1); drop(0.15, 5, 1.2); drop(3.8, 5, 0.9); }], [6.5, () => drop(-3.2, 1, 5.5)], [10.5, () => drop(3.4, 2, 5.5)], [14.5, () => drop(-1.6, 1, 5.5)]];
  const touching = (a: Body, b: Body, m = 0.02) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < (a.r + b.r + m) ** 2;
  let islandCount = 0, sleepingIslands = 0;
  function step() {
    while (ev < events.length && events[ev][0] <= t + 1e-9) events[ev++][1]();
    const n = bodies.length; const px = bodies.map((b) => b.x), py = bodies.map((b) => b.y);
    for (const b of bodies) if (!b.asleep) { b.vy -= 9.8 * DT; b.x += b.vx * DT; b.y += b.vy * DT; }
    // a new contact between an awake and a sleeping body wakes the sleeping island straight away
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = bodies[i], b = bodies[j]; if (!a.asleep && b.asleep && touching(a, b)) { const id = b.island; for (const q of bodies) if (q.asleep && q.island === id) { q.asleep = false; q.sleep = 0; } } }
    for (let it = 0; it < 8; it++) {
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = bodies[i], b = bodies[j]; if (a.asleep || b.asleep) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), pen = a.r + b.r - d; if (pen > 0 && d > 1e-9) { const wa = 1 / (a.r * a.r), wb = 1 / (b.r * b.r), k = pen / (wa + wb) / d; a.x -= dx * k * wa; a.y -= dy * k * wa; b.x += dx * k * wb; b.y += dy * k * wb; } }
      for (const b of bodies) { if (b.asleep) continue; for (const [x0, x1, top] of POSTS) { const cx = Math.max(x0, Math.min(x1, b.x)), cy = Math.min(top, b.y), dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy); if (d < b.r) { if (d > 1e-9) { b.x = cx + (dx / d) * b.r; b.y = cy + (dy / d) * b.r; } else b.y = top + b.r; } } if (b.y < b.r) b.y = b.r; if (b.x < -HALF_W + b.r) b.x = -HALF_W + b.r; if (b.x > HALF_W - b.r) b.x = HALF_W - b.r; } }
    for (let i = 0; i < n; i++) { const b = bodies[i]; if (b.asleep) continue; b.vx = (b.x - px[i]) / DT; b.vy = (b.y - py[i]) / DT; if (b.y <= b.r + 1e-4) b.vx *= 0.92; b.vx *= 0.985; b.vy *= 0.985;
      const speed = Math.hypot(b.vx, b.vy); if (speed > SLEEP_THRESHOLD) b.sleep = 0; else b.sleep += DT; }
    // islands: union-find over touching awake bodies
    const par = bodies.map((_, i) => i); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = bodies[i], b = bodies[j]; if (a.asleep !== b.asleep || !touching(a, b)) continue; const ra = find(par, i), rb = find(par, j); if (ra !== rb) par[Math.max(ra, rb)] = Math.min(ra, rb); }
    const awake = new Map<number, boolean>(); for (let i = 0; i < n; i++) { const b = bodies[i]; if (b.asleep) continue; const root = find(par, i); b.island = root; if (b.sleep < TIME_TO_SLEEP) awake.set(root, true); else if (!awake.has(root)) awake.set(root, false); }
    for (const b of bodies) if (!b.asleep && awake.get(b.island) === false) { b.asleep = true; b.vx = b.vy = 0; }
    const roots = new Set<number>(), sl = new Set<number>(); for (const b of bodies) { roots.add(b.island); if (b.asleep) sl.add(b.island); } islandCount = roots.size; sleepingIslands = sl.size;
    t += DT; steps++; }
  return { bodies, step, get t() { return t; }, get steps() { return steps; }, get islands() { return islandCount; }, get sleeping() { return sleepingIslands; } };
}
export default (el: HTMLElement, animated: boolean) => {
  const F = 540, SPF = 2; let seed = 7, w0 = world(seed);
  const hue = (id: number) => (id * 97) % 360;
  const d: Demo = { frames: F, fps: 30, aspect: 0.72, caption: "Piles of discs settle and fall asleep island by island: a touching group turns grey only when every disc in it has been slow for half a second, and a falling disc wakes just the pile it lands on", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const target = k * SPF; if (target < w0.steps) w0 = world(seed); while (w0.steps < target) w0.step();
      const s = Math.min((w - 20) / (2 * HALF_W), (h - 70) / 7.2), ox = w / 2, oy = h - 22; const X = (x: number, y: number): [number, number] => [ox + x * s, oy - y * s];
      ctx.fillStyle = c.line; ctx.fillRect(ox - HALF_W * s, oy, 2 * HALF_W * s, 3); for (const [x0, x1, top] of POSTS) ctx.fillRect(ox + x0 * s, oy - top * s, (x1 - x0) * s, top * s); ctx.fillRect(ox - HALF_W * s - 3, oy - 7 * s, 3, 7 * s + 3); ctx.fillRect(ox + HALF_W * s, oy - 7 * s, 3, 7 * s + 3);
      let simulated = 0; for (const b of w0.bodies) { const [x, y] = X(b.x, b.y); if (!b.asleep) simulated++;
        ctx.fillStyle = b.asleep ? "rgba(140,150,160,0.35)" : "hsla(" + hue(b.island) + ",65%,58%,0.85)"; ctx.beginPath(); ctx.arc(x, y, b.r * s, 0, 6.283); ctx.fill();
        if (!b.asleep) { const f = Math.min(1, b.sleep / TIME_TO_SLEEP); ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, b.r * s * 0.55, -1.5708, -1.5708 + f * 6.283); ctx.stroke(); }
        else { ctx.strokeStyle = c.mut; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, b.r * s, 0, 6.283); ctx.stroke(); } }
      text(ctx, "t = " + w0.t.toFixed(1) + " s   islands: " + (w0.islands - w0.sleeping) + " awake, " + w0.sleeping + " asleep", 10, 16, c.ink, 11);
      text(ctx, "bodies simulated this step: " + simulated + " of " + w0.bodies.length + "   ring: sleep timer (full at 0.5 s)", 10, 30, c.mut, 10); },
    extra(bar, refresh) { btn(bar, "New piles", () => { seed += 1; w0 = world(seed); refresh(); }); } };
  return run(el, d, animated);
};
