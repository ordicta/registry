import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// Delaunay triangulation by sweep hull, in Delaunator's order. Seed: the point nearest the middle, its nearest
// neighbour, and the third point giving the smallest circumcircle. Every other point is added in order of distance
// from that circle's centre, so each new point is outside the current hull (the dashed circle is the sweep). The new
// point is joined to every hull edge it can see, and each new triangle's far edge is flipped while the point across it
// lies inside the triangle's circumcircle. The counters check the result by brute force: no triangle's circumcircle
// may contain another point. "Voronoi" joins the circumcentres of neighbouring triangles.
type P = [number, number];
const orient = (a: P, b: P, c: P) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const inCircle = (a: P, b: P, c: P, d: P) => { const ax = a[0] - d[0], ay = a[1] - d[1], bx = b[0] - d[0], by = b[1] - d[1], cx = c[0] - d[0], cy = c[1] - d[1];
  return (ax * ax + ay * ay) * (bx * cy - cx * by) - (bx * bx + by * by) * (ax * cy - cx * ay) + (cx * cx + cy * cy) * (ax * by - bx * ay) > 1e-9; };
const circum = (a: P, b: P, c: P): [number, number, number] => { const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])); const A = a[0] ** 2 + a[1] ** 2, B = b[0] ** 2 + b[1] ** 2, Cc = c[0] ** 2 + c[1] ** 2;
  const x = (A * (b[1] - c[1]) + B * (c[1] - a[1]) + Cc * (a[1] - b[1])) / d, y = (A * (c[0] - b[0]) + B * (a[0] - c[0]) + Cc * (b[0] - a[0])) / d; return [x, y, Math.hypot(a[0] - x, a[1] - y)]; };
type Step = { tris: number[][]; pt: number; flips: number; r: number };
function triangulate(pts: P[]) { const n = pts.length; let cx = 0, cy = 0; { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } cx = (x0 + x1) / 2; cy = (y0 + y1) / 2; }
  const d2 = (p: P, x: number, y: number) => (p[0] - x) ** 2 + (p[1] - y) ** 2; let i0 = 0; for (let i = 1; i < n; i++) if (d2(pts[i], cx, cy) < d2(pts[i0], cx, cy)) i0 = i;
  let i1 = -1; for (let i = 0; i < n; i++) if (i !== i0 && (i1 < 0 || d2(pts[i], pts[i0][0], pts[i0][1]) < d2(pts[i1], pts[i0][0], pts[i0][1]))) i1 = i;
  let i2 = -1, br = 1e18; for (let i = 0; i < n; i++) { if (i === i0 || i === i1) continue; const r = circum(pts[i0], pts[i1], pts[i])[2]; if (r < br) { br = r; i2 = i; } }
  if (orient(pts[i0], pts[i1], pts[i2]) < 0) { const t = i1; i1 = i2; i2 = t; }
  const [ox, oy] = circum(pts[i0], pts[i1], pts[i2]); const ids = pts.map((_, i) => i).sort((a, b) => d2(pts[a], ox, oy) - d2(pts[b], ox, oy));
  const tris: number[][] = []; const edge = new Map<number, number>(); const K = (a: number, b: number) => a * 4096 + b;
  const put = (t: number[], at = tris.length) => { tris[at] = t; edge.set(K(t[0], t[1]), at); edge.set(K(t[1], t[2]), at); edge.set(K(t[2], t[0]), at); return at; };
  const drop = (t: number[]) => { edge.delete(K(t[0], t[1])); edge.delete(K(t[1], t[2])); edge.delete(K(t[2], t[0])); };
  let flips = 0;
  const legalize = (ti: number, w: number) => { const stack: [number, number][] = [[ti, w]]; let guard = 0; while (stack.length && guard++ < 4000) { const [t, p] = stack.pop()!; const T = tris[t]; const k = T.indexOf(p); if (k < 0) continue; const u = T[(k + 1) % 3], v = T[(k + 2) % 3];
      const o = edge.get(K(v, u)); if (o === undefined) continue; const O = tris[o]; const x = O[(O.indexOf(v) + 2) % 3];
      if (inCircle(pts[p], pts[u], pts[v], pts[x])) { drop(T); drop(O); put([p, u, x], t); put([p, x, v], o); flips++; stack.push([t, p], [o, p]); } } };
  put([i0, i1, i2]); let hull = [i0, i1, i2]; const steps: Step[] = [{ tris: tris.map((t) => t.slice()), pt: i2, flips: 0, r: br }];
  for (const i of ids) { if (i === i0 || i === i1 || i === i2) continue; const p = pts[i]; const H = hull.length; const vis: boolean[] = []; for (let j = 0; j < H; j++) vis.push(orient(pts[hull[j]], pts[hull[(j + 1) % H]], p) < 0);
    if (!vis.some(Boolean) || vis.every(Boolean)) continue; let s = 0; while (!(vis[s] && !vis[(s - 1 + H) % H])) s = (s + 1) % H; let e = s; const before = flips;
    while (vis[e % H]) { const a = hull[e % H], b = hull[(e + 1) % H]; const t = put([b, a, i]); legalize(t, i); e++; }
    // the visible chain hull[s+1 .. e-1] is replaced by the new point: i, hull[e], ..., hull[s]
    const out: number[] = [i]; for (let j = e; ; j++) { out.push(hull[j % H]); if (j % H === s) break; } hull = out;
    steps.push({ tris: tris.map((t) => t.slice()), pt: i, flips: flips - before, r: Math.sqrt(d2(p, ox, oy)) }); }
  return { steps, tris, center: [ox, oy] as P };
}
export default (el: HTMLElement, animated: boolean) => {
  let seed = 4, vor = false; let pts: P[] = []; let res: ReturnType<typeof triangulate>;
  const build = () => { const R = rng(seed); pts = []; let guard = 0; while (pts.length < 70 && guard++ < 5000) { const p: P = [0.04 + R() * 0.92, 0.04 + R() * 0.92]; if (pts.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.05)) pts.push(p); } res = triangulate(pts); };
  build();
  const PER = 5; let vb: HTMLButtonElement | null = null;
  const d: Demo = { frames: 80 * PER, fps: 30, aspect: 1.12, caption: "Points are added in order of distance from a seed triangle; each joins the hull edges it can see, then bad edges are flipped until no circumcircle holds another point", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const S = Math.min(w - 20, h - 64), x0 = (w - S) / 2, y0 = 22; const X = (p: P) => x0 + p[0] * S, Y = (p: P) => y0 + p[1] * S;
    const si = Math.min(res.steps.length - 1, Math.floor(k / PER)); const st = res.steps[si]; const done = si === res.steps.length - 1;
    ctx.strokeStyle = c.a1; ctx.lineWidth = 1; ctx.globalAlpha = 0.85; ctx.beginPath(); for (const t of st.tris) { ctx.moveTo(X(pts[t[0]]), Y(pts[t[0]])); ctx.lineTo(X(pts[t[1]]), Y(pts[t[1]])); ctx.lineTo(X(pts[t[2]]), Y(pts[t[2]])); ctx.closePath(); } ctx.stroke(); ctx.globalAlpha = 1;
    if (!done) { ctx.strokeStyle = c.mut; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(x0 + res.center[0] * S, y0 + res.center[1] * S, st.r * S, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = c.a2; ctx.globalAlpha = 0.35; for (const t of st.tris) if (t.includes(st.pt)) { ctx.beginPath(); ctx.moveTo(X(pts[t[0]]), Y(pts[t[0]])); ctx.lineTo(X(pts[t[1]]), Y(pts[t[1]])); ctx.lineTo(X(pts[t[2]]), Y(pts[t[2]])); ctx.fill(); } ctx.globalAlpha = 1; }
    if (vor && done) { const cc = st.tris.map((t) => circum(pts[t[0]], pts[t[1]], pts[t[2]])); const em = new Map<number, number>(); st.tris.forEach((t, i) => { for (let j = 0; j < 3; j++) em.set(t[j] * 4096 + t[(j + 1) % 3], i); });
      ctx.strokeStyle = c.a3; ctx.lineWidth = 1.5; ctx.beginPath(); st.tris.forEach((t, i) => { for (let j = 0; j < 3; j++) { const o = em.get(t[(j + 1) % 3] * 4096 + t[j]); if (o !== undefined && o > i) { ctx.moveTo(x0 + cc[i][0] * S, y0 + cc[i][1] * S); ctx.lineTo(x0 + cc[o][0] * S, y0 + cc[o][1] * S); } } }); ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, S, S); ctx.restore(); ctx.stroke(); }
    const used = new Set<number>(); st.tris.forEach((t) => t.forEach((v) => used.add(v))); pts.forEach((p, i) => { ctx.fillStyle = i === st.pt && !done ? c.a2 : used.has(i) ? c.ink : c.mut; ctx.globalAlpha = used.has(i) ? 1 : 0.4; ctx.beginPath(); ctx.arc(X(p), Y(p), i === st.pt && !done ? 4 : 2.4, 0, 6.283); ctx.fill(); }); ctx.globalAlpha = 1;
    let bad = 0; if (done) for (const t of st.tris) { for (let q = 0; q < pts.length; q++) { if (t.includes(q)) continue; if (inCircle(pts[t[0]], pts[t[1]], pts[t[2]], pts[q])) { bad++; break; } } }
    text(ctx, (done ? "done: " : "point " + (si + 3) + " of " + pts.length + ": ") + st.tris.length + " triangles" + (done ? "" : ", " + st.flips + (st.flips === 1 ? " flip" : " flips") + " this point"), x0, 15, c.ink, 11);
    text(ctx, done ? "brute-force check: " + bad + " triangles with a point inside their circumcircle" : "dashed circle: the sweep; orange: triangles made for the new point", x0, y0 + S + 18, c.mut, 10);
    text(ctx, vor ? "purple: Voronoi edges (circumcentres of neighbouring triangles)" : "same input in another order gives the same triangles (no four points on a circle)", x0, y0 + S + 32, c.mut, 10); },
    extra(bar, refresh) { btn(bar, "New points", () => { seed++; build(); refresh(); }); vb = btn(bar, "Voronoi", () => { vor = !vor; if (vb) vb.textContent = vor ? "Hide Voronoi" : "Voronoi"; refresh(); }); } };
  return run(el, d, animated);
};
