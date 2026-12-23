import { define, tag, pal, backdrop, vignette, css, MUTED, INK, type RGB } from "../../../packages/visuals/src/kit.ts";
// The rising chance, run for real beside a plain roll with the same 25% average. The step per failure is solved by halving an interval, not looked up.
const LISTED = 0.25, PLAYERS = 14, TRIES = 60, WAITS = 200000, BINS = 18;
export function averageRate(step: number) { let wait = 0, still = 1; for (let n = 1; still > 0; n++) { const p = Math.min(1, n * step); wait += n * p * still; still *= 1 - p; } return 1 / wait; }
export function solveStep(p: number) { if (p <= 0) return 0; if (p >= 1) return 1; let lo = 0, hi = p; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (averageRate(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
type Side = { rolls: boolean[][]; worst: [number, number, number]; waits: number[]; longest: number };
type S = { step: number; sides: Side[] };
export default define<S>({ domain: "gameplay", seed: 11, params: { listedChance: LISTED, players: PLAYERS, triesShown: TRIES, waitsCounted: WAITS }, illustrative: true, animated: false,
  alt: "Two panels compare a plain 25% roll, left, with a rising chance that averages 25%, right. At the top of each, 14 rows of 60 small squares show the tries of 14 players, with wins lit. On the left the wins clump and the longest run without a win, outlined, is long. On the right the wins are spread more evenly and the longest run is much shorter. Below, bars count how many tries each win took: the left bars are tallest at one try and trail off, with a last bar for 19 or more, while the right bars rise to a peak at three tries and stop by twelve.",
  setup(rand) {
    const step = solveStep(LISTED);
    const side = (chance: (fails: number) => number): Side => {
      const rolls = Array.from({ length: PLAYERS }, () => { let fails = 0; return Array.from({ length: TRIES }, () => { const win = rand() < chance(fails); fails = win ? 0 : fails + 1; return win; }); });
      let worst: [number, number, number] = [0, 0, 0]; rolls.forEach((r, y) => { let from = 0; for (let x = 0; x <= TRIES; x++) if (x === TRIES || r[x]) { if (x - from > worst[2]) worst = [y, from, x - from]; from = x + 1; } });
      const waits = new Array(BINS + 1).fill(0); let longest = 0; for (let i = 0; i < WAITS; i++) { let n = 1; while (rand() >= chance(n - 1)) n++; waits[Math.min(n, BINS + 1) - 1]++; longest = Math.max(longest, n); }
      return { rolls, worst, waits: waits.map((w) => w / WAITS), longest };
    };
    return { step, sides: [side(() => LISTED), side((fails) => Math.min(1, (fails + 1) * step))] };
  },
  draw(g, s) {
    backdrop(g, "gameplay", false); const { ctx } = g, p = pal("gameplay"), cols: RGB[] = [p.B, p.A], cell = 4.6, top = 44, base = 318, tall = 150, peak = 0.27;
    s.sides.forEach((d, k) => {
      const x0 = k ? 344 : 20, col = cols[k];
      d.rolls.forEach((r, y) => r.forEach((win, x) => { ctx.fillStyle = win ? css(col) : "rgba(255,255,255,0.07)"; ctx.fillRect(x0 + x * cell, top + y * 7, cell - 1, 6); }));
      const [wy, wx, wn] = d.worst; ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.strokeRect(x0 + wx * cell - 1, top + wy * 7 - 1, wn * cell + 1, 8);
      const bw = (TRIES * cell) / (BINS + 1); ctx.font = "9px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, base); ctx.lineTo(x0 + TRIES * cell, base); ctx.stroke();
      d.waits.forEach((w, i) => { const h = (tall * w) / peak; ctx.fillStyle = css(col, 0.85); ctx.fillRect(x0 + i * bw + 1.5, base - h, bw - 3, h); ctx.fillStyle = MUTED; ctx.fillText(i === BINS ? BINS + 1 + "+" : String(i + 1), x0 + (i + 0.5) * bw, base + 10); });
      ctx.fillText("tries needed for a win", x0 + (TRIES * cell) / 2, base + 25);
    });
    vignette(g, 0.12); ctx.textBaseline = "alphabetic";
    s.sides.forEach((d, k) => { const x0 = k ? 344 : 20, x1 = x0 + TRIES * cell;
      tag(g, k ? "rising, averages 25%" : "plain 25% chance", x0, 24, { size: 11, color: css(cols[k]) });
      tag(g, "longest drought: " + d.worst[2], x1, 24, { size: 10, align: "right" });
      tag(g, k ? "never more than " + Math.ceil(1 / s.step) + " tries" : "longest of " + WAITS.toLocaleString("en-GB") + " waits: " + d.longest + " tries", x1, 182, { size: 10, align: "right" }); });
  } });
