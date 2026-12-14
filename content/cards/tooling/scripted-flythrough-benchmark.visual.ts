import { define, backdrop, tag, pal, dot, glowLine, rrect, clamp, mix, rng } from "../../../packages/visuals/src/kit.ts";
// Scripted fly-through benchmark, run for real on a frame-cost model: the camera follows a fixed closed path for 20 s,
// advancing the flight clock by each frame's own time. Frame cost depends on what is in view at that point on the path
// (a dense town costs more) plus seeded jitter and two GC-like spikes. After 0.5 s of warm-up every frame is logged into a
// preallocated array; the report sorts it for avg, p99, max and frames over 16.7 ms, and lists where the late frames were.
const FLYT = 20, LOG = new Float32Array(4096);
const path = (t: number): [number, number] => { const a = (t / FLYT) * Math.PI * 2; return [320 + 200 * Math.cos(a), 190 + 95 * Math.sin(2 * a) * 0.9]; };
const town: [number, number] = [470, 150];
function fly() { const r = rng(9); let t = 0, n = 0; const pts: { x: number; y: number; ms: number; t: number }[] = []; const late: { x: number; y: number; t: number; ms: number }[] = [];
  while (t < FLYT) { const [x, y] = path(t); const dTown = Math.hypot(x - town[0], y - town[1]); let ms = 9 + 7.5 * Math.exp(-(dTown * dTown) / 9000) + r() * 2; if (Math.abs(t - 6.2) < 0.02 || Math.abs(t - 14.8) < 0.02) ms += 22; t += ms / 1000;
    if (t > 0.5) { LOG[n++] = ms; pts.push({ x, y, ms, t }); if (ms > 16.7) late.push({ x, y, t, ms }); } }
  const s = Array.from(LOG.subarray(0, n)).sort((a, b) => a - b); const avg = s.reduce((a, b) => a + b, 0) / n;
  return { pts, late, n, avg, p99: s[Math.min(n - 1, Math.floor(n * 0.99))], max: s[n - 1], over: late.length }; }
export default define<{ R: ReturnType<typeof fly> }>({ domain: "tooling", seed: 9, params: { flightSeconds: FLYT, warmup: 0.5, budgetMs: 16.7 }, illustrative: false, animated: true, seconds: 10, stillAt: 0.99,
  alt: "A top-down map with a looping flight path drawn over a small town. A camera marker flies the loop and leaves a trail coloured by frame time, cool blue in open country and orange over the town, with red markers where frames went over 16.7 milliseconds, including two sharp spikes. A report box at the side lists frame count, average, 99th percentile and maximum frame time and the count of late frames.",
  setup() { return { R: fly() }; },
  draw(g, S) { backdrop(g, "tooling", false); const { ctx } = g; const p = pal("tooling"); const R = S.R; const upto = g.t * FLYT;
    ctx.fillStyle = "#ffd36b22"; for (let i = 0; i < 14; i++) { const a = i * 2.4, rr = 12 + (i % 5) * 9; ctx.fillRect(town[0] + Math.cos(a) * rr - 6, town[1] + Math.sin(a) * rr - 6, 10, 10); } tag(g, "town", town[0], town[1] - 52, { size: 9, align: "center" });
    for (const q of R.pts) { if (q.t > upto) break; const k = clamp((q.ms - 9) / 9); ctx.fillStyle = "hsl(" + Math.round(200 - 170 * k) + ",80%,60%)"; ctx.fillRect(q.x - 1.5, q.y - 1.5, 3, 3); }
    for (const l of R.late) if (l.t <= upto) dot(ctx, l.x, l.y, l.ms > 25 ? 6 : 3.5, "#ff5a5a", 8);
    const [cx, cy] = path(Math.min(upto, FLYT - 0.01)); dot(ctx, cx, cy, 5, "#ffffff", 10);
    const fin = g.t > 0.97; const bx = 18, by = 250; ctx.fillStyle = "#00000080"; rrect(ctx, bx, by, 250, 92, 8); ctx.fill();
    if (fin) { tag(g, R.n + " frames in " + FLYT + " s (" + (R.n / FLYT).toFixed(1) + " fps)", bx + 10, by + 18, { size: 10, maxW: 230 }); tag(g, "avg " + R.avg.toFixed(2) + "  p99 " + R.p99.toFixed(2) + "  max " + R.max.toFixed(1) + " ms", bx + 10, by + 40, { size: 10, maxW: 230 }); tag(g, "frames over 16.7 ms: " + R.over, bx + 10, by + 62, { size: 10, maxW: 230, color: "#ff8a8a" }); }
    else tag(g, "flying: t = " + upto.toFixed(1) + " s, logging after 0.5 s", bx + 10, by + 18, { size: 10, maxW: 230 });
    tag(g, "same path every run, timed by each frame's own step", 18, 22, { maxW: 420 }); } });
