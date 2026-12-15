import { define, backdrop, tag, vignette, pal, pixels, type RGB } from "../../../packages/visuals/src/kit.ts";
// The 2D analogue of tetrahedral light probe interpolation (the scheme behind Godot's LightmapGI probe lookup, MIT):
// 26 probes scattered through a room, each holding a colour of incoming light, are joined by a Delaunay triangulation
// (Bowyer-Watson). Every pixel finds its triangle and blends the three probe colours by barycentric weight, which is
// what a dynamic object does with the four probes of its tetrahedron. A marker object shows its three weights.
type P = [number, number];
type S = { pts: P[]; col: RGB[]; tris: [number, number, number][]; obj: P };
function delaunay(pts: P[]) { const big: P[] = [[-1e4, -1e4], [1e4, -1e4], [0, 1e4]]; const all = [...pts, ...big]; const n = pts.length; let tris: [number, number, number][] = [[n, n + 1, n + 2]];
  const circ = (t: [number, number, number], p: P) => { const [a, b, c] = t.map((i) => all[i]); const ax = a[0] - p[0], ay = a[1] - p[1], bx = b[0] - p[0], by = b[1] - p[1], cx = c[0] - p[0], cy = c[1] - p[1];
    const d = (ax * ax + ay * ay) * (bx * cy - cx * by) - (bx * bx + by * by) * (ax * cy - cx * ay) + (cx * cx + cy * cy) * (ax * by - bx * ay); const o = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); return o > 0 ? d > 0 : d < 0; };
  pts.forEach((p, i) => { const bad = tris.filter((t) => circ(t, p)); const edges: [number, number][] = []; for (const t of bad) for (const [u, v] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]] as [number, number][]) { const k = edges.findIndex(([a, b]) => (a === v && b === u) || (a === u && b === v)); if (k >= 0) edges.splice(k, 1); else edges.push([u, v]); }
    tris = tris.filter((t) => !bad.includes(t)); for (const [u, v] of edges) tris.push([u, v, i]); });
  return tris.filter((t) => t.every((i) => i < n)); }
function bary(a: P, b: P, c: P, p: P) { const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); const u = ((b[1] - c[1]) * (p[0] - c[0]) + (c[0] - b[0]) * (p[1] - c[1])) / d; const v = ((c[1] - a[1]) * (p[0] - c[0]) + (a[0] - c[0]) * (p[1] - c[1])) / d; return [u, v, 1 - u - v]; }
const X0 = 40, Y0 = 46, WW = 560, HH = 290;
export default define<S>({ domain: "lighting", seed: 17, params: { probes: 26 }, illustrative: true, animated: false,
  alt: "A room seen from above, lit warm orange near a window on the left and cool blue towards a corner on the right, with a green bounce near the floor. Twenty-six probe dots are joined by thin lines into a mesh of triangles, and every point in the room is coloured by blending the three probes of its triangle, giving smooth light with faint triangle facets. A white marker in one triangle is joined to its three probes, each labelled with its blend weight.",
  setup: (rand) => { const pts: P[] = [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0], [0.5, 1], [0, 0.5], [1, 0.5]]; while (pts.length < 26) { const p: P = [0.06 + rand() * 0.88, 0.06 + rand() * 0.88]; if (pts.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.13)) pts.push(p); }
    const light = (p: P): RGB => { const w = Math.exp(-((p[0] - 0) ** 2 + (p[1] - 0.35) ** 2) / 0.08), c = Math.exp(-((p[0] - 1) ** 2 + (p[1] - 1) ** 2) / 0.15), f = Math.exp(-((p[0] - 0.55) ** 2 + (p[1] - 0.15) ** 2) / 0.05);
      return [0.08 + 1.0 * w + 0.1 * c + 0.12 * f, 0.08 + 0.55 * w + 0.35 * c + 0.5 * f, 0.12 + 0.2 * w + 0.9 * c + 0.2 * f]; };
    return { pts, col: pts.map(light), tris: delaunay(pts), obj: [0.38, 0.55] }; },
  draw(g, s) { backdrop(g, "lighting", false); const p = pal("lighting"); const { ctx } = g; const X = (q: P): [number, number] => [X0 + q[0] * WW, Y0 + q[1] * HH];
    const find = (q: P) => { for (const t of s.tris) { const w = bary(s.pts[t[0]], s.pts[t[1]], s.pts[t[2]], q); if (w.every((x) => x >= -1e-6)) return { t, w }; } return null; };
    pixels(g, X0, Y0, WW, HH, (u, v, out) => { const h = find([u, v]); if (!h) return; let c: RGB = [0, 0, 0]; h.t.forEach((i, k) => { c = [c[0] + s.col[i][0] * h.w[k], c[1] + s.col[i][1] * h.w[k], c[2] + s.col[i][2] * h.w[k]]; }); out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; }, 0.6);
    ctx.strokeStyle = "rgba(255,255,255,0.16)"; ctx.lineWidth = 1; for (const t of s.tris) { ctx.beginPath(); t.forEach((i, k) => { const [x, y] = X(s.pts[i]); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.closePath(); ctx.stroke(); }
    s.pts.forEach((q, i) => { const [x, y] = X(q); const c = s.col[i]; ctx.fillStyle = "rgb(" + c.map((v) => Math.round(Math.min(1, v) * 255)).join(",") + ")"; ctx.strokeStyle = "rgba(0,0,0,0.6)"; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); ctx.stroke(); });
    const h = find(s.obj); const [ox, oy] = X(s.obj); if (h) h.t.forEach((i, k) => { const [x, y] = X(s.pts[i]); ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(x, y); ctx.stroke(); tag(g, "w=" + h.w[k].toFixed(2), x + 8, y - 8, { size: 10, bg: "rgba(0,0,0,0.55)" }); });
    ctx.fillStyle = "#ffffff"; ctx.shadowColor = "#ffffff"; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(ox, oy, 6, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    tag(g, s.pts.length + " probes, " + s.tris.length + " triangles (2D slice of the 3D tetrahedral mesh)", 320, 348, { align: "center", size: 10, maxW: 600 });
    vignette(g, 0.15); tag(g, "Tetrahedral probes: blend only the probes of the cell you are in", 16, 16, { maxW: 600, color: p.glow }); } });
