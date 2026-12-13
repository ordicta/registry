import { run, C, text, type Demo } from "./kit.ts";
// A* over convex polygons (centre distances), then the simple stupid funnel algorithm through portals. Tap to move the goal.
type V = [number, number];
const POLYS: V[][] = [[[20, 260], [110, 280], [140, 190], [40, 160]], [[140, 190], [110, 280], [230, 280], [220, 180]], [[220, 180], [230, 280], [320, 250], [300, 150]], [[300, 150], [320, 250], [420, 230], [400, 100]], [[400, 100], [420, 230], [530, 200], [510, 70]], [[40, 160], [140, 190], [170, 80], [60, 60]], [[170, 80], [140, 190], [220, 180], [260, 70]], [[260, 70], [220, 180], [300, 150], [330, 40]], [[330, 40], [300, 150], [400, 100], [420, 20]]];
const cen = (p: V[]): V => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const inside = (p: V[], q: V) => p.every((a, i) => { const b = p[(i + 1) % p.length]; return (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) <= 0.01; }) || p.every((a, i) => { const b = p[(i + 1) % p.length]; return (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) >= -0.01; });
const shared = (a: V[], b: V[]) => a.filter((p) => b.some((q) => q[0] === p[0] && q[1] === p[1]));
function astar(s: number, g: number) { const open = new Set([s]), from = new Map<number, number>(), gs = new Map([[s, 0]]); const hh = (i: number) => Math.hypot(...cen(POLYS[i]).map((v, k) => v - cen(POLYS[g])[k]) as V);
  while (open.size) { let cur = -1, bf = Infinity; for (const o of open) { const f = gs.get(o)! + hh(o); if (f < bf) { bf = f; cur = o; } } if (cur === g) { const p = [g]; while (from.has(p[0])) p.unshift(from.get(p[0])!); return p; } open.delete(cur);
    POLYS.forEach((P, j) => { if (j === cur || shared(POLYS[cur], P).length !== 2) return; const ng = gs.get(cur)! + Math.hypot(cen(P)[0] - cen(POLYS[cur])[0], cen(P)[1] - cen(POLYS[cur])[1]); if (ng < (gs.get(j) ?? Infinity)) { gs.set(j, ng); from.set(j, cur); open.add(j); } }); } return [s]; }
function funnel(st: V, gl: V, path: number[]) { const portals: [V, V][] = [[st, st]]; for (let i = 0; i + 1 < path.length; i++) { const [a, b] = shared(POLYS[path[i]], POLYS[path[i + 1]]); const dir = [cen(POLYS[path[i + 1]])[0] - cen(POLYS[path[i]])[0], cen(POLYS[path[i + 1]])[1] - cen(POLYS[path[i]])[1]]; const cr = (b[0] - a[0]) * dir[1] - (b[1] - a[1]) * dir[0]; portals.push(cr > 0 ? [a, b] : [b, a]); } portals.push([gl, gl]);
  const tri = (a: V, b: V, c: V) => (c[0] - a[0]) * (b[1] - a[1]) - (b[0] - a[0]) * (c[1] - a[1]); const eq = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6;
  const pts: V[] = [st]; let apex = st, left = portals[0][0], right = portals[0][1], ai = 0, li = 0, ri = 0;
  for (let i = 1; i < portals.length; i++) { const [l, r] = portals[i];
    if (tri(apex, right, r) <= 0) { if (eq(apex, right) || tri(apex, left, r) > 0) { right = r; ri = i; } else { pts.push(left); apex = left; ai = li; left = apex; right = apex; li = ai; ri = ai; i = ai; continue; } }
    if (tri(apex, left, l) >= 0) { if (eq(apex, left) || tri(apex, right, l) < 0) { left = l; li = i; } else { pts.push(right); apex = right; ai = ri; left = apex; right = apex; li = ai; ri = ai; i = ai; continue; } } }
  pts.push(gl); return { pts, portals }; }
export default (el: HTMLElement, animated: boolean) => {
  const st: V = [60, 230]; let gl: V = [480, 120]; let res = { path: [0], fun: funnel(st, gl, [0]) };
  const solve = () => { const s = POLYS.findIndex((p) => inside(p, st)), g = POLYS.findIndex((p) => inside(p, gl)); if (g < 0) return false; const path = astar(s, g); res = { path, fun: funnel(st, gl, path) }; return true; };
  solve();
  const d: Demo = { frames: 90, fps: 30, aspect: 0.6, caption: "A* corridor and funnel path; tap a polygon to move the goal", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const sc = Math.min(w / 550, (h - 24) / 300); const T = (p: V): V => [p[0] * sc, p[1] * sc];
    POLYS.forEach((P, i) => { ctx.beginPath(); P.forEach((p, j) => { const q = T(p); j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.fillStyle = res.path.includes(i) ? c.a1 : c.line; ctx.globalAlpha = res.path.includes(i) ? .22 : .5; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.stroke(); });
    ctx.strokeStyle = c.a1; ctx.lineWidth = 2.5; for (const [a, b] of res.fun.portals.slice(1, -1)) { const p = T(a), q = T(b); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
    const pts = res.fun.pts.map(T); const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); const total = segs.reduce((a, b) => a + b, 0); let tr = total * (k / 89);
    ctx.strokeStyle = c.a2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); let ag = pts[0]; for (let i = 0; i < segs.length; i++) { if (tr >= segs[i]) { ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); tr -= segs[i]; ag = pts[i + 1]; } else { const t = tr / segs[i]; ag = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]; ctx.lineTo(ag[0], ag[1]); break; } } ctx.stroke();
    ctx.fillStyle = c.a3; const g = T(gl); ctx.beginPath(); ctx.arc(g[0], g[1], 7, 0, 7); ctx.fill(); ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(ag[0], ag[1], 7, 0, 7); ctx.fill();
    text(ctx, res.path.length + " polygons in corridor, " + (res.fun.pts.length - 2) + " corners; tap to move the goal", 10, h - 8, c.ink, 13); },
    pointer(px, py, kind) { if (kind !== "down") return false; const cv = el.querySelector("canvas")!; const sc = Math.min(cv.clientWidth / 550, (cv.clientHeight - 24) / 300); const old = gl; gl = [px / sc, py / sc]; if (!solve()) { gl = old; return false; } return true; } };
  return run(el, d, animated);
};