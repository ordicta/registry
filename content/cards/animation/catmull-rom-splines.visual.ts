import { define, backdrop, tag, pixels, vignette, glowLine, dot, pal } from "../../../packages/visuals/src/kit.ts";
// Catmull-Rom splines through one set of points, computed with the same port of three.js CatmullRomCurve3.getPoint
// as the demo: uniform (tension 0.5), centripetal and chordal. The third and fourth points are close together, which
// is where the uniform curve overshoots both points and doubles back into a small loop (the inset magnifies that piece
// with equal scale on both axes), while the centripetal and chordal curves run straight between them. White beads are spaced
// by equal distance along the centripetal curve using a 200-step length table, as getSpacedPoints does.
type P = [number, number];
const cubic = (x0: number, x1: number, t0: number, t1: number) => { const c2 = -3 * x0 + 3 * x1 - 2 * t0 - t1, c3 = 2 * x0 - 2 * x1 + t0 + t1; return (t: number) => x0 + t0 * t + c2 * t * t + c3 * t * t * t; };
function crPoint(pts: P[], t: number, type: "uniform" | "centripetal" | "chordal"): P {
  const l = pts.length; const p = (l - 1) * t; let ip = Math.floor(p), wt = p - ip; if (wt === 0 && ip === l - 1) { ip = l - 2; wt = 1; }
  const p1 = pts[ip], p2 = pts[ip + 1]; const p0: P = ip > 0 ? pts[ip - 1] : [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]]; const p3: P = ip + 2 < l ? pts[ip + 2] : [2 * pts[l - 1][0] - pts[l - 2][0], 2 * pts[l - 1][1] - pts[l - 2][1]];
  const out: P = [0, 0];
  if (type === "uniform") { for (let a = 0; a < 2; a++) out[a] = cubic(p1[a], p2[a], 0.5 * (p2[a] - p0[a]), 0.5 * (p3[a] - p1[a]))(wt); return out; }
  const pw = type === "chordal" ? 0.5 : 0.25; const d2 = (a: P, b: P) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  let dt0 = Math.pow(d2(p0, p1), pw), dt1 = Math.pow(d2(p1, p2), pw), dt2 = Math.pow(d2(p2, p3), pw); if (dt1 < 1e-4) dt1 = 1; if (dt0 < 1e-4) dt0 = dt1; if (dt2 < 1e-4) dt2 = dt1;
  for (let a = 0; a < 2; a++) { const x0 = p0[a], x1 = p1[a], x2 = p2[a], x3 = p3[a]; const t1 = ((x1 - x0) / dt0 - (x2 - x0) / (dt0 + dt1) + (x2 - x1) / dt1) * dt1, t2 = ((x2 - x1) / dt1 - (x3 - x1) / (dt1 + dt2) + (x3 - x2) / dt2) * dt1; out[a] = cubic(x1, x2, t1, t2)(wt); }
  return out;
}
// arc-length table like three.js Curve.getLengths (200 divisions), then getUtoTmapping by binary search
function lengths(pts: P[], type: "uniform" | "centripetal" | "chordal", div = 200) { const L = [0]; let last = crPoint(pts, 0, type); for (let i = 1; i <= div; i++) { const c = crPoint(pts, i / div, type); L.push(L[i - 1] + Math.hypot(c[0] - last[0], c[1] - last[1])); last = c; } return L; }
function uToT(L: number[], u: number) { const n = L.length, target = u * L[n - 1]; let lo = 0, hi = n - 1; while (lo <= hi) { const i = Math.floor(lo + (hi - lo) / 2), cmp = L[i] - target; if (cmp < 0) lo = i + 1; else if (cmp > 0) hi = i - 1; else { hi = i; break; } } const i = hi; if (i < 0) return 0; if (L[i] === target) return i / (n - 1); const a = L[i], b = L[i + 1]; return (i + (target - a) / (b - a)) / (n - 1); }
const PTS: P[] = [[0.04, 0.75], [0.24, 0.22], [0.42, 0.4], [0.43, 0.415], [0.6, 0.85], [0.8, 0.6], [0.96, 0.22]];
export default define<null>({ domain: "animation", seed: 1, params: { points: PTS.length, tension: 0.5, beads: 40, length_table: 200 }, illustrative: false, animated: false, stillAt: 0.5,
  alt: "Seven white control points joined by three smooth glowing curves of different colours that all pass through every point. At a glance the curves almost overlap; an inset magnifies the spot where two points sit very close together, and there the orange uniform curve overshoots past them and doubles back in a narrow loop, while the bright blue centripetal and purple chordal curves pass straight between the two points. Small white beads are strung along the blue curve at equal distances apart.",
  setup: () => null,
  draw(g) { backdrop(g, "animation"); const { ctx } = g; const bx = 24, by = 150, bw = 592, bh = 180; const X = (p: P): [number, number] => [bx + p[0] * bw, by + p[1] * bh];
    ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.setLineDash([3, 5]); ctx.beginPath(); PTS.forEach((p, i) => { const [x, y] = X(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.setLineDash([]);
    const N = 400; const curve = (t: "uniform" | "centripetal" | "chordal") => Array.from({ length: N + 1 }, (_, i) => X(crPoint(PTS, i / N, t)));
    glowLine(ctx, curve("chordal"), "#9a7cff", 1.8, 6); glowLine(ctx, curve("uniform"), "#ffb454", 1.8, 6); glowLine(ctx, curve("centripetal"), "#5cc8ff", 3, 12);
    const L = lengths(PTS, "centripetal"); for (let i = 0; i <= 40; i++) { const [x, y] = X(crPoint(PTS, uToT(L, i / 40), "centripetal")); dot(ctx, x, y, 2.2, "#eaf1f8", 4); }
    PTS.forEach((p) => { const [x, y] = X(p); dot(ctx, x, y, 5.5, "#eaf1f8", 8); dot(ctx, x, y, 3, "#06090e"); });
    // inset: the short piece between points 3 and 4, magnified
    const ix = 300, iy = 34, iw = 316, ih = 96, cxp = 0.425, cyp = 0.397, k = 2800; const IX = (p: P): [number, number] => [ix + iw / 2 + (p[0] - cxp) * k, iy + ih / 2 + (p[1] - cyp) * k];
    ctx.save(); ctx.fillStyle = "rgba(6,9,14,0.82)"; ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.fill(); ctx.stroke(); ctx.clip();
    const seg = (t: "uniform" | "centripetal" | "chordal") => Array.from({ length: 121 }, (_, i) => IX(crPoint(PTS, (1.6 + (i / 120) * 1.8) / 6, t)));
    glowLine(ctx, seg("chordal"), "#9a7cff", 1.8, 5); glowLine(ctx, seg("centripetal"), "#5cc8ff", 2.6, 8); glowLine(ctx, seg("uniform"), "#ffb454", 2, 6);
    [PTS[2], PTS[3]].forEach((p) => { const [x, y] = IX(p); dot(ctx, x, y, 5, "#eaf1f8", 6); dot(ctx, x, y, 2.6, "#06090e"); }); ctx.restore();
    const [px, py] = X([cxp, 0.41]); ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(px, py - 8); ctx.lineTo(ix + 20, iy + ih); ctx.stroke(); ctx.setLineDash([]);
    tag(g, "two close points, magnified: uniform loops", ix + iw / 2, iy + ih + 12, { align: "center", size: 10, maxW: iw });
    vignette(g, 0.4); tag(g, "orange uniform, blue centripetal, purple chordal", 16, 22, { maxW: 420 }); tag(g, "white beads: equal distance along the centripetal curve", 320, 344, { align: "center", size: 10, maxW: 600 }); } });
