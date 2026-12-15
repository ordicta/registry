import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Polygon offsetting with Clipper2's corner rules (CPP/Clipper2Lib/src/clipper.offset.cpp, BSL-1.0). One shape (a notch and a
// sharp spike) is offset four ways at +14 units: miter (limit 2), round, square and bevel, each in its own panel, with the
// shrunk outline at -8 dashed inside (corner points where the moved edges meet, which is what the union leaves for this shape).
// The grown outline is the raw path, so at the notch it still dips back to the corner: the loop the union step removes.
type P = [number, number];
type S = Record<string, never>;
function offsetPath(path: P[], delta: number, jt: number): P[] { const n = path.length, nm: P[] = []; for (let i = 0; i < n; i++) { const a = path[i], b = path[(i + 1) % n]; const dx = b[0] - a[0], dy = b[1] - a[1], h = Math.hypot(dx, dy); nm.push([dy / h, -dx / h]); }
  const lim = 0.5, ad = Math.abs(delta), s360 = Math.min(Math.PI / Math.acos(1 - 0.002), ad * Math.PI); let ss = Math.sin((2 * Math.PI) / s360); const sc = Math.cos((2 * Math.PI) / s360); if (delta < 0) ss = -ss; const spr = s360 / (2 * Math.PI);
  const out: P[] = []; const per = (p: P, q: P): P => [p[0] + q[0] * delta, p[1] + q[1] * delta];
  for (let j = 0, k = n - 1; j < n; k = j, j++) { const p = path[j], nj = nm[j], nk = nm[k]; const sin = Math.max(-1, Math.min(1, nj[1] * nk[0] - nk[1] * nj[0])), cos = nj[0] * nk[0] + nj[1] * nk[1];
    if (cos > -0.999 && sin * delta < 0) { out.push(per(p, nk), p, per(p, nj)); continue; }
    const miter = () => { const q = delta / (cos + 1); out.push([p[0] + (nk[0] + nj[0]) * q, p[1] + (nk[1] + nj[1]) * q]); };
    const square = () => { const ax = -nk[1] + nj[1], ay = nk[0] - nj[0], h = Math.hypot(ax, ay) || 1, vx = ax / h, vy = ay / h, qx = p[0] + ad * vx, qy = p[1] + ad * vy; const p1: P = [qx + delta * vy, qy - delta * vx], p2: P = [qx - delta * vy, qy + delta * vx], p3 = per(path[k], nk), p4 = per(p, nk);
      const d1 = [p2[0] - p1[0], p2[1] - p1[1]], d2 = [p4[0] - p3[0], p4[1] - p3[1]], den = d1[0] * d2[1] - d1[1] * d2[0] || 1e-9, t = ((p3[0] - p1[0]) * d2[1] - (p3[1] - p1[1]) * d2[0]) / den; const ip: P = [p1[0] + t * d1[0], p1[1] + t * d1[1]]; out.push(ip, [2 * qx - ip[0], 2 * qy - ip[1]]); };
    if (cos > 0.999 && jt !== 1) { miter(); continue; }
    if (jt === 0) { if (cos > lim - 1) miter(); else square(); } else if (jt === 1) { let ox = nk[0] * delta, oy = nk[1] * delta; out.push([p[0] + ox, p[1] + oy]); const st = Math.ceil(spr * Math.abs(Math.atan2(sin, cos))); for (let i = 1; i < st; i++) { const nx = ox * sc - ss * oy, ny = ox * ss + oy * sc; ox = nx; oy = ny; out.push([p[0] + ox, p[1] + oy]); } out.push(per(p, nj)); }
    else if (jt === 3) out.push(per(p, nk), per(p, nj)); else square(); }
  return out; }
function inset(path: P[], delta: number): P[] { const n = path.length; const nm = path.map((a, i) => { const b = path[(i + 1) % n]; const dx = b[0] - a[0], dy = b[1] - a[1], h = Math.hypot(dx, dy); return [dy / h, -dx / h] as P; });
  return path.map((q, j) => { const nj = nm[j], nk = nm[(j + n - 1) % n], c = nj[0] * nk[0] + nj[1] * nk[1], m = delta / (c + 1); return [q[0] + (nk[0] + nj[0]) * m, q[1] + (nk[1] + nj[1]) * m] as P; }); }
const SHAPE: P[] = [[-60, -40], [60, -40], [60, 30], [20, 30], [0, 0], [-20, 30], [-40, 30], [-50, 70]];
const NAMES = ["miter", "round", "square", "bevel"];
export default define<S>({ domain: "geometry", seed: 1, params: { grow: 14, shrink: -8, miterLimit: 2 }, illustrative: false, animated: false,
  alt: "Four panels show the same white outline: a box with a V-shaped notch in its top and a sharp spike rising from its top-left corner. Around each, a blue outline grown by the same distance closes the corners differently: sharp points in the first panel (except the spike, which is cut square), rounded arcs in the second, square cuts in the third and straight diagonal cuts in the fourth. At the notch, marked with an orange dot, each grown outline dips back to the corner point: that is the small loop Clipper2's final union removes. Inside each shape a dashed outline shows it shrunk, with its corners where the moved edges meet.",
  setup: () => ({}),
  draw(g) { backdrop(g, "geometry", true); const p = pal("geometry"); const { ctx } = g;
    for (let i = 0; i < 4; i++) { const cx = 84 + i * 157, cy = 205, k = 0.92; const X = (q: P) => cx + q[0] * k, Y = (q: P) => cy - q[1] * k;
      const path = (pts: P[], col: string, lw: number, dash: number[] = []) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash); ctx.beginPath(); pts.forEach((q, j) => (j ? ctx.lineTo(X(q), Y(q)) : ctx.moveTo(X(q), Y(q)))); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]); };
      const grown = offsetPath(SHAPE, 14, i); ctx.fillStyle = "rgba(92,200,255,0.12)"; ctx.beginPath(); grown.forEach((q, j) => (j ? ctx.lineTo(X(q), Y(q)) : ctx.moveTo(X(q), Y(q)))); ctx.closePath(); ctx.fill();
      path(grown, "#5cc8ff", 1.8); path(inset(SHAPE, -8), "rgba(255,255,255,0.5)", 1, [4, 3]); path(SHAPE, "#eaf1f8", 1.6);
      const nIdx = SHAPE.findIndex((q) => q[0] === 0 && q[1] === 0); ctx.fillStyle = "#ffb454"; ctx.beginPath(); ctx.arc(X(SHAPE[nIdx]), Y(SHAPE[nIdx]), 3, 0, Math.PI * 2); ctx.fill();
      tag(g, NAMES[i], cx, 316, { align: "center", size: 11, color: i === 0 ? p.glow : undefined }); }
    vignette(g, 0.2); tag(g, "Polygon offset: one shape, four corner joins", 16, 18, { maxW: 420, color: p.glow }); tag(g, "blue: grown by 14   dashed: shrunk by 8   orange dot: inward corner", 624, 344, { align: "right", size: 10 }); } });
