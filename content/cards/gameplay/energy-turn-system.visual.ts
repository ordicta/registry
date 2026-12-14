import { define, backdrop, vignette, tag, pal, clamp, mix, ease, rrect, dot, glowLine, W, H } from "../../../packages/visuals/src/kit.ts";
// Energy turn scheduling run for real: four actors with different per-tick gains share one loop; each banks energy every tick
// and acts (spending the 240 cost) whenever it has at least 240. Rows show each actor's energy over 48 ticks and the turns it took.
const COST = 240;
const ACTORS = [{ name: "hero, normal (60/tick)", gain: 60 }, { name: "hasted wolf (80/tick)", gain: 80 }, { name: "bat, double (120/tick)", gain: 120 }, { name: "slime, quarter (15/tick)", gain: 15 }];
export default define({ domain: "gameplay", seed: 3, params: { cost: COST, ticks: 48, gains: "60, 80, 120, 15" }, illustrative: true, animated: true, seconds: 8, stillAt: 1,
  alt: "Four rows, one per actor, plot energy over 48 game ticks as sawtooth bars that climb by the actor's gain each tick and drop by 240 at every turn, marked with a dot. The double-speed bat acts every second tick, the normal hero every fourth, the hasted wolf every third and the quarter-speed slime only three times.",
  setup() { const T = 48; return ACTORS.map((a) => { let e = 0; const energy: number[] = [], acts: number[] = []; for (let t = 1; t <= T; t++) { e += a.gain; if (e >= COST) { e -= COST; acts.push(t); energy.push(COST); } else energy.push(e); } return { ...a, energy, acts }; }); },
  draw(g, s) {
    backdrop(g, "gameplay"); const { ctx } = g; const p = pal("gameplay"); const cols = [p.glow, p.b, "#7cc4ff", "#ffb454"];
    const x0 = 150, x1 = 620, T = 48, now = g.still ? T : Math.max(1, Math.floor(ease(clamp(g.t / 0.85)) * T)); const dx = (x1 - x0) / T;
    tag(g, "energy per actor, one bar per game tick; a turn costs 240", 20, 22, { color: p.glow, maxW: 420 });
    s.forEach((a: any, i: number) => {
      const y = 70 + i * 72, h = 46;
      ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.beginPath(); ctx.moveTo(x0, y - h + 0.5); ctx.lineTo(x1, y - h + 0.5); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.05)"; ctx.fillRect(x0, y - h, x1 - x0, h);
      for (let t = 0; t < now; t++) { const v = a.energy[t] / COST; ctx.fillStyle = cols[i]; ctx.globalAlpha = a.acts.includes(t + 1) ? 1 : 0.55; ctx.fillRect(x0 + t * dx + 1, y - v * h, dx - 2, v * h); }
      ctx.globalAlpha = 1;
      for (const t of a.acts) if (t <= now) dot(ctx, x0 + (t - 0.5) * dx, y - h - 7, 4, "#ffffff", 8);
      tag(g, a.name, 12, y - h / 2, { color: cols[i], maxW: 134, size: 10 });
      tag(g, a.acts.filter((t: number) => t <= now).length + " turns", x1, y + 10, { align: "right", size: 9, color: "#cfd8e3" });
    });
    tag(g, "tick " + now + " of " + T, x0, 350, { size: 10 }); vignette(g, 0.35);
  } });
