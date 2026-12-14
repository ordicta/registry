import { run, C, text, slider, type Demo } from "./kit.ts";
// Client-side prediction with server reconciliation on a one-dimensional track. A scripted player presses left and right. The server applies each input when it arrives (half the round trip later) and now and then a gust pushes the player, which the client cannot know about. Lane 1: the authoritative server. Lane 2: a client without prediction, which only shows the latest server state it has received, so it feels late. Lane 3: a client that applies its own inputs at once, keeps the unconfirmed ones, and on each server message resets to the server state and replays them. The chart below shows position over time for the server (grey), the waiting client (purple) and the predicting client (blue); orange ticks mark corrections caused by gusts.
export default (el: HTMLElement, animated: boolean) => {
  let rttMs = 240; const TICK = 1000 / 30, STEP = 0.012;
  const input = (i: number) => { const p = Math.sin(i * 0.045) + 0.6 * Math.sin(i * 0.13 + 1); return p > 0.35 ? 1 : p < -0.35 ? -1 : 0; };
  const gust = (i: number) => (i % 150 === 75 ? (i % 300 === 75 ? 0.08 : -0.08) : 0);
  const clamp = (x: number) => Math.max(0.03, Math.min(0.97, x));
  const sim = (K: number) => { const half = Math.max(1, Math.round(rttMs / 2 / TICK)); const srv: number[] = [], last: number[] = []; let s = 0.5;
    for (let t = 0; t <= K; t++) { const arrived = t - half; if (arrived >= 0) s = clamp(s + input(arrived) * STEP); s = clamp(s + gust(t)); srv.push(s); last.push(arrived); }
    const pred: number[] = [], wait: number[] = [], corr: number[] = []; let p = 0.5; let replayed = 0;
    for (let t = 0; t <= K; t++) { const m = t - half; let shown = 0.5; if (m >= 0) { shown = srv[m]; const ack = last[m]; let q = srv[m]; for (let i = ack + 1; i <= t; i++) q = clamp(q + input(i) * STEP); const before = clamp(p + input(t) * STEP); if (Math.abs(q - before) > 1e-6) { corr.push(t); replayed = t - ack; } p = q; } else p = clamp(p + input(t) * STEP); pred.push(p); wait.push(shown); }
    return { srv, pred, wait, corr, replayed, half }; };
  const d: Demo = { frames: 900, fps: 30, aspect: 0.95, caption: "Three lanes: the server, a client that waits for the server, and a client that predicts its own moves and replays unconfirmed inputs when the server's older state arrives", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const r = sim(k); const lanes = [["server (truth, " + Math.round(rttMs / 2) + " ms away)", r.srv[k], c.mut], ["client, no prediction", r.wait[k], c.a3], ["client, predict + reconcile", r.pred[k], c.a1]] as const;
    const L = 10, R = w - 10, laneH = 46;
    lanes.forEach(([name, x, col], i) => { const y = 14 + i * laneH; text(ctx, name, L, y + 4, c.ink, 12); ctx.strokeStyle = c.line; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(L, y + 22); ctx.lineTo(R, y + 22); ctx.stroke(); ctx.lineCap = "butt"; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(L + x * (R - L), y + 22, 8, 0, 6.283); ctx.fill(); });
    const inp = input(k); text(ctx, "stick: " + (inp > 0 ? "right" : inp < 0 ? "left" : "none"), R, 18, c.mut, 11, "right");
    const y0 = 14 + 3 * laneH + 4, y1 = h - 26, span = 240, t0 = Math.max(0, k - span); ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(L, y0, R - L, y1 - y0);
    const X = (t: number) => L + ((t - t0) / span) * (R - L), Y = (v: number) => y1 - v * (y1 - y0);
    r.corr.forEach((t) => { if (t >= t0) { ctx.strokeStyle = c.a2; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(X(t), y0); ctx.lineTo(X(t), y1); ctx.stroke(); ctx.globalAlpha = 1; } });
    const plot = (arr: number[], col: string, wdt: number) => { ctx.strokeStyle = col; ctx.lineWidth = wdt; ctx.beginPath(); for (let t = t0; t <= k; t++) { const xx = X(t), yy = Y(arr[t]); t === t0 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy); } ctx.stroke(); };
    plot(r.srv, c.mut, 3); plot(r.wait, c.a3, 1.5); plot(r.pred, c.a1, 2);
    text(ctx, "round trip " + rttMs + " ms; last correction replayed " + r.replayed + " inputs", L, h - 8, c.mut, 12); },
    extra(bar, refresh) { slider(bar, "round trip ms", 40, 600, 20, rttMs, (v) => { rttMs = v; refresh(); }); } };
  return run(el, d, animated);
};
