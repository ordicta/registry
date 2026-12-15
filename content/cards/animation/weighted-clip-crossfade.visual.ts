import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Weighted crossfade as three.js mixes it (AnimationAction.js and PropertyMixer.js, MIT): linear fade weights and a running
// weighted average per joint. A two-bone leg is drawn at nine moments across a 0.8 s walk-to-run fade (with time warp), faint at
// the start and bright at the end, above the two weight curves.
type S = Record<string, never>; type P = [number, number];
const walk = (t: number): P => [0.45 * Math.sin(t * Math.PI * 2), 0.35 + 0.35 * Math.max(0, Math.sin(t * Math.PI * 2 + 1.2))];
const run = (t: number): P => [0.8 * Math.sin(t * Math.PI * 2), 0.5 + 0.9 * Math.max(0, Math.sin(t * Math.PI * 2 + 1.4))];
const mix = (a: P, wa: number, b: P, wb: number): P => { if (wa <= 0) return b; let acc: P = [a[0], a[1]], tot = wa; if (wb > 0) { tot += wb; const m = wb / tot; acc = [acc[0] + (b[0] - acc[0]) * m, acc[1] + (b[1] - acc[1]) * m]; } return acc; };
export default define<S>({ domain: "animation", seed: 2, params: { fade: 0.8, walk: 1.0, run: 0.6, samples: 9 }, illustrative: true, animated: false,
  alt: "Nine stick drawings of a two-segment leg in a row, moving from left to right through a walk-to-run transition: the left ones are faint and swing gently like a walk, the right ones are bright and swing wide like a run. Below them, two weight curves cross: the walk weight falls from 1 to 0 and the run weight rises from 0 to 1, meeting at one half in the middle. A label notes that the two weights always add up to one.",
  setup: () => ({}),
  draw(g) { backdrop(g, "animation", true); const pl = pal("animation"); const { ctx } = g; const LW = 1, LR = 0.6, D = 0.8, dt = 1 / 120; let tw = 0.1, tr = 0.1, time = 0;
    const shots: { pose: P; f: number }[] = []; let next = 0;
    while (time <= D + 1e-9) { const f = Math.min(1, time / D); if (f >= next / 8 - 1e-9) { shots.push({ pose: mix(walk(tw % 1), 1 - f, run(tr % 1), f), f }); next++; } const sW = 1 + (LW / LR - 1) * f, sR = LR / LW + (1 - LR / LW) * f; tw += (dt * sW) / LW; tr += (dt * sR) / LR; time += dt; }
    shots.slice(0, 9).forEach((s, i) => { const hx = 60 + i * 64, hy = 70, L = 52; const kx = hx + Math.sin(s.pose[0]) * L, ky = hy + Math.cos(s.pose[0]) * L, a2 = s.pose[0] - s.pose[1], fx = kx + Math.sin(a2) * L, fy = ky + Math.cos(a2) * L;
      ctx.globalAlpha = 0.35 + 0.65 * s.f; ctx.strokeStyle = s.f < 0.5 ? pl.a : pl.b; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = "#eaf1f8"; for (const [x, y] of [[hx, hy], [kx, ky], [fx, fy]]) { ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill(); } });
    ctx.lineCap = "butt"; const gx = 60, gy = 210, gw = 512, gh = 110; ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.strokeRect(gx, gy, gw, gh);
    for (const [col, fn] of [[pl.a, (f: number) => 1 - f], [pl.b, (f: number) => f]] as [string, (f: number) => number][]) { ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i <= 64; i++) { const f = i / 64, x = gx + f * gw, y = gy + gh - fn(f) * gh; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    tag(g, "walk weight", gx + 8, gy + 14, { size: 10, color: pl.a }); tag(g, "run weight", gx + gw - 8, gy + 14, { size: 10, align: "right", color: pl.b }); tag(g, "0.8 s fade with time warp, weights always sum to 1", gx + gw / 2, gy + gh + 18, { size: 10, align: "center" });
    vignette(g, 0.2); tag(g, "Crossfade: walk to run, nine moments", 16, 18, { maxW: 420, color: pl.glow }); } });
