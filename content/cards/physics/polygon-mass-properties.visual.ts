import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Polygon mass properties run for real with the fan method of Box2D's b2ComputePolygonMass (geometry.c, MIT): area,
// centroid and rotational inertia from fan triangles about the first vertex, shifted to the centre of mass. Three shapes
// with density 1 are each struck at one corner by the same upward blow (J = 1); each then moves with v = J / m and
// spins with w = (r x J) / I. Ten snapshots over 1.2 s show the centre of mass travelling straight while the body turns.
type P = [number, number];
type Body = { V: P[]; m: number; c: P; I: number; v: P; w: number };
function mass(V: P[]) { const r = V[0]; let A = 0, cx = 0, cy = 0, I = 0; for (let i = 1; i < V.length - 1; i++) { const e1 = [V[i][0] - r[0], V[i][1] - r[1]], e2 = [V[i + 1][0] - r[0], V[i + 1][1] - r[1]]; const D = e1[0] * e2[1] - e1[1] * e2[0]; A += D / 2; cx += (D / 6) * (e1[0] + e2[0]); cy += (D / 6) * (e1[1] + e2[1]); I += (D / 12) * (e1[0] * e1[0] + e2[0] * e1[0] + e2[0] * e2[0] + e1[1] * e1[1] + e2[1] * e1[1] + e2[1] * e2[1]); }
  cx /= A; cy /= A; return { m: A, c: [cx + r[0], cy + r[1]] as P, I: I - A * (cx * cx + cy * cy) }; }
type S = { bodies: Body[] };
export default define<S>({ domain: "physics", seed: 4, params: { density: 1, impulse: 1, snapshots: 10, seconds: 1.2 }, illustrative: true, animated: false,
  alt: "Three flat shapes, a long bar, an irregular pentagon and a small triangle, each shown as a fan of tinted triangles from one corner with a ring at its centre of mass. Each was struck upwards at its lower right corner by the same blow. Faded copies show where it was at ten moments afterwards: the centre of mass rises in a straight dashed line while the shape turns about it, the light triangle spinning fastest and the heavier pentagon slowest. Labels give each shape's mass and rotational inertia.",
  setup: () => { const shapes: P[][] = [[[-1.4, -0.22], [1.4, -0.22], [1.4, 0.22], [-1.4, 0.22]], [[-0.8, -0.6], [0.7, -0.7], [1.0, 0.3], [0.1, 0.9], [-0.9, 0.4]], [[-0.45, -0.35], [0.55, -0.35], [-0.1, 0.5]]];
    return { bodies: shapes.map((V) => { const M = mass(V); const hit = V[1]; const r = [hit[0] - M.c[0], hit[1] - M.c[1]]; const J: P = [0, 1]; return { V, m: M.m, c: M.c, I: M.I, v: [J[0] / M.m, J[1] / M.m] as P, w: (r[0] * J[1] - r[1] * J[0]) / M.I }; }) }; },
  draw(g, s) { backdrop(g, "physics", true); const p = pal("physics"); const { ctx } = g; const xs = [118, 320, 522], sc = 62, base = 300;
    s.bodies.forEach((b, bi) => { const ox = xs[bi]; const P = (q: P): P => [ox + q[0] * sc, base - q[1] * sc];
      const at = (t: number) => b.V.map((q) => { const a = b.w * t, x = q[0] - b.c[0], y = q[1] - b.c[1]; return [b.c[0] + b.v[0] * t + Math.cos(a) * x - Math.sin(a) * y, b.c[1] + b.v[1] * t + Math.sin(a) * x + Math.cos(a) * y] as P; });
      for (let k = 0; k <= 9; k++) { const t = (k / 9) * 1.2; const W = at(t).map(P); ctx.globalAlpha = k === 0 ? 1 : 0.12 + 0.05 * k; if (k === 0 || k === 9) { for (let i = 1; i < W.length - 1; i++) { ctx.fillStyle = [p.a, p.b, p.glow][i % 3]; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(...W[0]); ctx.lineTo(...W[i]); ctx.lineTo(...W[i + 1]); ctx.closePath(); ctx.fill(); } ctx.globalAlpha = 1; }
        ctx.strokeStyle = k === 0 || k === 9 ? "#ffffff" : p.glow; ctx.lineWidth = k === 0 || k === 9 ? 2 : 1; ctx.beginPath(); W.forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q))); ctx.closePath(); ctx.stroke(); }
      ctx.globalAlpha = 1; const c0 = P(b.c), c1 = P([b.c[0] + b.v[0] * 1.2, b.c[1] + b.v[1] * 1.2]); ctx.setLineDash([5, 4]); ctx.strokeStyle = p.glow; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(...c0); ctx.lineTo(...c1); ctx.stroke(); ctx.setLineDash([]);
      for (const c of [c0, c1]) { ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(c[0], c[1], 6, 0, 7); ctx.stroke(); }
      const h = P(b.V[1]); ctx.strokeStyle = "#ffb454"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(h[0], h[1] + 34); ctx.lineTo(h[0], h[1] + 6); ctx.stroke();
      tag(g, "m " + b.m.toFixed(2) + ", I " + b.I.toFixed(3), ox, 340, { align: "center", size: 11, maxW: 190 }); });
    vignette(g, 0.15); tag(g, "Same blow, different mass and inertia: centre moves straight, body spins", 16, 16, { maxW: 600, color: p.glow }); } });
