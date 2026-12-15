import { define, backdrop, tag, vignette, pal, pixels, rrect, type RGB } from "../../../packages/visuals/src/kit.ts";
// Histogram auto exposure as in Bevy's auto_exposure.wesl, ported to TypeScript: a procedural HDR scene (a dark cave
// mouth opening onto a sunlit valley, luminance in cd/m2) is binned into 128 EV100 bins over -8..20, averaged between the
// 10th and 90th percentiles, and exposed so that average lands at 1.0. The left panel uses the plain mean luminance
// instead, which the sun and sky pull far too dark; the right panel uses the histogram result. Below, the histogram.
const BIN = 128, MIN = -8, RANGE = 28, LOG2S = Math.log2(1.2);
const toBin = (ev: number) => Math.trunc(Math.min(Math.max(((ev - MIN) / RANGE) * (BIN - 2) + 1, 0), BIN - 1));
const binPos = (i: number) => Math.min(Math.max((i - 0.5) / (BIN - 2), 0), 1);
export function meter(hist: number[], low = 0.1, high = 0.9) { const sum = hist.reduce((a, b) => a + b, 0); const fi = Math.trunc(sum * low), li = Math.trunc(sum * high); let prev = fi, run = 0, n = 0, s = 0; for (let i = 0; i < BIN; i++) { run += hist[i]; const c = Math.min(Math.max(run, fi), li); s += (c - prev) * binPos(i); n += c - prev; prev = c; } return n ? (s / n) * RANGE + MIN : MIN; }
export function scene(u: number, v: number): RGB { const cx = u - 0.55, cy = v - 0.48; const mouth = Math.hypot(cx * 1.2, cy * 1.6) < 0.26;
  if (!mouth) { const rock = 0.15 + 0.35 * Math.abs(Math.sin(u * 40 + Math.sin(v * 25) * 2)) * (0.5 + 0.5 * v); return [rock * 1.05, rock * 0.95, rock * 0.85]; }
  const hor = 0.5 + 0.04 * Math.sin(u * 30); if (v < hor) { const sun = 60000 * Math.exp(-(((u - 0.62) / 0.025) ** 2 + ((v - 0.36) / 0.03) ** 2)); const sky = 3000 + 5000 * (hor - v) * 4; return [sky * 0.6 + sun, sky * 0.8 + sun, sky * 1.2 + sun * 0.9]; }
  const g = 900 + 700 * Math.sin(u * 70) * Math.sin(v * 50); return [g * 0.6, g * 0.9, g * 0.4]; }
const lum = (c: RGB) => 0.2125 * c[0] + 0.7154 * c[1] + 0.0721 * c[2];
export default define<{ hist: number[]; evHist: number; evMean: number }>({ domain: "rendering", seed: 3, params: { bins: 128, range: "-8..20 EV100", filter: "10..90%" }, illustrative: true, animated: false,
  alt: "Two copies of the same high dynamic range scene side by side: a rocky cave wall around an opening onto a bright sky with a sun and a green valley. On the left, exposed from the plain mean brightness, the cave wall is almost black and only the sky is visible. On the right, exposed from the histogram average with the darkest and brightest tenth of pixels ignored, the rock texture is clearly visible while the sky and sun blow out to white. Below, a bar histogram of brightness in EV100 with a tall group of bars for the cave and a smaller group for the sky, and the metered average marked between them.",
  setup: () => { const hist = new Array(BIN).fill(0); let sum = 0, n = 0; for (let y = 0; y < 90; y++) for (let x = 0; x < 160; x++) { const L = lum(scene((x + 0.5) / 160, (y + 0.5) / 90)); hist[toBin(Math.log2(L) + 3)]++; sum += L; n++; }
    return { hist, evHist: meter(hist) - 3 - LOG2S, evMean: Math.log2(sum / n) + 3 - 3 - LOG2S }; },
  draw(g, s) { backdrop(g, "rendering", false); const p = pal("rendering"); const { ctx } = g;
    const panel = (x: number, ev: number, label: string) => { const k = Math.pow(2, -ev) / 1.2; pixels(g, x, 40, 296, 166, (u, v, o) => { const c = scene(u, v); for (let i = 0; i < 3; i++) { const L = c[i] * k; o[i] = Math.pow(L / (1 + L), 1 / 2.2); } }, 0.7); ctx.strokeStyle = "rgba(255,255,255,0.15)"; rrect(ctx, x, 40, 296, 166, 6); ctx.stroke(); tag(g, label, x + 148, 222, { align: "center", size: 10, maxW: 290 }); };
    panel(16, s.evMean, "plain mean: " + (s.evMean + 3 + LOG2S).toFixed(1) + " EV100, cave lost"); panel(328, s.evHist, "histogram 10-90%: " + (s.evHist + 3 + LOG2S).toFixed(1) + " EV100");
    const mx = Math.max(...s.hist), bx = 40, bw = 560 / BIN, by = 330; for (let i = 0; i < BIN; i++) { const h = (s.hist[i] / mx) * 80; ctx.fillStyle = p.a; ctx.globalAlpha = 0.85; ctx.fillRect(bx + i * bw, by - h, bw - 0.8, h); } ctx.globalAlpha = 1;
    const X = (e: number) => bx + ((e - MIN) / RANGE) * 560; ctx.fillStyle = "#ffb454"; ctx.fillRect(X(s.evHist + 3 + LOG2S) - 1, by - 86, 2, 86); ctx.fillStyle = "#ff6b6b"; ctx.fillRect(X(s.evMean + 3 + LOG2S) - 1, by - 86, 2, 86);
    tag(g, "histogram average", X(s.evHist + 3 + LOG2S) - 4, by + 12, { size: 9, align: "right", color: "#ffb454" }); tag(g, "plain mean", X(s.evMean + 3 + LOG2S) + 4, by + 12, { size: 9, color: "#ff6b6b" });
    tag(g, "-8", bx, by + 12, { size: 9 }); tag(g, "20 EV100", bx + 560, by + 12, { size: 9, align: "right" });
    vignette(g, 0.2); tag(g, "Histogram auto exposure: meter log brightness, ignore the extremes", 16, 16, { maxW: 600, color: p.glow }); } });
