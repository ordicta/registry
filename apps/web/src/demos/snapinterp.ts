import { run, C, rng, text, slider, type Demo } from "./kit.ts";
// Snapshot interpolation: the server sends positions 10 times a second; packets arrive with jitter and some are lost. Top: drawing the newest packet (jumpy). Bottom: drawing at now - delay, blended between the two buffered snapshots either side (smooth).
export default (el: HTMLElement, animated: boolean) => {
  let delay = 250, loss = 0.15; const R = rng(11); const SEND = 100, T = 12000;
  const truth = (t: number) => 0.5 + 0.38 * Math.sin(t / 900) * Math.cos(t / 2300);
  const jit = Array.from({ length: T / SEND + 2 }, () => [R() * 90, R()]);
  const arrivals = () => jit.map(([j, l], i) => ({ t: i * SEND, at: i * SEND + 40 + j, x: truth(i * SEND), lost: l < loss }));
  const d: Demo = { frames: 360, fps: 30, aspect: 0.62, caption: "Top draws the newest packet and jumps; bottom draws slightly in the past and blends between two snapshots", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const now = 1000 + (k / 360) * (T - 2000); const A = arrivals().filter((s) => !s.lost && s.at <= now);
    const latest = A.length ? A[A.length - 1].x : 0.5; const rt = now - delay; let lo = A[0], hi = A[0], f = 0;
    for (let i = 0; i < A.length - 1; i++) if (A[i].t <= rt && A[i + 1].t >= rt) { lo = A[i]; hi = A[i + 1]; f = (rt - lo.t) / Math.max(1, hi.t - lo.t); }
    const interp = lo ? lo.x + f * (hi.x - lo.x) : 0.5; const lane = (y: number, x: number, col: string, label: string) => { ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(w - 10, y); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(10 + x * (w - 20), y, 9, 0, 7); ctx.fill(); text(ctx, label, 10, y - 16, c.mut, 12); };
    lane(h * 0.22, latest, c.a2, "newest packet only"); lane(h * 0.5, interp, c.a1, "interpolated, " + delay + " ms behind");
    const y0 = h * 0.68, span = 2000; ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(10, y0); ctx.lineTo(w - 10, y0); ctx.stroke();
    const X = (t: number) => 10 + ((t - (now - span)) / span) * (w - 20);
    for (const s of arrivals()) { if (s.t < now - span || s.t > now) continue; ctx.fillStyle = s.lost ? c.a2 : s.at <= now ? c.ink : c.mut; ctx.fillRect(X(s.t) - 2, y0 - 8, 4, 16); }
    ctx.strokeStyle = c.a1; ctx.beginPath(); ctx.moveTo(X(rt), y0 - 16); ctx.lineTo(X(rt), y0 + 16); ctx.stroke();
    text(ctx, "snapshots (orange: lost); blue line: render time", 10, y0 + 32, c.mut, 12); text(ctx, "blend " + f.toFixed(2) + " between two buffered snapshots", 10, h - 12, c.mut, 12); },
    extra(bar, refresh) { slider(bar, "delay ms", 0, 400, 25, delay, (v) => { delay = v; refresh(); }); slider(bar, "loss", 0, 0.5, 0.05, loss, (v) => { loss = v; refresh(); }); } };
  return run(el, d, animated);
};
