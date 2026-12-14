import { define, backdrop, tag, pal, css, dot, glowLine, W } from "../../../packages/visuals/src/kit.ts";
// Snapshot interpolation: a remote player moves along a curved path; the server samples it every 100 ms, packets arrive with 40-130 ms latency and 15% are lost. Top lane: draw the newest packet received (steps and freezes). Bottom: render 250 ms behind and blend between the two buffered snapshots either side (Quake III style fraction). Trails show the last 0.9 s; ticks under each lane are the last 3 s of snapshots on a time axis.
const SEND = 100, DELAY = 250, LOSS = 0.15, SPAN = 8000;
export default define({ domain: "networking", seed: 14, params: { sendMs: SEND, delayMs: DELAY, loss: LOSS, latencyMs: "40..130" }, illustrative: false, animated: true, seconds: 8, stillAt: 0.6,
  alt: "Two lanes showing the same remote player moving along a wavy path. In the top lane, drawn from the newest packet only, the dot and its trail move in uneven steps and stall where packets were lost. In the bottom lane, drawn a quarter of a second in the past and blended between buffered snapshots, the dot and its trail follow a smooth curve. Small ticks under each lane mark snapshots, with lost ones in a different colour.",
  setup(R) { const truth = (t: number) => [W / 2 + 250 * Math.sin(t / 520), 0.5 + 0.42 * Math.sin(t / 330)] as [number, number];
    const S = Array.from({ length: SPAN / SEND + 4 }, (_, i) => ({ t: i * SEND, at: i * SEND + 40 + R() * 90, p: truth(i * SEND), lost: R() < LOSS })); return { S, truth }; },
  draw(g, s) { backdrop(g, "networking"); const { ctx } = g; const p = pal("networking"); const now = 600 + g.t * (SPAN - 700);
    const got = (t: number) => s.S.filter((q) => !q.lost && q.at <= t);
    const latest = (t: number) => { const a = got(t); return a.length ? a[a.length - 1].p : s.S[0].p; };
    const interp = (t: number) => { const a = got(t), rt = t - DELAY; for (let i = 0; i < a.length - 1; i++) if (a[i].t <= rt && a[i + 1].t >= rt) { const f = (rt - a[i].t) / (a[i + 1].t - a[i].t); return [a[i].p[0] + f * (a[i + 1].p[0] - a[i].p[0]), a[i].p[1] + f * (a[i + 1].p[1] - a[i].p[1])] as [number, number]; } const held = a.filter((q) => q.t <= rt).pop(); return held ? held.p : a.length ? a[0].p : s.S[0].p; };
    const lane = (y0: number, fn: (t: number) => [number, number], col: string, label: string, lag: number) => { const pts: [number, number][] = []; for (let t = Math.max(0, now - 900); t <= now; t += 16) { const q = fn(t); pts.push([q[0], y0 + q[1] * 110]); }
      glowLine(ctx, pts, col, 2.2, 6); const q = fn(now); dot(ctx, q[0], y0 + q[1] * 110, 7, col, 12);
      for (const sn of s.S) { if (sn.t > now - lag || sn.t < now - 3000) continue; ctx.fillStyle = sn.lost ? p.b : css(p.A, 0.7); ctx.fillRect(40 + ((sn.t - (now - 3000)) / 3000) * (W - 80) - 1.5, y0 + 124, 3, 10); }
      tag(g, label, 12, y0 + 8); };
    lane(36, latest, p.b, "newest packet only: steps and stalls", 0); lane(196, interp, p.glow, "250 ms behind, blended between snapshots: smooth", 0); } });
