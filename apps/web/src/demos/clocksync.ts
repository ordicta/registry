import { run, C, text, slider, type Demo } from "./kit.ts";
// Round-trip time and server clock estimation in the style of Mirror's NetworkTime (MIT): the client pings every 0.1 s
// with its local time, the server answers with its own time minus that timestamp (clock offset + upstream delay), and
// the client feeds the round trip and that error into exponential moving averages with weight 2 / (n + 1) (50 samples
// for RTT, 20 for the error by default). Halfway through, the upstream delay jumps by 80 ms. The slider sets the error
// window; dots are raw samples, lines the averages, and the bottom row shows how far predicted time is from the truth.
const FR = 300, OFF = 1000;
class EMA { a: number; v = 0; var = 0; init = false; constructor(n: number) { this.a = 2 / (n + 1); } add(x: number) { if (this.init) { const d = x - this.v; this.v += this.a * d; this.var = (1 - this.a) * (this.var + this.a * d * d); } else { this.v = x; this.init = true; } } }
export function simulate(win: number, jitter: number) { let s = 12345; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; const rtt = new EMA(50), err = new EMA(win); const out: { up: number; rtt: number; rttAvg: number; rttSd: number; err: number; errAvg: number }[] = [];
  for (let k = 0; k < FR; k++) { const up = (k < FR / 2 ? 0.04 : 0.12) + (r() - 0.5) * jitter, down = 0.05 + (r() - 0.5) * jitter; rtt.add(up + down); err.add(OFF + up); out.push({ up, rtt: up + down, rttAvg: rtt.v, rttSd: Math.sqrt(rtt.var), err: up, errAvg: err.v - OFF }); }
  return out; }
export default (el: HTMLElement, animated: boolean) => {
  let win = 20, jit = 0.03; let sim = simulate(win, jit);
  const d: Demo = { frames: FR, fps: 20, aspect: 0.7, caption: "Ping-based clock estimation: raw round-trip and server-error samples with their moving averages; halfway through, the upstream delay jumps by 80 milliseconds",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const pad = 8, top = 26, rows = 2, rh = (h - top - 40) / rows;
      const plot = (row: number, label: string, raw: (i: number) => number, avg: (i: number) => number, max: number, col: string) => { const y0 = top + row * (rh + 6); ctx.strokeStyle = c.line; ctx.strokeRect(pad, y0, w - 2 * pad, rh); const X = (i: number) => pad + (i / (FR - 1)) * (w - 2 * pad), Y = (v: number) => y0 + rh - (v / max) * rh;
        ctx.fillStyle = c.mut; for (let i = 0; i <= k; i++) ctx.fillRect(X(i) - 1, Y(raw(i)) - 1, 2, 2); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= k; i++) { if (i) ctx.lineTo(X(i), Y(avg(i))); else ctx.moveTo(X(i), Y(avg(i))); } ctx.stroke(); ctx.lineWidth = 1;
        text(ctx, label, pad + 4, y0 + 13, c.ink, 11); text(ctx, Math.round(max * 1000) + " ms", w - pad - 4, y0 + 13, c.mut, 10, "right"); };
      plot(0, "RTT: samples and 50-sample average", (i) => sim[i].rtt, (i) => sim[i].rttAvg, 0.3, c.a1);
      plot(1, "server time minus client time (offset removed)", (i) => sim[i].err, (i) => sim[i].errAvg, 0.2, c.a2);
      const f = sim[k]; const miss = (f.errAvg - (k < FR / 2 ? 0.04 : 0.12)) * 1000;
      text(ctx, "RTT " + (f.rttAvg * 1000).toFixed(0) + " ms (jitter " + (f.rttSd * 1000).toFixed(0) + "), predicted time off by " + miss.toFixed(0) + " ms", pad, h - 12, Math.abs(miss) > 10 ? c.a2 : c.ink, 11);
      text(ctx, "ping " + (k + 1) + " of " + FR + ", every 0.1 s", pad, 16, c.mut, 11); },
    extra(bar, refresh) { slider(bar, "error window", 2, 60, 1, win, (x) => { win = x; sim = simulate(win, jit); refresh(); }); slider(bar, "jitter ms", 0, 80, 5, jit * 1000, (x) => { jit = x / 1000; sim = simulate(win, jit); refresh(); }); } };
  return run(el, d, animated);
};
