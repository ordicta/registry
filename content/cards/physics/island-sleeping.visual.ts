import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Island sleeping run for real: discs settle in three pens under gravity with position-based contacts at 60 Hz. Each
// body's sleep timer grows while its speed is under 0.05 m/s and resets otherwise; touching awake bodies are grouped
// into islands with union-find; an island sleeps when every body's timer has reached 0.5 s (Box2D's
// B2_TIME_TO_SLEEP). After the piles sleep, one disc is dropped on the middle pen: contact with a sleeping body wakes
// that whole island and no other. The frame is taken just after the impact.
interface B { x: number; y: number; vx: number; vy: number; r: number; sleep: number; asleep: boolean; island: number }
interface S { bodies: B[]; t: number; awakeIslands: number; asleepIslands: number }
const POSTS: [number, number, number][] = [[-1.75, -1.45, 1.3], [1.75, 2.05, 1.3]], HW = 5.5, DT = 1 / 60;
const find = (p: number[], n: number) => { while (p[n] !== n) { const g = p[p[n]]; p[n] = g; n = g; } return n; };
export default define<S>({ domain: "physics", seed: 7, params: { threshold: 0.05, timeToSleep: 0.5, hz: 60 }, illustrative: true, animated: false,
  alt: "Three pens of coloured discs resting on a floor, separated by two short posts. The left and right piles are grey with thin outlines: their islands are asleep and not simulated. The middle pile is brightly coloured because a single disc has just dropped onto it and woken that island; small white arcs inside its discs show sleep timers starting to fill again. Labels give the number of awake and sleeping islands and how many bodies are simulated.",
  setup: (rand) => { const bodies: B[] = []; const drop = (cx: number, n: number, y0: number) => { for (let i = 0; i < n; i++) bodies.push({ x: cx + (rand() - 0.5) * 1.1, y: y0 + i * 0.75, vx: 0, vy: 0, r: 0.3 + rand() * 0.14, sleep: 0, asleep: false, island: -1 }); };
    drop(-3.6, 6, 1); drop(0.15, 5, 1.2); drop(3.8, 5, 0.9); let t = 0; const touching = (a: B, b: B) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < (a.r + b.r + 0.02) ** 2; let aw = 0, sl = 0;
    for (let st = 0; st < 60 * 7.15; st++) { if (st === 60 * 6) drop(0.3, 1, 4.8); const n = bodies.length, px = bodies.map((b) => b.x), py = bodies.map((b) => b.y);
      for (const b of bodies) if (!b.asleep) { b.vy -= 9.8 * DT; b.x += b.vx * DT; b.y += b.vy * DT; }
      for (const a of bodies) for (const b of bodies) if (!a.asleep && b.asleep && touching(a, b)) { const id = b.island; for (const q of bodies) if (q.asleep && q.island === id) { q.asleep = false; q.sleep = 0; } }
      for (let it = 0; it < 8; it++) { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = bodies[i], b = bodies[j]; if (a.asleep || b.asleep) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), pen = a.r + b.r - d; if (pen > 0 && d > 1e-9) { const wa = 1 / (a.r * a.r), wb = 1 / (b.r * b.r), k = pen / (wa + wb) / d; a.x -= dx * k * wa; a.y -= dy * k * wa; b.x += dx * k * wb; b.y += dy * k * wb; } }
        for (const b of bodies) { if (b.asleep) continue; for (const [x0, x1, top] of POSTS) { const cx = Math.max(x0, Math.min(x1, b.x)), cy = Math.min(top, b.y), dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy); if (d < b.r) { if (d > 1e-9) { b.x = cx + (dx / d) * b.r; b.y = cy + (dy / d) * b.r; } else b.y = top + b.r; } } b.y = Math.max(b.y, b.r); b.x = Math.max(-HW + b.r, Math.min(HW - b.r, b.x)); } }
      for (let i = 0; i < n; i++) { const b = bodies[i]; if (b.asleep) continue; b.vx = (b.x - px[i]) / DT; b.vy = (b.y - py[i]) / DT; if (b.y <= b.r + 1e-4) b.vx *= 0.92; b.vx *= 0.985; b.vy *= 0.985; if (Math.hypot(b.vx, b.vy) > 0.05) b.sleep = 0; else b.sleep += DT; }
      const par = bodies.map((_, i) => i); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = bodies[i], b = bodies[j]; if (a.asleep !== b.asleep || !touching(a, b)) continue; const ra = find(par, i), rb = find(par, j); if (ra !== rb) par[Math.max(ra, rb)] = Math.min(ra, rb); }
      const awake = new Map<number, boolean>(); for (let i = 0; i < n; i++) { const b = bodies[i]; if (b.asleep) continue; const r = find(par, i); b.island = r; if (b.sleep < 0.5) awake.set(r, true); else if (!awake.has(r)) awake.set(r, false); }
      for (const b of bodies) if (!b.asleep && awake.get(b.island) === false) { b.asleep = true; b.vx = b.vy = 0; } t += DT;
      const A = new Set<number>(), Z = new Set<number>(); for (const b of bodies) (b.asleep ? Z : A).add(b.island); aw = A.size; sl = Z.size; }
    return { bodies, t, awakeIslands: aw, asleepIslands: sl }; },
  draw(g, s) { backdrop(g, "physics"); const { ctx } = g; const p = pal("physics"); const sc = 52, ox = 320, oy = 318; const X = (x: number, y: number): [number, number] => [ox + x * sc, oy - y * sc];
    ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(ox - HW * sc, oy, HW * 2 * sc, 3); for (const [x0, x1, top] of POSTS) ctx.fillRect(ox + x0 * sc, oy - top * sc, (x1 - x0) * sc, top * sc);
    const hues = [p.a, p.b, p.glow]; const ids = [...new Set(s.bodies.filter((b) => !b.asleep).map((b) => b.island))]; let sim = 0;
    for (const b of s.bodies) { const [x, y] = X(b.x, b.y); ctx.beginPath(); ctx.arc(x, y, b.r * sc, 0, Math.PI * 2);
      if (b.asleep) { ctx.fillStyle = "rgba(150,160,172,0.28)"; ctx.fill(); ctx.strokeStyle = "rgba(200,210,220,0.45)"; ctx.lineWidth = 1; ctx.stroke(); }
      else { sim++; ctx.save(); ctx.shadowColor = hues[ids.indexOf(b.island) % 3]; ctx.shadowBlur = 14; ctx.fillStyle = hues[ids.indexOf(b.island) % 3]; ctx.fill(); ctx.restore(); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, b.r * sc * 0.55, -Math.PI / 2, -Math.PI / 2 + Math.min(1, b.sleep / 0.5) * Math.PI * 2); ctx.stroke(); } }
    vignette(g, 0.3); tag(g, "island sleeping: a touching group sleeps only when all of it is still", 16, 22, { maxW: 470 }); tag(g, "t = " + s.t.toFixed(2) + " s", 624, 22, { align: "right", size: 10, maxW: 120 });
    tag(g, "islands: " + s.awakeIslands + " awake, " + s.asleepIslands + " asleep   bodies simulated: " + sim + " of " + s.bodies.length + "   grey: asleep", 320, 344, { align: "center", size: 10, maxW: 600 }); } });
