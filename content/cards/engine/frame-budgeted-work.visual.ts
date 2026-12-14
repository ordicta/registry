import { define, backdrop, tag, pal, dot, glowLine, rrect, clamp, mix, rng } from "../../../packages/visuals/src/kit.ts";
// Frame-budgeted work queue, run for real: 48 rebuild jobs with random costs (0.5 to 4 ms, one 9 ms) arrive in three
// bursts. Each frame runs jobs oldest first until 6 ms have been spent (the first always runs, the check comes after each
// job). A re-edited job already waiting keeps its place. Bars show each frame's job costs stacked against the 6 ms line.
const BUDGET = 6, FR = 40;
type F = { jobs: number[]; left: number };
function run() { const r = rng(7); const cost = new Map<number, number>(); let q: number[] = []; let id = 0; const out: F[] = [];
  for (let f = 0; f < FR; f++) { if (f === 0 || f === 12 || f === 24) { const changed: number[] = [...q.slice(0, 3)]; for (let k = 0; k < 16; k++) { cost.set(id, id === 5 ? 9 : 0.5 + r() * 3.5); changed.push(id++); } const live = new Set(changed); q = [...new Set([...q, ...changed])].filter((x) => live.has(x)); }
    const done: number[] = []; let spent = 0; while (q.length) { const j = q.shift()!; spent += cost.get(j)!; done.push(cost.get(j)!); if (spent >= BUDGET) break; } out.push({ jobs: done, left: q.length }); }
  return out; }
export default define<{ fr: F[] }>({ domain: "engine", seed: 7, params: { budgetMs: BUDGET, frames: FR, jobs: 48 }, illustrative: false, animated: true, seconds: 10, stillAt: 0.99,
  alt: "A bar chart over forty frames. Each bar is a stack of coloured blocks, one per job run that frame, measured in milliseconds against a dashed six millisecond line. Most bars stop just over the line because the check comes after each job; one bar is a single nine millisecond job that ran alone. A line underneath shows the queue length jumping at three bursts of edits and draining over a few frames each time.",
  setup() { return { fr: run() }; },
  draw(g, S) { backdrop(g, "engine", false); const { ctx } = g; const p = pal("engine"); const upto = Math.floor(g.t * FR); const x0 = 40, bw = 13, base = 230, k = 14;
    ctx.setLineDash([4, 4]); ctx.strokeStyle = "#ffd36b"; ctx.beginPath(); ctx.moveTo(x0, base - BUDGET * k); ctx.lineTo(x0 + FR * bw, base - BUDGET * k); ctx.stroke(); ctx.setLineDash([]);
    const cols = [p.a, p.b, p.glow, "#ff9f7f"];
    for (let f = 0; f <= Math.min(upto, FR - 1); f++) { let y = base; S.fr[f].jobs.forEach((c, i) => { ctx.fillStyle = cols[i % 4]; ctx.fillRect(x0 + f * bw, y - c * k, bw - 2, c * k - 1); y -= c * k; }); }
    const pts: [number, number][] = []; for (let f = 0; f <= Math.min(upto, FR - 1); f++) pts.push([x0 + f * bw + 6, 330 - S.fr[f].left * 1.6]); glowLine(ctx, pts, p.glow, 1.5, 4);
    const F = S.fr[Math.min(upto, FR - 1)]; const ms = F.jobs.reduce((a, b) => a + b, 0);
    tag(g, "6 ms budget", x0 + FR * bw + 6, base - BUDGET * k - 6, { size: 9, color: "#ffd36b" }); tag(g, "queue length", x0, 262, { size: 9 });
    tag(g, "frame " + Math.min(upto, FR - 1) + ": " + F.jobs.length + " jobs, " + ms.toFixed(1) + " ms, " + F.left + " waiting", 18, 22, { maxW: 400 }); tag(g, "oldest first, stop once spent", 622, 22, { align: "right", size: 10, maxW: 220 }); } });
