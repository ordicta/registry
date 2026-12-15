import { define, backdrop, tag, vignette, pal, glowLine, dot, W } from "../../../packages/visuals/src/kit.ts";
// miniaudio's spatializer maths (OpenAL-style): inverse, linear and exponential clamped distance models, a source cone
// (inner 90, outer 240 degrees, outer gain 0.3) and the Doppler ratio (c - f vls) / (c - f vss), c = 343.3, f = 1.
// A car with its horn facing forward passes a listener 14 m from the road. Top: gain over the pass for the three models
// (min 4 m, max 120 m, rolloff 1). Bottom: pitch ratio over the pass at 15, 30 and 60 m/s.
type V = [number, number];
const att = (m: number, d: number) => { const mn = 4, mx = 120, dc = Math.min(mx, Math.max(mn, d)); return m === 0 ? mn / (mn + (dc - mn)) : m === 1 ? 1 - (dc - mn) / (mx - mn) : Math.pow(dc / mn, -1); };
const cone = (dd: number) => { const ci = Math.cos(Math.PI / 4), co = Math.cos((120 * Math.PI) / 180); return dd > ci ? 1 : dd > co ? 0.3 + 0.7 * ((dd - co) / (ci - co)) : 0.3; };
const dop = (sl: V, vs: V) => { const l = Math.hypot(sl[0], sl[1]); if (!l) return 1; const vss = Math.min((sl[0] * vs[0] + sl[1] * vs[1]) / l, 343.3); return 343.3 / (343.3 - vss); };
export default define<null>({ domain: "audio", seed: 5, params: { listenerOffset: 14, road: 200, minDistance: 4, maxDistance: 120, rolloff: 1, speeds: "15, 30, 60" }, illustrative: false, animated: false,
  alt: "Two charts of a car with a forward-facing horn passing a listener 14 metres from the road. The top chart plots volume against the car's position for three distance models: linear forms a broad tent, while inverse and exponential, identical at these settings, give one line with a small peak of about 0.29 as the car passes; all drop more steeply after the car has passed, where the listener is behind the horn's cone. The bottom chart plots the Doppler pitch ratio for 15, 30 and 60 metres per second: each starts above 1, swings through 1 as the car passes, and ends below 1, with the faster car swinging further.",
  setup: () => null,
  draw(g) { backdrop(g, "audio"); const p = pal("audio"); const { ctx } = g; const X = (x: number) => 40 + ((x + 100) / 200) * (W - 80);
    const top = 50, th = 120, bot = 210, bh = 110; const pos = (n: number) => -100 + (n / 200) * 200;
    ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.strokeRect(40, top, W - 80, th); ctx.strokeRect(40, bot, W - 80, bh); ctx.beginPath(); ctx.moveTo(X(0), top); ctx.lineTo(X(0), bot + bh); ctx.stroke();
    const cols = [p.glow, p.a, p.b]; ["inverse", "linear", "exponential"].forEach((name, m) => { const pts: [number, number][] = []; for (let n = 0; n <= 200; n++) { const x = pos(n), rel: V = [x, 14], d = Math.hypot(x, 14); pts.push([X(x), top + th - att(m, d) * cone(-x / d) * th]); } glowLine(ctx, pts, cols[m], m === 2 ? 1.4 : 2.2, 6); tag(g, name, 48 + m * 96, top + 12, { color: cols[m], size: 9 }); });
    const lo = 343.3 / (343.3 + 60), hi = 343.3 / (343.3 - 60), Y = (r: number) => bot + bh - ((r - lo) / (hi - lo)) * bh; ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(40, Y(1)); ctx.lineTo(W - 40, Y(1)); ctx.stroke(); ctx.setLineDash([]);
    [15, 30, 60].forEach((v, i) => { const pts: [number, number][] = []; for (let n = 0; n <= 200; n++) { const x = pos(n); pts.push([X(x), Y(dop([-x, 14], [v, 0]))]); } glowLine(ctx, pts, cols[i], 2, 6); tag(g, v + " m/s: " + dop([100, 14], [v, 0]).toFixed(3) + " -> " + dop([-100, 14], [v, 0]).toFixed(3), W - 44, bot + 14 + i * 18, { align: "right", size: 9, color: cols[i] }); });
    dot(ctx, X(0), top + th + 18, 5, p.glow, 8); tag(g, "listener 14 m from the road at the middle", X(0) + 10, top + th + 18, { size: 9 });
    tag(g, "volume (x horn cone)", 48, top + th - 10, { size: 9 }); tag(g, "pitch ratio", 48, bot + bh - 10, { size: 9 }); tag(g, "car approaching  ->  passing  ->  receding", W / 2, 340, { align: "center", size: 10 });
    vignette(g, 0.15); tag(g, "Distance models, a horn cone and Doppler pitch as a car passes", 16, 16, { maxW: 600, color: p.glow }); } });
