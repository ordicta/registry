import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Racing track loop: live car records inputs; replay car and ghost follow recorded path; input strip below.
function path(u: number): [number, number] { const a = u * Math.PI * 2; return [310 + Math.cos(a) * 210 * (1 + 0.12 * Math.sin(3 * a)), 180 + Math.sin(a) * 95]; }
export default define<null>({ domain: "gameplay", seed: 37, params: { steps: 60 }, illustrative: true, animated: true, seconds: 12, stillAt: 7,
  alt: "An oval track. A yellow car drives a lap while a strip below records one input cell per fixed step, coloured for left, right or straight, with small hash check marks every few steps. A translucent blue ghost of the best earlier lap races alongside. In the second half the run is replayed from the recorded inputs, and the replay car follows exactly the same line while each check compares state hashes.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t % 12; const replay = T >= 6; const u = (replay ? T - 6 : T) / 6;
    ctx.strokeStyle = "rgba(255,255,255,0.10)"; ctx.lineWidth = 26; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const [x, y] = path(i / 120); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 1; ctx.setLineDash([6, 8]); ctx.beginPath(); for (let i = 0; i <= 120; i++) { const [x, y] = path(i / 120); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]);
    const wob = (q: number) => 0.0 * q;
    const car = (q: number, col: string, alpha: number, off: number) => { const [x, y] = path(q % 1); const [x2, y2] = path((q + 0.005) % 1); ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y + off); ctx.rotate(Math.atan2(y2 - y, x2 - x)); ctx.fillStyle = col; rrect(ctx, -11, -6, 22, 12, 3); ctx.fill(); ctx.restore(); };
    const gu = u + 0.06 * Math.sin(u * 9);
    car(gu, "#5aa8ff", 0.45, 0);
    car(u, replay ? "#b6f27c" : "#ffd25a", 1, 0);
    const [sx, sy] = path(0); ctx.fillStyle = "#fff"; ctx.fillRect(sx - 2, sy - 14, 4, 28);
    // input strip
    const n = 48, x0 = 40, y0 = 312, w = 11; const done = Math.floor(u * n);
    for (let i = 0; i < n; i++) { const v = Math.sin(i * 0.45) + 0.5 * Math.sin(i * 0.17 + 1); const col = v > 0.4 ? "#ff9a6a" : v < -0.4 ? "#7fd4ff" : "#6b6680"; ctx.fillStyle = i < done ? col : "rgba(255,255,255,0.08)"; ctx.fillRect(x0 + i * w, y0, w - 2, 16);
      if (i % 8 === 0) { ctx.fillStyle = i < done ? "#b6f27c" : "rgba(255,255,255,0.15)"; ctx.fillRect(x0 + i * w + 2, y0 + 20, 5, 5); } }
    tag(g, replay ? "replay: recorded inputs fed back, hashes checked" : "live run: seed + input per fixed step recorded", 40, 296, { size: 10, color: replay ? "#b6f27c" : "#ffd25a" });
    dot(ctx, 470, 344, 5, "#5aa8ff"); tag(g, "ghost of best lap", 480, 347, { size: 9, color: MUTED });
    tag(g, "green ticks: state hash checks", 200, 347, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Seeded replay: inputs recorded, replayed and checked", 16, 24, { maxW: 610, color: INK }); } });
