import { run, C, text, slider, type Demo } from "./kit.ts";
// Polygon mass properties as Box2D's b2ComputePolygonMass does it (geometry.c, MIT): fan triangles from the first vertex,
// D = cross(e1, e2), area += D / 2, centroid += area x (e1 + e2) / 3, inertia += D / 12 x (ex1^2 + ex1 ex2 + ex2^2 + same
// for y), then mass = density x area, centre = sum / area + r, and the inertia shifted to the centre (minus m |c|^2).
// The first part of the animation builds the fan one triangle at a time; then the body is struck at one corner and
// moves with v = J / m and spins with w = (r x J) / I, so the centre of mass travels in a straight line while the corner
// it was struck at loops around it. Drag the corners to change the shape.
type P = [number, number];
export function polyMass(V: P[], density = 1) { const r = V[0]; let area = 0, cx = 0, cy = 0, I = 0;
  for (let i = 1; i < V.length - 1; i++) { const e1: P = [V[i][0] - r[0], V[i][1] - r[1]], e2: P = [V[i + 1][0] - r[0], V[i + 1][1] - r[1]]; const D = e1[0] * e2[1] - e1[1] * e2[0], ta = 0.5 * D; area += ta; cx += (ta / 3) * (e1[0] + e2[0]); cy += (ta / 3) * (e1[1] + e2[1]);
    I += (0.25 / 3) * D * (e1[0] * e1[0] + e2[0] * e1[0] + e2[0] * e2[0] + e1[1] * e1[1] + e2[1] * e1[1] + e2[1] * e2[1]); }
  const m = density * area; cx /= area; cy /= area; return { mass: m, c: [cx + r[0], cy + r[1]] as P, inertia: density * I - m * (cx * cx + cy * cy) }; }
export default (el: HTMLElement, animated: boolean) => {
  const V: P[] = [[-1.6, -1.0], [1.4, -1.2], [2.0, 0.4], [0.6, 1.4], [-1.2, 1.0]]; let J = 3; const N = 300, BUILD = 90; let drag = -1, geo = { ox: 0, oy: 0, s: 1 };
  const d: Demo = { frames: N, fps: 30, aspect: 0.72, caption: "A polygon's mass, centre of mass and rotational inertia, computed the way Box2D does it. First the shape is split into a fan of triangles from its first vertex, one at a time: each triangle adds its area, its area times its centroid (the dot) and its second moment. Then the body is struck at one corner. It moves off at J / m and spins at (r x J) / I about its centre of mass, so the centre (ring) travels in a straight line while the struck corner loops around it. Drag the corners to change the shape; the slider sets the size of the blow.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = Math.min(w / 9, h / 6.2), ox = w * 0.3, oy = h * 0.5; geo = { ox, oy, s }; const P = (p: P): P => [ox + p[0] * s, oy - p[1] * s];
      const M = polyMass(V); const nTri = V.length - 2; const shown = Math.min(nTri, Math.floor((k / BUILD) * (nTri + 1)));
      const t = Math.max(0, (k - BUILD) / 30); const hit = V[1]; const rv: P = [hit[0] - M.c[0], hit[1] - M.c[1]]; const Jv: P = [0, J]; const vel: P = [Jv[0] / M.mass, Jv[1] / M.mass]; const wv = (rv[0] * Jv[1] - rv[1] * Jv[0]) / M.inertia;
      const xf = (p: P, tt: number): P => { const a = wv * tt, ca = Math.cos(a), sa = Math.sin(a), x = p[0] - M.c[0], y = p[1] - M.c[1]; return [M.c[0] + vel[0] * tt + ca * x - sa * y, M.c[1] + vel[1] * tt + sa * x + ca * y]; };
      if (k >= BUILD) { ctx.strokeStyle = c.a2; ctx.lineWidth = 1.2; ctx.beginPath(); for (let j = 0; j <= 60; j++) { const tt = (t * j) / 60; const q = P(xf(hit, tt)); j ? ctx.lineTo(...q) : ctx.moveTo(...q); } ctx.stroke(); ctx.strokeStyle = c.a1; ctx.beginPath(); ctx.moveTo(...P(M.c)); ctx.lineTo(...P(xf(M.c, t))); ctx.stroke(); }
      const W = k >= BUILD ? V.map((p) => xf(p, t)) : V;
      for (let i = 1; i <= nTri; i++) { if (k < BUILD && i > shown) break; const tri = [W[0], W[i], W[i + 1]].map(P); ctx.fillStyle = [c.a1, c.a2, c.a3][i % 3]; ctx.globalAlpha = 0.22; ctx.beginPath(); ctx.moveTo(...tri[0]); ctx.lineTo(...tri[1]); ctx.lineTo(...tri[2]); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = c.line; ctx.stroke();
        const g: P = [(tri[0][0] + tri[1][0] + tri[2][0]) / 3, (tri[0][1] + tri[1][1] + tri[2][1]) / 3]; ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(g[0], g[1], 3, 0, 7); ctx.fill(); }
      ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); W.forEach((p, i) => (i ? ctx.lineTo(...P(p)) : ctx.moveTo(...P(p)))); ctx.closePath(); ctx.stroke();
      W.forEach((p) => { const q = P(p); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(q[0], q[1], 5, 0, 7); ctx.fill(); });
      if (k >= BUILD || shown >= nTri) { const cc = P(k >= BUILD ? xf(M.c, t) : M.c); ctx.strokeStyle = c.a1; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cc[0], cc[1], 8, 0, 7); ctx.stroke(); }
      if (k >= BUILD && k < BUILD + 12) { const q = P(hit); ctx.strokeStyle = c.a3; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(q[0], q[1] + 30); ctx.lineTo(q[0], q[1] + 4); ctx.stroke(); }
      const x0 = w * 0.62; text(ctx, "mass " + M.mass.toFixed(2), x0, 30, c.ink, 12); text(ctx, "centre (" + M.c[0].toFixed(2) + ", " + M.c[1].toFixed(2) + ")", x0, 48, c.ink, 12); text(ctx, "inertia " + M.inertia.toFixed(2), x0, 66, c.ink, 12);
      text(ctx, k < BUILD ? "building fan: " + Math.min(shown, nTri) + " of " + nTri : "spin " + wv.toFixed(2) + " rad/s", x0, 90, c.mut, 11); text(ctx, "density 1; drag corners", x0, 108, c.mut, 11); },
    pointer(x, y, kind) { const { ox, oy, s } = geo; const wx = (x - ox) / s, wy = (oy - y) / s;
      if (kind === "down") { drag = V.findIndex((p) => Math.hypot(p[0] - wx, p[1] - wy) < 0.35); return drag >= 0; }
      if (kind === "move" && drag >= 0) { const old = V[drag]; V[drag] = [wx, wy]; if (polyMass(V).mass <= 0.2) V[drag] = old; return true; }
      if (kind === "up") { const had = drag >= 0; drag = -1; return had; } return false; },
    extra(bar, refresh) { slider(bar, "blow J", 0.5, 6, 0.5, J, (v) => { J = v; refresh(); }); } };
  return run(el, d, animated);
};
