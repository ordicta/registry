import { define, backdrop, tag, pal, dot, glowLine, rrect, clamp, mix, rng, pixels, noise2, fbm } from "../../../packages/visuals/src/kit.ts";
// Probe-wave buoyancy, run for real: a seeded set of long swell components (deep-water dispersion) is summed along a 1D
// cross-section of the sea. Three hulls of different size ride it with floatAt-style sums: each amplitude is divided by
// 1 + (k r)^2, so the small buoy follows short waves while the big ship only feels the long swell. Pitch comes from the slope.
type P = { k: number; a: number; ph: number; w: number };
function probes() { const r = rng(5); const out: P[] = []; for (let i = 0; i < 14; i++) { const k = 0.08 + r() * 1.7; out.push({ k, a: (0.9 / (k * 6 + 1)) * (0.5 + r()), ph: r() * 6.283, w: Math.sqrt(9.81 * k + 0.000074 * k * k * k) }); } return out; }
const floatAt = (P: P[], x: number, t: number, rad: number) => { let y = 0, s = 0; for (const m of P) { const ang = m.k * x + m.ph - t * m.w; const amp = m.a / (1 + (m.k * rad) ** 2); y += amp * Math.cos(ang); s += -amp * Math.sin(ang) * m.k; } return { y, s }; };
export default define<{ P: P[] }>({ domain: "physics", seed: 5, params: { probes: 14, kMax: 1.8, radii: "0.3, 2, 7" }, illustrative: false, animated: true, seconds: 12, stillAt: 0.3,
  alt: "A side view of a sea surface built from fourteen swell waves, rolling from left to right. Three floating objects ride it: a small buoy that bobs on every short wave, a medium boat that follows the medium waves, and a long ship that rises and tilts only with the longest swell. Small labels show each object's size and its damped wave response.",
  setup() { return { P: probes() }; },
  draw(g, S) { backdrop(g, "physics", false); const { ctx } = g; const p = pal("physics"); const t = g.t * 24; const sx = 640 / 60, y0 = 210, ys = 34;
    const pts: [number, number][] = []; for (let px = 0; px <= 640; px += 3) pts.push([px, y0 - floatAt(S.P, px / sx, t, 0).y * ys]);
    ctx.fillStyle = "#14476b"; ctx.beginPath(); ctx.moveTo(0, 360); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(640, 360); ctx.fill(); glowLine(ctx, pts, p.glow, 1.5, 6);
    const hulls = [{ x: 9, r: 0.3, w: 8, h: 8, c: "#ff6b6b", n: "buoy r 0.3" }, { x: 27, r: 2, w: 40, h: 12, c: "#ffd36b", n: "boat r 2" }, { x: 47, r: 7, w: 120, h: 18, c: "#e6edf3", n: "ship r 7" }];
    for (const H of hulls) { const q = floatAt(S.P, H.x, t, H.r); const X = H.x * sx, Y = y0 - q.y * ys; ctx.save(); ctx.translate(X, Y); ctx.rotate(-Math.atan(q.s * ys / sx)); ctx.fillStyle = H.c; rrect(ctx, -H.w / 2, -H.h * 0.7, H.w, H.h, 3); ctx.fill(); ctx.restore(); tag(g, H.n, X, Y - 40, { size: 9, align: "center" }); }
    tag(g, "each hull sums the same probe waves, damped by 1 + (k r)^2", 18, 22, { maxW: 520 }); } });
