import { define, tag, pal, backdrop, vignette, css, clamp, MUTED, type RGB } from "../../../packages/visuals/src/kit.ts";
// Glicko-2, run for real on a simulated player pool. Every player has a hidden true skill that decides the odds of each game;
// the ratings only ever see wins and losses. Three players are followed: one steady, one who stops playing, one who improves.
const K = 173.7178, TAU = 0.5, PLAYERS = 160, PERIODS = 48, GAMES = 6, AWAY: [number, number] = [18, 34], JUMP = 24;
type P = { r: number; rd: number; v: number };
type Game = { r: number; rd: number; s: number };
const gOf = (phi: number) => 1 / Math.sqrt(1 + (3 * phi * phi) / (Math.PI * Math.PI));
function rate(p: P, games: Game[]): P {
  const phi = p.rd / K, mu = (p.r - 1500) / K; if (!games.length) return { ...p, rd: Math.min(350, K * Math.hypot(phi, p.v)) };
  let info = 0, sum = 0; for (const q of games) { const w = gOf(q.rd / K), e = 1 / (1 + Math.exp(-w * (mu - (q.r - 1500) / K))); info += w * w * e * (1 - e); sum += w * (q.s - e); }
  const v = 1 / info, d2 = (v * sum) ** 2, a = Math.log(p.v * p.v), base = phi * phi + v;
  const f = (x: number) => { const e = Math.exp(x); return (e * (d2 - base - e)) / (2 * (base + e) ** 2) - (x - a) / (TAU * TAU); };
  let A = a, B: number; if (d2 > base) B = Math.log(d2 - base); else { let k = 1; while (f(a - k * TAU) < 0) k++; B = a - k * TAU; }
  let fA = f(A), fB = f(B); for (let n = 0; n < 100 && Math.abs(B - A) > 1e-6; n++) { const C = A + ((A - B) * fA) / (fB - fA), fC = f(C); if (fC * fB <= 0) { A = B; fA = fB; } else fA /= 2; B = C; fB = fC; }
  const vol = Math.exp(A / 2), n2 = 1 / (1 / (phi * phi + vol * vol) + 1 / v); return { r: 1500 + K * (mu + n2 * sum), rd: K * Math.sqrt(n2), v: vol };
}
type S = { tracks: { name: string; note: string; h: P[]; skill: (t: number) => number }[] };
export default define<S>({ domain: "gameplay", seed: 11, params: { players: PLAYERS, periods: PERIODS, gamesStartedPerPeriod: GAMES, tau: TAU }, illustrative: true, animated: false,
  alt: "A chart of three players' ratings over 48 rating periods, each drawn as a line inside a shaded band two deviations wide on either side, with a dashed line for the hidden true skill. All three bands start very wide at 1500 and narrow within a few periods. The top player's line stays near its dashed line. The middle player stops playing for 16 periods, and the band swells steadily until they return. The bottom player's true skill jumps halfway through and the rating climbs to it over the following periods.",
  setup(rand) {
    const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
    const skill = Array.from({ length: PLAYERS }, () => 1500 + 260 * gauss()); const truth = (i: number, t: number) => (i === 0 ? 1960 : i === 1 ? 1540 : i === 2 ? (t < JUMP ? 1010 : 1290) : skill[i]);
    let pool: P[] = skill.map(() => ({ r: 1500, rd: 350, v: 0.06 })); const hist = [0, 1, 2].map((i) => [pool[i]]);
    for (let t = 0; t < PERIODS; t++) {
      const games: Game[][] = pool.map(() => []), here = pool.map((_, i) => i).filter((i) => !(i === 1 && t >= AWAY[0] && t < AWAY[1])).sort((a, b) => pool[a].r - pool[b].r);
      // each player starts a few games against someone within eight places of them in the current ranking
      here.forEach((i, at) => { for (let n = 0; n < GAMES; n++) { let j = at; while (j === at) j = clamp(at + Math.round((rand() - 0.5) * 16), 0, here.length - 1); const o = here[j];
        const won = rand() < 1 / (1 + 10 ** ((truth(o, t) - truth(i, t)) / 400)) ? 1 : 0; games[i].push({ r: pool[o].r, rd: pool[o].rd, s: won }); games[o].push({ r: pool[i].r, rd: pool[i].rd, s: 1 - won }); } });
      pool = pool.map((p, i) => rate(p, games[i])); hist.forEach((h, i) => h.push(pool[i]));
    }
    const names = [["steady", "narrows and stays"], ["away", "stops playing"], ["improving", "skill jumps"]];
    return { tracks: names.map(([name, note], i) => ({ name, note, h: hist[i], skill: (t: number) => truth(i, t) })) };
  },
  draw(g, s) {
    backdrop(g, "gameplay", false); const { ctx } = g, p = pal("gameplay"), x0 = 52, x1 = 612, y0 = 24, y1 = 322, lo = 780, hi = 2230;
    const X = (t: number) => x0 + ((x1 - x0) * t) / PERIODS, Y = (r: number) => y1 - ((y1 - y0) * (clamp(r, lo, hi) - lo)) / (hi - lo);
    ctx.lineWidth = 1; ctx.font = "10px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "right"; ctx.textBaseline = "middle";
    for (let r = 900; r <= 2100; r += 300) { ctx.strokeStyle = "rgba(255,255,255,0.07)"; ctx.beginPath(); ctx.moveTo(x0, Y(r)); ctx.lineTo(x1, Y(r)); ctx.stroke(); ctx.fillStyle = MUTED; ctx.fillText(String(r), x0 - 8, Y(r)); }
    ctx.textAlign = "center"; for (let t = 0; t <= PERIODS; t += 12) ctx.fillText(String(t), X(t), y1 + 13); ctx.fillText("rating periods", (x0 + x1) / 2, y1 + 27); ctx.textBaseline = "alphabetic";
    const cols: RGB[] = [p.A, p.B, [0.75, 0.93, 0.45]];
    s.tracks.forEach((k, i) => { const c = cols[i];
      ctx.beginPath(); k.h.forEach((q, t) => ctx.lineTo(X(t), Y(q.r + 2 * q.rd))); for (let t = PERIODS; t >= 0; t--) ctx.lineTo(X(t), Y(k.h[t].r - 2 * k.h[t].rd)); ctx.closePath(); ctx.fillStyle = css(c, 0.2); ctx.fill(); ctx.strokeStyle = css(c, 0.35); ctx.lineWidth = 0.8; ctx.stroke(); });
    s.tracks.forEach((k, i) => { ctx.setLineDash([5, 4]); ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 1.2; ctx.beginPath(); for (let t = 0; t < PERIODS; t++) { ctx.lineTo(X(t), Y(k.skill(t))); ctx.lineTo(X(t + 1), Y(k.skill(t))); } ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = css(cols[i]); ctx.lineWidth = 2.2; ctx.lineJoin = "round"; ctx.beginPath(); k.h.forEach((q, t) => ctx.lineTo(X(t), Y(q.r))); ctx.stroke(); });
    vignette(g, 0.2);
    const end = (i: number) => Y(s.tracks[i].h[PERIODS].r); tag(g, "steady player", x1 - 4, end(0) - 34, { align: "right", color: css(cols[0]) }); tag(g, "away for 16 periods: the band grows", X((AWAY[0] + AWAY[1]) / 2), Y(1540) - 52, { align: "center", color: css(cols[1]) }); tag(g, "true skill jumps, rating follows", X(JUMP) - 8, Y(1290) - 15, { color: css(cols[2]) });
    tag(g, "dashed: hidden true skill", x1 - 4, 286, { size: 10, align: "right" }); tag(g, "band: rating ± 2 deviations", x1 - 4, 307, { size: 10, align: "right" });
  } });
