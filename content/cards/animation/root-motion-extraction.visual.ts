import { define, backdrop, tag, vignette, pal, glowLine, dot, W } from "../../../packages/visuals/src/kit.ts";
// Root motion as in ozz-animation's MotionExtractor and MotionSampler: a procedural side-view walk clip whose root (hips)
// travels 1.2 m forward per cycle with a small vertical bob. Extraction stores root - reference masked to X (Y stays in
// the clip), baking subtracts it so the clip walks in place. At runtime the character moves by the change in the
// motion track; when the clip wraps, the motion to the clip's end is added and sampling restarts from the start. Top
// row: the raw clip played with its root travel as is, so the body snaps back at each loop. Bottom row: in-place clip
// plus accumulated root motion over 4.2 loops, drawn as onion-skin poses along a continuous path.
type P = [number, number];
const STRIDE = 1.2;
export function rawRoot(t: number): P { return [STRIDE * t, 0.95 + 0.035 * Math.cos(4 * Math.PI * t)]; } // t in 0..1
export function pose(t: number, root: P) { const ph = 2 * Math.PI * t; const leg = (o: number) => { const a = 0.45 * Math.sin(ph + o), lift = Math.max(0, Math.sin(ph + o + Math.PI / 2)) * 0.25; const knee: P = [root[0] + Math.sin(a) * 0.45, root[1] - Math.cos(a) * 0.45]; const foot: P = [knee[0] + Math.sin(a - lift) * 0.45, knee[1] - Math.cos(a - lift) * 0.45]; return [root, knee, foot] as P[]; };
  const neck: P = [root[0] + 0.03, root[1] + 0.55]; const arm = (o: number) => { const a = -0.4 * Math.sin(ph + o); return [neck, [neck[0] + Math.sin(a) * 0.3, neck[1] - Math.cos(a) * 0.3], [neck[0] + Math.sin(a) * 0.3 + Math.sin(a + 0.4) * 0.28, neck[1] - Math.cos(a) * 0.3 - Math.cos(a + 0.4) * 0.28]] as P[]; };
  return { legs: [leg(0), leg(Math.PI)], arms: [arm(0), arm(Math.PI)], spine: [root, neck] as P[], head: [neck[0] + 0.02, neck[1] + 0.13] as P }; }
export function extract(keys: number, mask: [number, number]) { const ref: P = [0, 0.95]; const motion: P[] = [], baked: P[] = []; for (let i = 0; i <= keys; i++) { const r = rawRoot(i / keys); const m: P = [(r[0] - ref[0]) * mask[0], (r[1] - ref[1]) * mask[1]]; motion.push(m); baked.push([r[0] - m[0], r[1] - m[1]]); } return { motion, baked }; }
export function sampleTrack(tr: P[], t: number): P { const x = t * (tr.length - 1), i = Math.min(tr.length - 2, Math.floor(x)), f = x - i; return [tr[i][0] + (tr[i + 1][0] - tr[i][0]) * f, tr[i][1] + (tr[i + 1][1] - tr[i][1]) * f]; }
export function accumulate(motion: P[], prev: number, next: number, loops: number, pos: P): P { let last = sampleTrack(motion, prev); const out: P = [pos[0], pos[1]];
  for (let l = 0; l < loops; l++) { const end = sampleTrack(motion, 1); out[0] += end[0] - last[0]; out[1] += end[1] - last[1]; last = sampleTrack(motion, 0); }
  const now = sampleTrack(motion, next); out[0] += now[0] - last[0]; out[1] += now[1] - last[1]; return out; }
export default define<{ raw: { t: number; x: number }[]; acc: { t: number; x: number }[] }>({ domain: "animation", seed: 2, params: { stride: STRIDE, loops: 4.2, keys: 30, mask: "X only" }, illustrative: true, animated: false,
  alt: "Two rows of stick-figure walkers seen from the side. In the top row, labelled raw clip, the onion-skin poses move forward across one stride and then jump back to the start at every loop, so the trail of hip positions is a saw-tooth that never gets anywhere. In the bottom row, labelled extracted and accumulated, the same walk is played in place while the character is moved by the change in the root motion track each frame, so the poses march steadily from left to right across four loops with the hip trail as one continuous line.",
  setup: () => { const { motion } = extract(30, [1, 0]); const raw: { t: number; x: number }[] = [], acc: { t: number; x: number }[] = []; let pos: P = [0, 0], prevT = 0; const dt = 0.1;
    for (let k = 0; k <= 42; k++) { const time = k * dt, t = time % 1, loops = Math.floor(time) - Math.floor(Math.max(0, time - dt)); raw.push({ t, x: rawRoot(t)[0] }); if (k) pos = accumulate(motion, prevT, t, loops, pos); acc.push({ t, x: pos[0] }); prevT = t; }
    return { raw, acc }; },
  draw(g, s) { backdrop(g, "animation"); const p = pal("animation"); const { ctx } = g; const sc = 60, x0 = 60;
    const fig = (t: number, x: number, gy: number, alpha: number, col: string, rootOff: number) => { const r: P = [x, rawRoot(t)[1]]; void rootOff; const ps = pose(t, r); const T = (q: P): [number, number] => [x0 + q[0] * sc, gy - q[1] * sc]; ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.lineCap = "round";
      for (const chain of [...ps.legs, ...ps.arms, ps.spine]) { ctx.beginPath(); chain.forEach((q, i) => { const [a, b] = T(q); if (i) ctx.lineTo(a, b); else ctx.moveTo(a, b); }); ctx.stroke(); } const [hx, hy] = T(ps.head); ctx.beginPath(); ctx.arc(hx, hy, 6, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; };
    for (const [gy, list, col, label] of [[168, s.raw, p.b, "raw clip: root travel left in, snaps back every loop"], [318, s.acc, p.a, "in place + accumulated root motion: keeps walking"]] as [number, { t: number; x: number }[], string, string][]) {
      ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.beginPath(); ctx.moveTo(24, gy + 1); ctx.lineTo(W - 24, gy + 1); ctx.stroke();
      list.forEach((q, i) => { if (i % 3 === 0) fig(q.t, q.x, gy, 0.25 + 0.75 * (i / (list.length - 1)), col, 0); });
      const trail: [number, number][] = list.map((q) => [x0 + q.x * sc, gy - rawRoot(q.t)[1] * sc]); for (let i = 1; i < trail.length; i++) { if (trail[i][0] < trail[i - 1][0]) { dot(ctx, trail[i][0], trail[i][1], 2.5, col); continue; } glowLine(ctx, [trail[i - 1], trail[i]], col, 1.6, 5); }
      tag(g, label, 24, gy + 18, { size: 10, color: col, maxW: 420 }); }
    vignette(g, 0.2); tag(g, "Root motion: move the character by the clip's own travel, carried across loops", 16, 16, { maxW: W - 32, color: p.glow }); } });
