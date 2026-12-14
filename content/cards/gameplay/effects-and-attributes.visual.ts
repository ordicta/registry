import { define, backdrop, tag, pal, glowLine, dot, clamp, rrect, css } from "../../../packages/visuals/src/kit.ts";
// Gameplay effects, run for real: three timed modifiers on a Power stat (add 5, multiply 1.5, add -4, kept in application order), an instant base change,
// and a periodic poison on Health that follows the carry-over period rule with the final-boundary nudge. Values are recomputed from base + active list.
const LEN = 12, DT = 1 / 60;
interface Mod { name: string; op: "add" | "mul"; mag: number; at: number; dur: number; }
const MODS: Mod[] = [{ name: "Sharpen +5", op: "add", mag: 5, at: 1, dur: 6 }, { name: "Rage x1.5", op: "mul", mag: 1.5, at: 2, dur: 5 }, { name: "Frail -4", op: "add", mag: -4, at: 3.5, dur: 4 }];
const POISON = { at: 4.5, dur: 4, period: 1, dmg: 6 };
function run() { const N = Math.round(LEN / DT); const power: number[] = [], health: number[] = []; const ticks: number[] = []; let base = 10, hp = 100; let rem = POISON.period; let started = false;
  for (let i = 0; i <= N; i++) { const t = i * DT; if (Math.abs(t - 9) < DT / 2) base += 2; if (Math.abs(t - 10) < DT / 2) hp += 10;
    if (t >= POISON.at && t <= POISON.at + POISON.dur + 0.02) { if (!started) started = true; else { let dt = DT; const actual = t - POISON.at; const excess = actual - POISON.dur; if (excess >= 0) { dt -= excess; dt += 0.0001; } rem -= dt; while (rem < 0) { rem += POISON.period; hp -= POISON.dmg; ticks.push(t); } } }
    let v = base; for (const m of MODS) if (t >= m.at && t < m.at + m.dur) v = m.op === "add" ? v + m.mag : v * m.mag; power.push(v); health.push(hp); }
  return { power, health, ticks, N }; }
export default define<any>({ domain: "gameplay", seed: 4, params: { seconds: LEN, power: "10 base", periodSeconds: 1, ticksFired: 0 }, illustrative: true, animated: true, seconds: 10, stillAt: 0.55,
  alt: "A timeline of three timed effects on a Power stat, one poison effect with four tick marks, and two graphs below. The Power graph steps from 10 to 15, 22.5, 18.5, then falls to 6 and 10 as effects expire, then rises to 12 after an instant effect. The Health graph drops by 6 at each poison tick and rises by 10 near the end.",
  setup() { return run(); },
  draw(g, S) { backdrop(g, "gameplay", false); const { ctx } = g; const P = pal("gameplay"); const ph = g.still ? 0.55 : g.t; const t = ph * LEN; const idx = Math.min(S.N, Math.round(t / DT));
    const x0 = 128, x1 = 620, X = (s: number) => x0 + (s / LEN) * (x1 - x0);
    const lanes = [...MODS.map(m => ({ n: m.name, a: m.at, b: m.at + m.dur, col: "#" + (m.op === "add" ? (m.mag > 0 ? "5fd38d" : "ff7a7a") : "ffc857") })), { n: "Poison, 1 s beat", a: POISON.at, b: POISON.at + POISON.dur, col: "#b07cff" }];
    lanes.forEach((l, k) => { const y = 54 + k * 22; ctx.fillStyle = "rgba(255,255,255,0.05)"; rrect(ctx, x0, y, x1 - x0, 15, 5); ctx.fill(); tag(g, l.n, 14, y + 8, { size: 9.5, maxW: 112 }); const act = t >= l.a && t < l.b; ctx.fillStyle = l.col; ctx.globalAlpha = act ? 0.95 : 0.4; rrect(ctx, X(l.a), y, X(l.b) - X(l.a), 15, 5); ctx.fill(); ctx.globalAlpha = 1; });
    for (const tk of S.ticks) { const x = X(tk); ctx.strokeStyle = t >= tk ? "#fff" : "rgba(255,255,255,0.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 54 + 3 * 22 - 2); ctx.lineTo(x, 54 + 3 * 22 + 17); ctx.stroke(); }
    ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 1; for (let s = 0; s <= LEN; s += 2) { ctx.beginPath(); ctx.moveTo(X(s), 50); ctx.lineTo(X(s), 336); ctx.stroke(); }
    const graph = (arr: number[], y0: number, h: number, lo: number, hi: number, col: string, label: string) => { const Y = (v: number) => y0 + h - ((v - lo) / (hi - lo)) * h; ctx.fillStyle = "rgba(255,255,255,0.04)"; ctx.fillRect(x0, y0, x1 - x0, h); const pts: [number, number][] = []; for (let i = 0; i <= idx; i += 2) pts.push([X(i * DT), Y(arr[i])]); pts.push([X(idx * DT), Y(arr[idx])]); glowLine(ctx, pts, col, 2.2, 6); dot(ctx, X(idx * DT), Y(arr[idx]), 4, "#fff", 8); tag(g, label, 14, y0 + h / 2, { size: 9.5, maxW: 112 }); return Y; };
    graph(S.power, 164, 78, 0, 26, "#" + "5fd38d", "Power (current)"); graph(S.health, 262, 70, 60, 108, "#ff7a7a", "Health");
    tag(g, "Power now " + S.power[idx].toFixed(1) + "   base " + (t >= 9 ? 12 : 10), 320, 38, { size: 10.5, align: "center", maxW: 300 }); tag(g, "Health " + S.health[idx], 560, 250, { size: 9.5, align: "center", maxW: 100 });
    ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X(t), 48); ctx.lineTo(X(t), 336); ctx.stroke(); tag(g, "instant: base +2", X(9), 352, { size: 8.5, align: "center", maxW: 100 }); tag(g, "instant: +10", X(10) + 40, 352, { size: 8.5, align: "center", maxW: 80 }); } });
