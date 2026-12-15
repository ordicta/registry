import { run, C, text, btn, type Demo } from "./kit.ts";
// Polygon offsetting with Clipper2's per-corner rules (CPP/Clipper2Lib/src/clipper.offset.cpp, BSL-1.0): unit normal per edge,
// then for each corner the sine and cosine of the turn; an inward corner adds three points (making a small loop), an almost
// straight one a single miter; otherwise miter (falling back to a square cut past the miter limit of 2), round (arc steps from
// delta / 500), square or bevel. Clipper2 then runs a vector union with a positive fill rule. Here the raw path is drawn as a
// thin line, and the area that rule keeps is shown by testing the winding number of a grid of cells (a raster stand-in for the
// union). The offset distance sweeps from shrinking to growing over the loop.
type P = [number, number];
export function offsetPath(path: P[], delta: number, jt: number, miterLimit = 2): P[] {
  const n = path.length, nm: P[] = []; for (let i = 0; i < n; i++) { const a = path[i], b = path[(i + 1) % n]; const dx = b[0] - a[0], dy = b[1] - a[1], h = Math.hypot(dx, dy); nm.push(h ? [dy / h, -dx / h] : [0, 0]); }
  const lim = miterLimit <= 1 ? 2 : 2 / (miterLimit * miterLimit), ad = Math.abs(delta); if (ad < 0.5) return path.slice();
  const tol = ad * 0.002, s360 = Math.min(Math.PI / Math.acos(1 - tol / ad), ad * Math.PI); let ss = Math.sin((2 * Math.PI) / s360); const sc = Math.cos((2 * Math.PI) / s360); if (delta < 0) ss = -ss; const spr = s360 / (2 * Math.PI);
  const out: P[] = []; const per = (p: P, q: P): P => [p[0] + q[0] * delta, p[1] + q[1] * delta];
  for (let j = 0, k = n - 1; j < n; k = j, j++) { const p = path[j], nj = nm[j], nk = nm[k]; let sin = nj[1] * nk[0] - nk[1] * nj[0]; const cos = nj[0] * nk[0] + nj[1] * nk[1]; sin = Math.max(-1, Math.min(1, sin));
    if (cos > -0.999 && sin * delta < 0) { out.push(per(p, nk), p, per(p, nj)); continue; }
    const miter = () => { const q = delta / (cos + 1); out.push([p[0] + (nk[0] + nj[0]) * q, p[1] + (nk[1] + nj[1]) * q]); };
    const square = () => { const ax = -nk[1] + nj[1], ay = nk[0] - nj[0], h = Math.hypot(ax, ay) || 1, vx = ax / h, vy = ay / h; const qx = p[0] + ad * vx, qy = p[1] + ad * vy;
      const p1: P = [qx + delta * vy, qy - delta * vx], p2: P = [qx - delta * vy, qy + delta * vx], p3 = per(path[k], nk), p4 = per(p, nk); const d1 = [p2[0] - p1[0], p2[1] - p1[1]], d2 = [p4[0] - p3[0], p4[1] - p3[1]]; const den = d1[0] * d2[1] - d1[1] * d2[0] || 1e-9;
      const t = ((p3[0] - p1[0]) * d2[1] - (p3[1] - p1[1]) * d2[0]) / den; const ip: P = [p1[0] + t * d1[0], p1[1] + t * d1[1]]; out.push(ip, [2 * qx - ip[0], 2 * qy - ip[1]]); };
    if (cos > 0.999 && jt !== 1) { miter(); continue; }
    if (jt === 0) { if (cos > lim - 1) miter(); else square(); }
    else if (jt === 1) { let ox = nk[0] * delta, oy = nk[1] * delta; out.push([p[0] + ox, p[1] + oy]); const st = Math.ceil(spr * Math.abs(Math.atan2(sin, cos))); for (let i = 1; i < st; i++) { const nx = ox * sc - ss * oy, ny = ox * ss + oy * sc; ox = nx; oy = ny; out.push([p[0] + ox, p[1] + oy]); } out.push(per(p, nj)); }
    else if (jt === 3) out.push(per(p, nk), per(p, nj)); else square(); }
  return out;
}
export function winding(path: P[], x: number, y: number) { let w = 0; for (let i = 0, n = path.length; i < n; i++) { const a = path[i], b = path[(i + 1) % n]; if (a[1] <= y) { if (b[1] > y && (b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1]) > 0) w++; } else if (b[1] <= y && (b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1]) < 0) w--; } return w; }
const JOINS = ["miter", "round", "square", "bevel"];
// counter-clockwise in y-up units (a shape with a notch and a sharp spike)
const SHAPE: P[] = [[-60, -40], [60, -40], [60, 30], [20, 30], [0, 0], [-20, 30], [-40, 30], [-50, 70]];
export default (el: HTMLElement, animated: boolean) => {
  let jt = 0; const N = 240;
  const d: Demo = { frames: N, fps: 30, aspect: 0.7, caption: "Polygon offsetting with Clipper2's corner rules. The white outline is the original shape, with an inward notch and a sharp spike. The offset distance sweeps from shrinking (negative) to growing (positive). The thin orange line is the raw offset path before clean-up: at inward corners it doubles back in small loops. The blue fill is what a positive fill rule keeps, which is what Clipper2's final union step returns; here it is worked out by testing a grid of cells, so its edge is blocky. Change the join type to see miter, round, square and bevel corners; the miter on the spike falls back to a square cut because of the miter limit.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const delta = -22 + 46 * (0.5 - 0.5 * Math.cos((k / N) * Math.PI * 2));
      const sc = Math.min(w / 220, (h - 24) / 190), cx = w / 2, cy = 24 + (h - 24) * 0.52; const X = (p: P) => cx + p[0] * sc, Y = (p: P) => cy - p[1] * sc;
      const raw = offsetPath(SHAPE, delta, jt); const cell = Math.max(4, Math.round(w / 90));
      ctx.fillStyle = c.a1; ctx.globalAlpha = 0.32; for (let py = 20; py < h; py += cell) for (let px = 0; px < w; px += cell) { const ux = (px + cell / 2 - cx) / sc, uy = (cy - (py + cell / 2)) / sc; if (winding(raw, ux, uy) > 0) ctx.fillRect(px, py, cell, cell); } ctx.globalAlpha = 1;
      const draw = (pts: P[], col: string, lw: number) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)))); ctx.closePath(); ctx.stroke(); };
      draw(SHAPE, c.ink, 1.6); draw(raw, c.a2, 1.2);
      text(ctx, "join: " + JOINS[jt] + ", offset " + (delta >= 0 ? "+" : "") + delta.toFixed(1) + ", raw points " + raw.length, 8, 14, c.ink, 11); },
    extra(bar, refresh) { const b = btn(bar, "Join: miter", () => { jt = (jt + 1) % 4; b.textContent = "Join: " + JOINS[jt]; refresh(); }); } };
  return run(el, d, animated);
};
