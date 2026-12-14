import { define, backdrop, vignette, tag, pal, css, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// 2D stand-in for BVH CSG: two overlapping polygons. Their boundary edges are split where they cross, each piece is
// classified as inside or outside the other shape by a ray cast, and the operation keeps or drops pieces:
// union keeps outside pieces, intersection keeps inside pieces, subtraction keeps A's outside and B's inside (flipped).
type P = [number, number];
function circle(cx: number, cy: number, r: number, n: number, rot = 0): P[] { return Array.from({ length: n }, (_, i) => { const a = rot + i / n * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as P; }); }
function box(cx: number, cy: number, w: number, h: number, rot: number): P[] { const c = Math.cos(rot), s = Math.sin(rot); return ([[-w, -h], [w, -h], [w, h], [-w, h]] as P[]).map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c] as P); }
function inside(pt: P, poly: P[]) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) c = !c; } return c; }
function segInt(a: P, b: P, c: P, d: P): number | null { const r: P = [b[0] - a[0], b[1] - a[1]], s: P = [d[0] - c[0], d[1] - c[1]]; const den = r[0] * s[1] - r[1] * s[0]; if (Math.abs(den) < 1e-9) return null; const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den; return t > 1e-6 && t < 1 - 1e-6 && u > 1e-6 && u < 1 - 1e-6 ? t : null; }
type Piece = { a: P; b: P; inside: boolean };
function split(src: P[], other: P[]): Piece[] { const out: Piece[] = []; for (let i = 0; i < src.length; i++) { const a = src[i], b = src[(i + 1) % src.length]; const ts = [0, 1]; for (let j = 0; j < other.length; j++) { const t = segInt(a, b, other[j], other[(j + 1) % other.length]); if (t !== null) ts.push(t); } ts.sort((x, y) => x - y);
  for (let k = 0; k < ts.length - 1; k++) { const t0 = ts[k], t1 = ts[k + 1]; const p0: P = [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0], p1: P = [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1]; const m: P = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2]; out.push({ a: p0, b: p1, inside: inside(m, other) }); } } return out; }
const A = circle(0, 0, 1, 40), B = box(0.55, 0.35, 0.85, 0.6, 0.35);
const pa = split(A, B), pb = split(B, A);
export default define<{ pa: Piece[]; pb: Piece[] }>({ domain: "geometry", seed: 2, params: { aEdges: A.length, bEdges: B.length, aPieces: pa.length, bPieces: pb.length }, illustrative: true, animated: true, seconds: 12,
  alt: "Four panels showing a circle and a rotated box that overlap. The first panel shows both outlines split into pieces at their crossing points, with inside pieces marked differently from outside pieces. The other three panels show the kept pieces for union, intersection and subtraction, drawn as solid outlines of the resulting shape.",
  setup: () => ({ pa, pb }),
  draw(g, s) { backdrop(g, "geometry", false); const { ctx } = g; const p = pal("geometry"); const phase = Math.floor(g.t * 4) % 4; const pw = 150, y0 = 80, ph = 200;
    const ops = ["split and classify", "union", "intersection", "subtraction"];
    for (let i = 0; i < 4; i++) { const x0 = 12 + i * 156; const cx = x0 + pw / 2, cy = y0 + ph / 2 + 6, sc = 52; const X = (q: P) => cx + q[0] * sc, Y = (q: P) => cy - q[1] * sc;
      const draw = (pc: Piece, col: string, w: number, dash = false) => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; if (dash) ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(X(pc.a), Y(pc.a)); ctx.lineTo(X(pc.b), Y(pc.b)); ctx.stroke(); ctx.restore(); };
      if (i === 0) { for (const pc of s.pa) draw(pc, pc.inside ? css(p.B, 0.95) : css(p.A, 0.95), 2.5, pc.inside); for (const pc of s.pb) draw(pc, pc.inside ? css(p.B, 0.95) : css(p.GL, 0.95), 2.5, pc.inside); }
      else { const keepA = (pc: Piece) => i === 1 ? !pc.inside : i === 2 ? pc.inside : !pc.inside; const keepB = (pc: Piece) => i === 1 ? !pc.inside : i === 2 ? pc.inside : pc.inside;
        for (const pc of s.pa) draw(pc, keepA(pc) ? INK : "rgba(255,255,255,0.08)", keepA(pc) ? 2.5 : 1); for (const pc of s.pb) draw(pc, keepB(pc) ? INK : "rgba(255,255,255,0.08)", keepB(pc) ? 2.5 : 1); }
      tag(g, ops[i], x0 + pw / 2, y0 + ph + 26, { align: "center", size: 10, color: i === phase ? INK : MUTED });
      if (i === phase) { ctx.strokeStyle = css(p.A, 0.5); ctx.lineWidth = 1; ctx.strokeRect(x0, y0 - 10, pw, ph + 20); } }
    tag(g, "dashed = piece lies inside the other shape", 16, H - 14, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Mesh booleans: split at intersections, classify pieces, keep by operation", 16, 24, { maxW: 560, color: INK }); } });
import { H } from "../../../packages/visuals/src/kit.ts";
