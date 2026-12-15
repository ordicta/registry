import { define, backdrop, tag, vignette, pal, glowLine, dot } from "../../../packages/visuals/src/kit.ts";
// Ping-based clock estimation in the style of Mirror's NetworkTime, ported to TypeScript: 30 seconds of pings at 0.1 s
// over a simulated link (40 ms up, 50 ms down, with jitter, a 120 ms spike in upstream delay from 12 s to 20 s and one
// lost-then-late packet burst), fed into exponential moving averages with weight 2 / (n + 1): RTT over 50 samples and
// the server's reported error over 20. Raw samples are dots; the averages are the glowing lines.
class EMA { a: number; v = 0; var = 0; init = false; constructor(n: number) { this.a = 2 / (n + 1); } add(x: number) { if (this.init) { const d = x - this.v; this.v += this.a * d; this.var = (1 - this.a) * (this.var + this.a * d * d); } else { this.v = x; this.init = true; } } }
type S = { t: number; rtt: number; rttAvg: number; sd: number; err: number; errAvg: number; trueUp: number };
export default define<{ s: S[] }>({ domain: "networking", seed: 9, params: { seconds: 30, pingInterval: 0.1, rttWindow: 50, errorWindow: 20 }, illustrative: true, animated: false,
  alt: "Two stacked line charts over 30 seconds on a dark background. The top chart shows round-trip time samples as scattered dots around 90 milliseconds, rising to about 170 milliseconds between 12 and 20 seconds, with a smooth blue moving-average line that follows the rise and fall a few seconds late and a faint band for the jitter. The bottom chart shows the server's reported error, the upstream delay, as dots around 40 milliseconds rising to 120, with an orange average line that reacts faster than the round-trip average because it uses a shorter window.",
  setup: (rand) => { const rtt = new EMA(50), err = new EMA(20); const s: S[] = [];
    for (let k = 0; k < 300; k++) { const t = k * 0.1; const trueUp = t >= 12 && t < 20 ? 0.12 : 0.04; const j = () => (rand() - 0.5) * 0.024 + (rand() < 0.03 ? rand() * 0.08 : 0); const up = trueUp + j(), down = 0.05 + j(); rtt.add(up + down); err.add(1000 + up); s.push({ t, rtt: up + down, rttAvg: rtt.v, sd: Math.sqrt(rtt.var), err: up, errAvg: err.v - 1000, trueUp }); }
    return { s }; },
  draw(g, st) { backdrop(g, "networking"); const p = pal("networking"); const { ctx } = g; const x0 = 50, x1 = 620, X = (t: number) => x0 + (t / 30) * (x1 - x0);
    const chart = (y0: number, h: number, max: number, raw: (q: S) => number, avg: (q: S) => number, col: string, label: string, band?: (q: S) => number) => { const Y = (v: number) => y0 + h - (v / max) * h;
      ctx.strokeStyle = "rgba(255,255,255,0.14)"; ctx.lineWidth = 1; ctx.strokeRect(x0, y0, x1 - x0, h); for (const v of [0.05, 0.1, 0.15, 0.2]) if (v < max) { ctx.beginPath(); ctx.moveTo(x0, Y(v)); ctx.lineTo(x1, Y(v)); ctx.strokeStyle = "rgba(255,255,255,0.05)"; ctx.stroke(); tag(g, Math.round(v * 1000) + "", x0 - 4, Y(v), { size: 8, align: "right" }); }
      if (band) { ctx.fillStyle = col; ctx.globalAlpha = 0.12; ctx.beginPath(); st.s.forEach((q, i) => { const x = X(q.t), y = Y(avg(q) + band(q)); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); for (let i = st.s.length - 1; i >= 0; i--) { const q = st.s[i]; ctx.lineTo(X(q.t), Y(Math.max(0, avg(q) - band(q)))); } ctx.fill(); ctx.globalAlpha = 1; }
      for (const q of st.s) dot(ctx, X(q.t), Y(Math.min(max, raw(q))), 1.6, "rgba(220,230,255,0.55)");
      glowLine(ctx, st.s.map((q) => [X(q.t), Y(avg(q))] as [number, number]), col, 2.2, 8); tag(g, label, x0 + 6, y0 + 12, { size: 10, color: col, maxW: 520 }); };
    chart(40, 130, 0.26, (q) => q.rtt, (q) => q.rttAvg, p.a, "round-trip time (ms): samples and 50-sample moving average, band = jitter", (q) => q.sd);
    chart(196, 120, 0.2, (q) => q.err, (q) => q.errAvg, "#ffb454", "server time minus client time, offset removed (ms): 20-sample average");
    ctx.setLineDash([4, 4]); ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.beginPath(); st.s.forEach((q, i) => { const y = 196 + 120 - (q.trueUp / 0.2) * 120; if (i) ctx.lineTo(X(q.t), y); else ctx.moveTo(X(q.t), y); }); ctx.stroke(); ctx.setLineDash([]);
    for (const t of [0, 10, 20, 30]) tag(g, t + " s", X(t), 330, { size: 9, align: "center" });
    vignette(g, 0.2); tag(g, "Ping clock estimation: smooth RTT and server offset with moving averages", 16, 16, { maxW: 600, color: p.glow }); } });
