import { run, C, text, btn, type Demo } from "./kit.ts";
// 2D blend space as in Godot AnimationNodeBlendSpace2D (MIT): clips at points on a chart, fixed triangles, barycentric
// weights inside the triangle holding the blend position (_blend_triangle), nearest-edge split outside, and cyclic sync:
// each clip advances by frame time x its length / the weighted average length. The blend position follows a loop (or
// your finger); the stick figure's legs are the weighted mix of each clip's leg swing. With sync off every clip runs
// at its own speed and the mixed stride stutters.
type Pt = { name: string; x: number; y: number; len: number; amp: number; side: number };
const PTS: Pt[] = [ { name: "idle", x: 0, y: 0, len: 2.0, amp: 0.05, side: 0 }, { name: "walk", x: 0, y: 1, len: 1.0, amp: 0.45, side: 0 }, { name: "run", x: 0, y: 2, len: 0.6, amp: 0.8, side: 0 },
  { name: "back", x: 0, y: -1, len: 1.1, amp: 0.4, side: 0 }, { name: "left", x: -1, y: 0, len: 0.9, amp: 0.35, side: -1 }, { name: "right", x: 1, y: 0, len: 0.9, amp: 0.35, side: 1 } ];
const TRI = [[0, 1, 5], [0, 1, 4], [1, 2, 5], [1, 2, 4], [0, 3, 5], [0, 3, 4]];
export function weights(px: number, py: number): number[] { const W = PTS.map(() => 0); const P = (i: number) => [PTS[i].x, PTS[i].y];
  const inTri = (a: number[], b: number[], c: number[]) => { const s = (p: number[], q: number[], r: number[]) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]); const d1 = s([px, py], a, b), d2 = s([px, py], b, c), d3 = s([px, py], c, a); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
  for (const t of TRI) { const [a, b, c] = t.map(P); if (inTri(a, b, c)) { const v0 = [b[0] - a[0], b[1] - a[1]], v1 = [c[0] - a[0], c[1] - a[1]], v2 = [px - a[0], py - a[1]]; const dt = (p: number[], q: number[]) => p[0] * q[0] + p[1] * q[1];
      const d00 = dt(v0, v0), d01 = dt(v0, v1), d11 = dt(v1, v1), d20 = dt(v2, v0), d21 = dt(v2, v1), den = d00 * d11 - d01 * d01; const v = (d11 * d20 - d01 * d21) / den, w = (d00 * d21 - d01 * d20) / den; W[t[0]] = 1 - v - w; W[t[1]] = v; W[t[2]] = w; return W; } }
  let best = Infinity; let res = W.slice(); for (const t of TRI) for (let j = 0; j < 3; j++) { const ia = t[j], ib = t[(j + 1) % 3], a = P(ia), b = P(ib); const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; let s = ((px - a[0]) * dx + (py - a[1]) * dy) / l; s = Math.max(0, Math.min(1, s)); const cx = a[0] + dx * s, cy = a[1] + dy * s, dd = Math.hypot(cx - px, cy - py);
    if (dd < best) { best = dd; res = PTS.map(() => 0); res[ia] = 1 - s; res[ib] = s; } } return res; }
export default (el: HTMLElement, animated: boolean) => {
  const F = 480; let sync = true, drag: [number, number] | null = null; let geo = { ox: 0, oy: 0, sx: 1, sy: 1 };
  const path = (k: number): [number, number] => { const t = (k / F) * Math.PI * 2; return [0.95 * Math.sin(t), 0.55 + 1.4 * Math.sin(t * 2 + 0.6) * 0.9]; };
  // integrate phases from frame 0 to k so scrubbing is deterministic
  const phases = (k: number) => { const ph = PTS.map(() => 0); const dt = 1 / 30; for (let f = 0; f <= k; f++) { const [bx, by] = drag ?? path(f); const W = weights(bx, by); let tl = 0, tw = 0; PTS.forEach((p, i) => { if (W[i] > 0) { tl += W[i] * p.len; tw += W[i]; } }); const target = tw ? tl / tw : 1;
      PTS.forEach((p, i) => { ph[i] += sync ? (dt * p.len) / target / p.len : dt / p.len; }); } return ph; };
  const d: Demo = { frames: F, fps: 30, aspect: 0.95, caption: "A 2D blend space: six clips on a chart of sideways and forward speed, split into triangles. The blend position moves around (drag it to steer), the three clips around it get barycentric weights, and cyclic sync keeps the legs of the mixed clips in step", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const cw = w * 0.58, ox = cw / 2 + 6, oy = h * 0.5, sx = cw * 0.38, sy = h * 0.18; geo = { ox, oy, sx, sy };
      const X = (x: number) => ox + x * sx, Y = (y: number) => oy - (y - 0.5) * sy; const [bx, by] = drag ?? path(k); const W = weights(bx, by);
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; for (const t of TRI) { ctx.beginPath(); t.forEach((i, j) => (j ? ctx.lineTo(X(PTS[i].x), Y(PTS[i].y)) : ctx.moveTo(X(PTS[i].x), Y(PTS[i].y)))); ctx.closePath(); ctx.stroke(); }
      PTS.forEach((p, i) => { ctx.fillStyle = W[i] > 0 ? c.a2 : c.a1; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 4 + 6 * W[i], 0, 6.283); ctx.fill(); text(ctx, p.name, X(p.x) + (p.x < 0 ? -9 : 9), Y(p.y) - 7, c.ink, 10, p.x < 0 ? "right" : "left"); if (W[i] > 0) { ctx.strokeStyle = c.a2; ctx.beginPath(); ctx.moveTo(X(bx), Y(by)); ctx.lineTo(X(p.x), Y(p.y)); ctx.stroke(); } });
      ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(X(bx), Y(by), 5, 0, 6.283); ctx.fill();
      // weights list and stick figure
      const rx = cw + 10; let yy = 22; PTS.forEach((p, i) => { if (W[i] < 1e-3) return; text(ctx, p.name + " " + W[i].toFixed(2), rx, yy, c.ink, 11); ctx.fillStyle = c.a2; ctx.fillRect(rx, yy + 3, (w - rx - 10) * W[i], 4); yy += 22; });
      const ph = phases(k); let ang = 0, lean = 0; PTS.forEach((p, i) => { ang += W[i] * p.amp * Math.sin(ph[i] * Math.PI * 2); lean += W[i] * p.side * 0.25; });
      const hx = rx + (w - rx) / 2 - 4, hy = h * 0.6; ctx.strokeStyle = c.ink; ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(hx + lean * 30, hy - 58, 8, 0, 6.283); ctx.stroke(); ctx.beginPath(); ctx.moveTo(hx + lean * 30, hy - 50); ctx.lineTo(hx, hy); ctx.stroke();
      for (const s of [1, -1]) { const a = s * ang; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.sin(a) * 40, hy + Math.cos(a) * 40); ctx.stroke(); }
      ctx.lineWidth = 1; ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(rx, hy + 42); ctx.lineTo(w - 8, hy + 42); ctx.stroke();
      text(ctx, sync ? "cyclic sync on" : "sync off: clips drift", rx, h - 12, sync ? c.mut : c.a2, 10);
      text(ctx, "x: sideways   y: forward", 8, h - 12, c.mut, 10);
    }, pointer(x, y, kind) { if (kind === "up") { drag = null; return true; } const gx = (x - geo.ox) / geo.sx, gy = 0.5 - (y - geo.oy) / geo.sy; if (gx < -1.6 || gx > 1.6) return false; drag = [Math.max(-1.4, Math.min(1.4, gx)), Math.max(-1.4, Math.min(2.4, gy))]; return true; },
    extra(bar, refresh) { const b = btn(bar, "Sync off", () => { sync = !sync; b.textContent = sync ? "Sync off" : "Sync on"; refresh(); }); } };
  return run(el, d, animated);
};
