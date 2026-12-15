import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Minkowski portal refinement in 2D after libccd (src/mpr.c, BSD-3-Clause), the same steps as the card's demo: an inside point v0 of the
// Minkowski difference, a portal segment crossed by the ray from v0 to the origin, and support points that replace one portal end at a time.
type P = [number, number];
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1], sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]], cr = (a: P, b: P) => a[0] * b[1] - a[1] * b[0];
const nrm = (a: P): P => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; }, perp = (a: P): P => [-a[1], a[0]];
const supp = (pts: P[], d: P) => pts.reduce((b, p) => (dot(p, d) > dot(b, d) ? p : b), pts[0]);
function hull(pts: P[]): P[] { const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const lo: P[] = [], up: P[] = []; for (const q of p) { while (lo.length > 1 && cr(sub(lo[lo.length - 1], lo[lo.length - 2]), sub(q, lo[lo.length - 2])) <= 0) lo.pop(); lo.push(q); } for (const q of p.reverse()) { while (up.length > 1 && cr(sub(up[up.length - 1], up[up.length - 2]), sub(q, up[up.length - 2])) <= 0) up.pop(); up.push(q); } return lo.slice(0, -1).concat(up.slice(0, -1)); }
function mpr(A: P[], B: P[], cA: P, cB: P) { const S = (d: P): P => sub(supp(A, d), supp(B, [-d[0], -d[1]])); const steps: [P, P, string][] = []; const v0 = sub(cA, cB); const o = nrm([-v0[0], -v0[1]]);
  let v1 = S(o); let d = nrm(perp(sub(v1, v0))); if (dot(d, o) < 0) d = [-d[0], -d[1]]; let v2 = S(d);
  const pn = (): P => { let n = nrm(perp(sub(v2, v1))); if (dot(n, sub(v1, v0)) < 0) n = [-n[0], -n[1]]; return n; };
  const swap = (v3: P) => { if (Math.sign(cr(sub(v3, v0), [-v0[0], -v0[1]])) === Math.sign(cr(sub(v3, v0), sub(v1, v0)))) v2 = v3; else v1 = v3; };
  steps.push([v1, v2, "discover"]); for (let i = 0; i < 20 && dot(pn(), v1) < 0; i++) { const v3 = S(pn()); if (dot(sub(v3, v1), pn()) <= 1e-4) break; swap(v3); steps.push([v1, v2, "refine"]); }
  for (let i = 0; i < 20; i++) { const n = pn(); const v3 = S(n); if (dot(sub(v3, v1), n) <= 1e-4) break; swap(v3); steps.push([v1, v2, "depth"]); }
  return { v0, steps, depth: dot(v1, pn()), n: pn() }; }
type St = { A: P[]; B: P[]; cB: P };
export default define<St>({ domain: "physics", seed: 4, params: { a_sides: 6, b: "box 1.6 x 0.9", b_offset: "1.15, 0.55" }, illustrative: true, animated: false,
  alt: "Left, a blue hexagon and a purple box that overlap at the hexagon's upper right, with a short orange arrow showing how far the box must move to separate. Right, their Minkowski difference drawn as a large grey convex outline with a white cross at the origin inside it, the inside point v0 joined to the origin by a dashed line, a faint orange segment for the first portal and a bright blue final portal on the boundary just beyond the origin, labelled with the depth, 0.58.",
  setup: () => { const A: P[] = Array.from({ length: 6 }, (_, i) => [Math.cos((i / 6) * Math.PI * 2 + 0.3) * 1.1, Math.sin((i / 6) * Math.PI * 2 + 0.3) * 0.9] as P); const an = 0.5; const cB: P = [1.15, 0.55];
    const B: P[] = [[-0.8, -0.45], [0.8, -0.45], [0.8, 0.45], [-0.8, 0.45]].map(([x, y]) => [x * Math.cos(an) - y * Math.sin(an) + cB[0], x * Math.sin(an) + y * Math.cos(an) + cB[1]] as P); return { A, B, cB }; },
  draw(g, s) { backdrop(g, "physics", true); const p = pal("physics"); const { ctx } = g; const r = mpr(s.A, s.B, [0, 0], s.cB); const sc = 62;
    const L = (q: P): P => [170 + q[0] * sc, 200 - q[1] * sc], R = (q: P): P => [470 + q[0] * 50, 200 - q[1] * 50];
    const poly = (pts: P[], f: (q: P) => P, fill: string, stroke: string, lw = 2) => { ctx.beginPath(); pts.forEach((q, i) => { const z = f(q); if (i) ctx.lineTo(z[0], z[1]); else ctx.moveTo(z[0], z[1]); }); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); };
    poly(s.A, L, "rgba(92,200,255,0.22)", "#5cc8ff"); poly(s.B, L, "rgba(154,124,255,0.25)", "#9a7cff");
    const q = L(s.cB); ctx.strokeStyle = "#ffb454"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] + r.n[0] * r.depth * sc, q[1] - r.n[1] * r.depth * sc); ctx.stroke();
    const md = hull(s.A.flatMap((a) => s.B.map((b) => sub(a, b)))); poly(md, R, "rgba(255,255,255,0.06)", "rgba(220,230,240,0.55)", 1.5);
    const o = R([0, 0]), v0 = R(r.v0); ctx.setLineDash([5, 4]); ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(v0[0], v0[1]); ctx.lineTo(o[0], o[1]); ctx.stroke(); ctx.setLineDash([]);
    r.steps.forEach(([a, b, ph], i) => { const A = R(a), B = R(b), last = i === r.steps.length - 1; ctx.strokeStyle = ph === "depth" ? "#5cc8ff" : "#ffb454"; ctx.globalAlpha = last ? 1 : 0.35; ctx.lineWidth = last ? 3.5 : 2; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); ctx.globalAlpha = 1; });
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(o[0] - 7, o[1]); ctx.lineTo(o[0] + 7, o[1]); ctx.moveTo(o[0], o[1] - 7); ctx.lineTo(o[0], o[1] + 7); ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(v0[0], v0[1], 4, 0, 7); ctx.fill();
    tag(g, "A and B overlap", 170, 330, { align: "center", color: p.glow }); tag(g, "A - B: portal stops past the origin, depth " + r.depth.toFixed(2), 470, 330, { align: "center", maxW: 300 }); tag(g, "v0", v0[0] + 10, v0[1] - 12, { size: 10 });
    vignette(g, 0.1); tag(g, "Minkowski portal refinement", 16, 30, { maxW: 610, color: p.glow }); } });
