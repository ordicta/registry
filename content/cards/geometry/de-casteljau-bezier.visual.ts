import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// De Casteljau's algorithm as paper.js unrolls it in subdivideCurve (src/values/curve.ts, MIT). One cubic curve with its control
// polygon and the three levels of blends at t = 0.35; the two halves the split returns are drawn in different colours.
type P = [number, number];
type S = Record<string, never>;
function split(v: P[], t: number): [P[], P[], P[][]] { const u = 1 - t, l = (a: P, b: P): P => [u * a[0] + t * b[0], u * a[1] + t * b[1]]; const a = l(v[0], v[1]), b = l(v[1], v[2]), c = l(v[2], v[3]), d = l(a, b), e = l(b, c), p = l(d, e); return [[v[0], a, d, p], [p, e, c, v[3]], [[a, b, c], [d, e], [p]]]; }
export default define<S>({ domain: "geometry", seed: 1, params: { t: 0.35 }, illustrative: false, animated: false,
  alt: "A smooth arch-shaped cubic curve spans the frame, with four control points joined by a faint grey polygon. At t = 0.35, three orange points sit on the control edges, joined by two orange segments; two purple points sit on those, joined by one purple segment; and a bright white point on that segment lies exactly on the curve. The curve is drawn in two colours, pink up to the white point and orange after it, showing the two halves the split produces.",
  setup: () => ({}),
  draw(g) { backdrop(g, "geometry", true); const p = pal("geometry"); const { ctx } = g; const V: P[] = [[70, 310], [150, 70], [470, 60], [580, 300]]; const [L, R, lv] = split(V, 0.35);
    const curve = (v: P[], col: string, lw: number) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= 80; i++) { const q = split(v, i / 80)[0][3]; if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); } ctx.stroke(); };
    const poly = (pts: P[], col: string, lw: number) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke(); };
    const dot = (q: P, col: string, r: number) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, Math.PI * 2); ctx.fill(); };
    poly(V, "rgba(234,241,248,0.3)", 1.2); curve(L, p.glow, 4); curve(R, "#ffb454", 4); poly(lv[0], "#ffb454", 1.4); poly(lv[1], "#b89cff", 1.4);
    V.forEach((q, i) => { dot(q, "#eaf1f8", 5); tag(g, "P" + i, q[0] + (i < 2 ? -26 : 10), q[1] - 6, { size: 11 }); }); lv[0].forEach((q) => dot(q, "#ffb454", 4)); lv[1].forEach((q) => dot(q, "#b89cff", 4)); dot(lv[2][0], "#ffffff", 7);
    vignette(g, 0.2); tag(g, "De Casteljau at t = 0.35: three rounds of blending", 16, 18, { maxW: 440, color: p.glow }); tag(g, "pink: left half   orange: right half", 624, 344, { align: "right", size: 10 }); } });
