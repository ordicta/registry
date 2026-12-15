import { run, C, text, slider, type Demo } from "./kit.ts";
// EPA in 2D, the same loop as Jolt's EPAPenetrationDepth (MIT) with a polygon in place of the 3D hull: start from a
// GJK simplex that encloses the origin, repeatedly take the polytope edge closest to the origin, ask the Minkowski
// difference A - B for its support point along that edge's normal, and stop when the new point is no further out than
// the edge (within a tolerance). That edge's normal and distance are the penetration axis and depth.
type V = [number, number];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1], sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const far = (pts: V[], d: V) => pts.reduce((m, p) => (dot(p, d) > dot(m, d) ? p : m), pts[0]);
export const support = (A: V[], B: V[], d: V): V => sub(far(A, d), far(B, [-d[0], -d[1]]));
const perpTo = (a: V, b: V, toward: V): V => { const e = sub(b, a); let n: V = [-e[1], e[0]]; if (dot(n, toward) < 0) n = [-n[0], -n[1]]; return n; };
export function gjk(A: V[], B: V[]): V[] | null { let d: V = [1, 0.3]; const s: V[] = [support(A, B, d)]; d = [-s[0][0], -s[0][1]];
  for (let it = 0; it < 32; it++) { const p = support(A, B, d); if (dot(p, d) <= 0) return null; s.push(p);
    if (s.length === 2) { const [b, a] = s; d = perpTo(a, b, [-a[0], -a[1]]); if (dot(d, d) < 1e-12) d = [-(b[1] - a[1]), b[0] - a[0]]; continue; }
    const [c, b, a] = s, ao: V = [-a[0], -a[1]]; const nab = perpTo(a, b, sub(a, c)), nac = perpTo(a, c, sub(a, b)); // outward normals of edges ab and ac
    if (dot(nab, ao) > 0) { s.splice(0, 1); d = nab; } else if (dot(nac, ao) > 0) { s.splice(1, 1); d = nac; } else return s; }
  return null; }
export function epa(A: V[], B: V[], simplex: V[], tol = 1e-4) { const poly = simplex.slice(); const cross = (o: V, a: V, b: V) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); if (cross(poly[0], poly[1], poly[2]) < 0) poly.reverse(); const hist: V[][] = [poly.slice()];
  for (let it = 0; it < 64; it++) { let best = -1, bd = Infinity, bn: V = [0, 0]; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], e = sub(b, a); const l = Math.hypot(e[0], e[1]) || 1e-9; const n: V = [e[1] / l, -e[0] / l]; const dd = dot(n, a); if (dd < bd) { bd = dd; best = i; bn = n; } }
    const p = support(A, B, bn); if (dot(p, bn) - bd < tol) return { n: bn, depth: bd, hist, iters: it }; poly.splice(best + 1, 0, p); hist.push(poly.slice()); }
  return { n: [0, 0] as V, depth: 0, hist, iters: 64 }; }
const ngon = (cx: number, cy: number, r: number, n: number, rot: number): V[] => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(rot + (i * 2 * Math.PI) / n), cy + r * Math.sin(rot + (i * 2 * Math.PI) / n)] as V);
export default (el: HTMLElement, animated: boolean) => {
  let sides = 5;
  const d: Demo = { frames: 480, fps: 30, aspect: 0.62, caption: "EPA in 2D: shape B orbits through A; when they overlap, the polytope grows towards the closest edge of A - B to find the push-out direction and depth",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const t = (k / 480) * Math.PI * 2;
      const A = ngon(0, 0, 1, 6, 0.2), B = ngon(1.3 * Math.cos(t), 0.7 * Math.sin(t), 0.75, sides, t * 1.5);
      const sc = Math.min(w / 2, h) / 3.6, L: V = [w * 0.27, h * 0.55], R: V = [w * 0.75, h * 0.55]; const P = (o: V, p: V, z = 1): [number, number] => [o[0] + p[0] * sc * z, o[1] - p[1] * sc * z];
      const poly = (o: V, pts: V[], stroke: string, fill: string | null, z = 1, lw = 2) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...P(o, p, z)) : ctx.moveTo(...P(o, p, z)))); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); };
      poly(L, A, c.a2, null); poly(L, B, c.a1, null);
      const md: V[] = []; for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; md.push(support(A, B, [Math.cos(a), Math.sin(a)])); } const z = 0.62; poly(R, md, c.line, null, z);
      ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(...P(R, [0, 0], z), 3, 0, 7); ctx.fill();
      const s = gjk(A, B); if (!s) { text(ctx, "apart: GJK finds no overlap, EPA does not run", 8, 16, c.mut, 11); text(ctx, "A and B", 8, h - 8, c.mut, 11); text(ctx, "A - B and origin", w - 8, h - 8, c.mut, 11, "right"); return; }
      const r = epa(A, B, s); r.hist.forEach((hp, i) => { ctx.globalAlpha = 0.25 + 0.75 * ((i + 1) / r.hist.length); poly(R, hp, c.a3, i === r.hist.length - 1 ? "rgba(154,124,255,0.12)" : null, z, 1.5); }); ctx.globalAlpha = 1;
      const pen: V = [r.n[0] * r.depth, r.n[1] * r.depth]; ctx.strokeStyle = c.a2; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(...P(R, [0, 0], z)); ctx.lineTo(...P(R, pen, z)); ctx.stroke();
      ctx.setLineDash([5, 4]); poly(L, B.map((p) => [p[0] + pen[0], p[1] + pen[1]] as V), c.a1, null, 1, 1.5); ctx.setLineDash([]);
      text(ctx, "depth " + r.depth.toFixed(3) + ", " + r.iters + " expansions, " + r.hist[r.hist.length - 1].length + " points", 8, 16, c.ink, 11);
      text(ctx, "dashed: B pushed out", 8, h - 8, c.mut, 11); text(ctx, "A - B and origin", w - 8, h - 8, c.mut, 11, "right"); },
    extra(bar, refresh) { slider(bar, "B sides", 3, 12, 1, sides, (x) => { sides = x; refresh(); }); } };
  return run(el, d, animated);
};
