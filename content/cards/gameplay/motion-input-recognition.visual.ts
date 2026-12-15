import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// Fighting input history: direction arrows per step, quarter circle highlighted, move name callout.
const dirs = ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"];
const seq = [4, 4, 3, 3, 2, 2, 2, 1, 1, 0, 0, 4, 4, 6, 6, 2, 3, 2, 1, 0];
export default define<null>({ domain: "gameplay", seed: 39, params: { history: 14 }, illustrative: true, animated: true, seconds: 10, stillAt: 5.5,
  alt: "A row of recent input steps shown as direction arrows, scrolling left as new steps arrive on the right, with button presses marked under some steps. When a punch is pressed after down, down-forward, forward, those steps light up as a quarter-circle motion and a callout reads Fireball. Later a forward, down, down-forward motion with punch lights up as Dragon punch.",
  setup: () => null,
  draw(g) { backdrop(g, "gameplay", false); const { ctx } = g; const T = g.t % 10; const step = Math.floor(T * 3); const N = 14;
    const at = (i: number) => seq[((i % seq.length) + seq.length) % seq.length];
    const punchAt = (i: number) => { const m = ((i % seq.length) + seq.length) % seq.length; return m === 10 || m === 19; };
    // detect motion ending at latest punch
    let hit: { kind: string; idx: number[] } | null = null;
    for (let e = step; e > step - 6; e--) { if (!punchAt(e)) continue; const m = ((e % seq.length) + seq.length) % seq.length;
      if (m === 10) hit = { kind: "Fireball  ↓ ↘ → + P", idx: [e - 3, e - 2, e - 1, e] }; else hit = { kind: "Dragon punch  → ↓ ↘ + P", idx: [e - 3, e - 2, e - 1, e] }; break; }
    const x0 = 50, y = 170, w = 40;
    for (let j = 0; j < N; j++) { const i = step - N + 1 + j; const x = x0 + j * w; const lit = hit && hit.idx.includes(i) && step - hit.idx[hit.idx.length - 1] < 5;
      ctx.fillStyle = lit ? "rgba(255,210,90,0.28)" : (j === N - 1 ? "rgba(255,255,255,0.10)" : "#221e33"); rrect(ctx, x, y - 26, w - 6, 52, 6); ctx.fill(); ctx.strokeStyle = lit ? "#ffd25a" : "rgba(255,255,255,0.15)"; ctx.lineWidth = lit ? 2 : 1; ctx.stroke();
      ctx.fillStyle = lit ? "#ffd25a" : "#d8d0e6"; ctx.font = "24px sans-serif"; ctx.textAlign = "center"; ctx.fillText(dirs[at(i)], x + (w - 6) / 2, y + 9);
      if (punchAt(i)) { ctx.fillStyle = "#ff7a9a"; ctx.font = "bold 12px sans-serif"; ctx.fillText("P", x + (w - 6) / 2, y + 44); }
      ctx.fillStyle = "#6b6680"; ctx.font = "9px sans-serif"; ctx.fillText(String(((i % 100) + 100) % 100), x + (w - 6) / 2, y - 32); }
    tag(g, "older", x0, y + 70, { size: 9, color: MUTED }); tag(g, "latest step", x0 + (N - 1) * w - 20, y + 70, { size: 9, color: MUTED });
    if (hit && step - hit.idx[hit.idx.length - 1] < 5) { ctx.fillStyle = "rgba(14,12,26,0.9)"; rrect(ctx, 170, 70, 300, 44, 10); ctx.fill(); ctx.strokeStyle = "#ffd25a"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#ffd25a"; ctx.font = "bold 18px sans-serif"; ctx.textAlign = "center"; ctx.fillText(hit.kind, 320, 98); }
    tag(g, "matched backwards from the button press", 180, 300, { size: 10, color: MUTED });
    tag(g, "P = punch press", 440, 300, { size: 9, color: "#ff7a9a" });
    vignette(g, 0.25); tag(g, "Motion inputs: a short history of steps per move", 16, 24, { maxW: 610, color: INK }); } });
