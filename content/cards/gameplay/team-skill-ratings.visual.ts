import { define, tag, pal, backdrop, vignette, css, clamp, dot, MUTED, type RGB } from "../../../packages/visuals/src/kit.ts";
// The Plackett-Luce team update, run for real on simulated three-against-three games. Hidden skill sets the odds of each game (LUCK is how flat that curve is);
// the ratings are told only which team won. Two of the followed players always queue together, so nothing can tell them apart.
const MU = 25, SIGMA = 25 / 3, BETA = 25 / 6, TAU = 25 / 300, PLAYERS = 60, SIZE = 3, ROUNDS = 160, LUCK = 9;
type P = { mu: number; sigma: number };
export function rate(teams: P[][], rank: number[]): P[][] {
  const T = teams.map((t, i) => { const p = t.map((q) => ({ mu: q.mu, s2: q.sigma ** 2 + TAU ** 2 })); return { p, mu: p.reduce((a, q) => a + q.mu, 0), v: p.reduce((a, q) => a + q.s2, 0), r: rank[i] }; });
  const c = Math.sqrt(T.reduce((a, t) => a + t.v + BETA ** 2, 0)), e = T.map((t) => Math.exp(t.mu / c));
  const field = T.map((q) => T.reduce((a, t, i) => a + (t.r >= q.r ? e[i] : 0), 0)), tied = T.map((q) => T.filter((t) => t.r === q.r).length);
  return T.map((t, i) => { let om = 0, de = 0; T.forEach((q, k) => { if (q.r > t.r) return; const x = e[i] / field[k]; om += ((i === k ? 1 : 0) - x) / tied[k]; de += (x * (1 - x)) / tied[k]; });
    om *= t.v / c; de *= (t.v / (c * c)) * (Math.sqrt(t.v) / c); return t.p.map((q) => ({ mu: q.mu + (q.s2 / t.v) * om, sigma: Math.sqrt(q.s2 * Math.max(1 - (q.s2 / t.v) * de, 1e-4)) })); });
}
type S = { skill: number[]; pool: P[]; hist: P[][] };
export default define<S>({ domain: "gameplay", seed: 3, params: { players: PLAYERS, teamSize: SIZE, gamesPerPlayer: ROUNDS, beta: 4.1667, tau: 0.0833, luck: LUCK }, illustrative: true, animated: false,
  alt: "Left, a chart of four players' skill ratings over 160 three-against-three games, each inside a shaded band one uncertainty wide on either side, with a dashed line for each hidden true skill. A strong solo player climbs from 25 to a little above their dashed line and a weak solo player falls to near theirs. Two friends who always queue together have dashed lines far apart, yet share one rating line that settles between them. Right, a scatter of rated against true skill for all 60 players: most dots lie close to the diagonal, and the two friends sit level with each other, one above it and one below.",
  setup(rand) {
    const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
    // players 0 and 1 are the friends, 2 and 3 the solo players that the chart follows
    const skill = Array.from({ length: PLAYERS }, () => MU + 6 * gauss()); [32, 16, 38, 11].forEach((v, i) => { skill[i] = v; });
    let pool: P[] = skill.map(() => ({ mu: MU, sigma: SIGMA })); const hist = [0, 1, 2, 3].map((i) => [pool[i]]);
    for (let g = 0; g < ROUNDS; g++) {
      const solo = skill.map((_, i) => i).slice(2); for (let i = solo.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [solo[i], solo[j]] = [solo[j], solo[i]]; }
      const order = [0, 1, ...solo], next = pool.slice();
      for (let a = 0; a < PLAYERS; a += 2 * SIZE) { const t = [order.slice(a, a + SIZE), order.slice(a + SIZE, a + 2 * SIZE)], total = t.map((m) => m.reduce((s, i) => s + skill[i], 0)), won = rand() < 1 / (1 + Math.exp((total[1] - total[0]) / LUCK));
        const out = rate(t.map((m) => m.map((i) => pool[i])), won ? [0, 1] : [1, 0]); t.forEach((m, k) => m.forEach((i, j) => { next[i] = out[k][j]; })); }
      pool = next; hist.forEach((h, i) => h.push(pool[i]));
    }
    return { skill, pool, hist };
  },
  draw(g, s) {
    backdrop(g, "gameplay", false); const { ctx } = g, p = pal("gameplay"), x0 = 40, x1 = 384, sx0 = 430, sx1 = 624, y0 = 40, y1 = 316, lo = -3, hi = 53;
    const X = (t: number) => x0 + ((x1 - x0) * t) / ROUNDS, Y = (v: number) => y1 - ((y1 - y0) * (clamp(v, lo, hi) - lo)) / (hi - lo), SX = (v: number) => sx0 + ((sx1 - sx0) * (clamp(v, lo, hi) - lo)) / (hi - lo);
    const friend: RGB = [0.75, 0.93, 0.45]; ctx.font = "10px ui-sans-serif, system-ui, sans-serif"; ctx.lineWidth = 1;
    for (let v = 0; v <= 50; v += 10) { ctx.strokeStyle = "rgba(255,255,255,0.07)"; ctx.beginPath(); ctx.moveTo(x0, Y(v)); ctx.lineTo(x1, Y(v)); ctx.moveTo(sx0, Y(v)); ctx.lineTo(sx1, Y(v)); ctx.moveTo(SX(v), y0); ctx.lineTo(SX(v), y1); ctx.stroke();
      ctx.fillStyle = MUTED; ctx.textBaseline = "middle"; ctx.textAlign = "right"; ctx.fillText(String(v), x0 - 7, Y(v)); ctx.fillText(String(v), sx0 - 7, Y(v)); ctx.textAlign = "center"; ctx.fillText(String(v), SX(v), y1 + 11); }
    for (let t = 0; t <= ROUNDS; t += 40) ctx.fillText(String(t), X(t), y1 + 11); ctx.fillText("team games played", (x0 + x1) / 2, y1 + 26); ctx.fillText("true skill", (sx0 + sx1) / 2, y1 + 26); ctx.textBaseline = "alphabetic";
    const cols: RGB[] = [friend, friend, p.A, p.B];
    ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2; [0, 1, 2, 3].forEach((i) => { ctx.strokeStyle = css(cols[i], 0.8); ctx.beginPath(); ctx.moveTo(x0, Y(s.skill[i])); ctx.lineTo(x1, Y(s.skill[i])); ctx.stroke(); }); ctx.setLineDash([]);
    [2, 3, 0].forEach((i) => { const h = s.hist[i]; ctx.beginPath(); h.forEach((q, t) => ctx.lineTo(X(t), Y(q.mu + q.sigma))); for (let t = ROUNDS; t >= 0; t--) ctx.lineTo(X(t), Y(h[t].mu - h[t].sigma)); ctx.closePath(); ctx.fillStyle = css(cols[i], 0.13); ctx.fill();
      ctx.strokeStyle = css(cols[i]); ctx.lineWidth = 2.2; ctx.lineJoin = "round"; ctx.beginPath(); h.forEach((q, t) => ctx.lineTo(X(t), Y(q.mu))); ctx.stroke(); });
    ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(SX(lo), Y(lo)); ctx.lineTo(SX(hi), Y(hi)); ctx.stroke();
    s.pool.forEach((q, i) => { if (i > 3) dot(ctx, SX(s.skill[i]), Y(q.mu), 2.6, "rgba(200,214,230,0.6)"); }); [0, 1, 2, 3].forEach((i) => dot(ctx, SX(s.skill[i]), Y(s.pool[i].mu), 4.6, css(cols[i]), 6));
    vignette(g, 0.15);
    tag(g, "ratings from team wins only", x0, 20, { size: 11 }); tag(g, "rated against true, 60 players", sx1, 20, { size: 11, align: "right" });
    tag(g, "strong solo player", x1 - 4, Y(50.5), { size: 10, align: "right", color: css(p.A) }); tag(g, "weak solo player", x1 - 4, Y(2), { size: 10, align: "right", color: css(p.B) });
    tag(g, "stronger friend's true skill", x1 - 4, Y(32), { size: 9, align: "right", color: css(friend) }); tag(g, "weaker friend's true skill", x1 - 4, Y(16), { size: 9, align: "right", color: css(friend) }); tag(g, "always together: one shared rating", x1 - 4, Y(28), { size: 10, align: "right", color: css(friend) });
  } });
