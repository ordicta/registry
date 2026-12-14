import { define, backdrop, tag, pal, dot, glowLine, rrect, clamp, mix, rng } from "../../../packages/visuals/src/kit.ts";
// Resolution governor, run for real on two machine models. Frame time = cpu + gpu * scale^2 (+ noise). The governor
// measures 2 s windows; below target it tries the next lower scale, keeps it only if fps rose by more than 20%, otherwise
// restores scale 1 and stops. Left: a GPU-bound desktop (cut kept). Right: a CPU-bound phone (tried, restored).
const STEPS = [1, 0.8, 0.65], WIN = 2, TARGET = 60, T = 16;
type Pt = { t: number; fps: number; scale: number; state: string };
function run(cpu: number, gpu: number, seed: number) { const r = rng(seed); let scale = 1, step = 0, state = "watch", acc = 0, frames = 0, prev = 0; const out: Pt[] = []; const log: { scale: number; fps: number }[] = [];
  for (let t = 0; t < T; ) { const ms = cpu + gpu * scale * scale + (r() - 0.5) * 1.5; t += ms / 1000; acc += ms / 1000; frames++;
    if (acc >= WIN) { const fps = frames / acc; log.push({ scale, fps }); acc = 0; frames = 0;
      if (state === "watch" && fps < TARGET) { prev = fps; step = 1; scale = STEPS[1]; state = "trial"; }
      else if (state === "trial") { if (fps > prev * 1.2) { if (step < STEPS.length - 1 && fps < TARGET) { prev = fps; step++; scale = STEPS[step]; } else state = "done"; } else { scale = step > 1 ? STEPS[step - 1] : 1; state = "done"; } }
      out.push({ t, fps, scale, state }); } }
  return { out, log }; }
export default define<{ a: ReturnType<typeof run>; b: ReturnType<typeof run> }>({ domain: "tooling", seed: 3, params: { target: TARGET, windowSeconds: WIN, gainNeeded: 1.2, steps: STEPS.join(",") }, illustrative: false, animated: true, seconds: 10, stillAt: 0.99,
  alt: "Two charts side by side, each plotting measured frame rate per two-second window and the render scale over sixteen seconds. On the left, a GPU-bound machine starts near 40 fps; the governor lowers the scale to 0.8, the frame rate jumps, it tries 0.65, gains again and keeps it. On the right, a CPU-bound phone starts near 35 fps; the governor tries 0.8, the frame rate barely moves, so it restores full resolution and stops.",
  setup() { return { a: run(4, 21, 1), b: run(26, 3, 2) }; },
  draw(g, S) { backdrop(g, "tooling", false); const { ctx } = g; const p = pal("tooling"); const now = g.t * T;
    const panel = (R: ReturnType<typeof run>, x0: number, title: string) => { const w = 270, y0 = 70, h = 200; ctx.strokeStyle = "#ffffff22"; ctx.strokeRect(x0, y0, w, h);
      const yF = (f: number) => y0 + h - (f / 100) * h; ctx.setLineDash([4, 4]); ctx.strokeStyle = "#ffd36b80"; ctx.beginPath(); ctx.moveTo(x0, yF(TARGET)); ctx.lineTo(x0 + w, yF(TARGET)); ctx.stroke(); ctx.setLineDash([]);
      const vis = R.out.filter((o) => o.t <= now); const pts: [number, number][] = vis.map((o) => [x0 + (o.t / T) * w, yF(o.fps)]); glowLine(ctx, pts, p.glow, 2, 6); vis.forEach((o) => dot(ctx, x0 + (o.t / T) * w, yF(o.fps), 3, p.glow));
      vis.forEach((o) => { ctx.fillStyle = "rgba(127,209,255,0.35)"; const bh = o.scale * 40; ctx.fillRect(x0 + (o.t / T) * w - 8, y0 + h + 48 - bh, 16, bh); });
      const last = vis[vis.length - 1]; tag(g, title, x0, y0 - 14, { size: 11, maxW: w });
      tag(g, last ? "state " + last.state + ", scale " + last.scale + ", " + last.fps.toFixed(0) + " fps" : "measuring first window", x0, y0 + h + 66, { size: 10, maxW: w });
      tag(g, "60 fps target", x0 + w - 4, yF(TARGET) - 8, { size: 9, align: "right", color: "#ffd36b" }); };
    panel(S.a, 40, "GPU-bound desktop: cut kept"); panel(S.b, 340, "CPU-bound phone: tried, restored");
    tag(g, "fps per 2 s window (line) and render scale (bars)", 320, 22, { align: "center", size: 10, maxW: 420 }); } });
