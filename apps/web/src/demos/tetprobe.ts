import { run, C, text, slider, type Demo } from "./kit.ts";
// Probe interpolation following Godot LightmapGI (MIT), in 2D: probes are Delaunay-triangulated (triangles stand in for
// tetrahedra), the object's cell is found (Godot walks a BSP tree; this demo tests each triangle), the barycentric weights
// are clamped to 0..1 and used to blend the probes' baked light; outside every cell the result is no probe light, like
// Godot's empty BSP leaf. The object's light eases towards the new value each frame by the update speed.
type V = [number, number];
export function delaunay(pts: V[]): [number, number, number][] { const big = 1e4; const P = [...pts, [-big, -big], [big, -big], [0, big]] as V[]; const n = pts.length; let tris: [number, number, number][] = [[n, n + 1, n + 2]];
  const circ = (t: [number, number, number], p: V) => { const [a, b, c] = t.map((i) => P[i]); const ax = a[0] - p[0], ay = a[1] - p[1], bx = b[0] - p[0], by = b[1] - p[1], cx = c[0] - p[0], cy = c[1] - p[1];
    const det = (ax * ax + ay * ay) * (bx * cy - cx * by) - (bx * bx + by * by) * (ax * cy - cx * ay) + (cx * cx + cy * cy) * (ax * by - bx * ay); const o = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); return o > 0 ? det > 0 : det < 0; };
  for (let i = 0; i < n; i++) { const bad = tris.filter((t) => circ(t, P[i])); const edges: [number, number][] = []; for (const t of bad) for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]] as [number, number][]) { const k = edges.findIndex((e) => (e[0] === b && e[1] === a) || (e[0] === a && e[1] === b)); if (k >= 0) edges.splice(k, 1); else edges.push([a, b]); }
    tris = tris.filter((t) => !bad.includes(t)); for (const [a, b] of edges) tris.push([a, b, i]); }
  return tris.filter((t) => t.every((i) => i < n)); }
export function bary(a: V, b: V, c: V, p: V): [number, number, number] { const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); const u = ((b[1] - c[1]) * (p[0] - c[0]) + (c[0] - b[0]) * (p[1] - c[1])) / d; const v = ((c[1] - a[1]) * (p[0] - c[0]) + (a[0] - c[0]) * (p[1] - c[1])) / d; return [u, v, 1 - u - v]; }
export function sample(pts: V[], val: number[], tris: [number, number, number][], p: V) { for (const t of tris) { const w = bary(pts[t[0]], pts[t[1]], pts[t[2]], p); if (w.every((x) => x >= -1e-9)) { const wc = w.map((x) => Math.min(1, Math.max(0, x))); return { t, w: wc, v: wc[0] * val[t[0]] + wc[1] * val[t[1]] + wc[2] * val[t[2]] }; } } return null; }
const PTS: V[] = [[0.06, 0.1], [0.3, 0.06], [0.55, 0.12], [0.8, 0.07], [0.95, 0.3], [0.9, 0.62], [0.95, 0.92], [0.66, 0.9], [0.4, 0.95], [0.12, 0.9], [0.05, 0.55], [0.3, 0.4], [0.55, 0.45], [0.72, 0.3], [0.7, 0.65], [0.35, 0.7], [0.2, 0.25]];
const light = (p: V) => Math.max(0.05, Math.min(1, 1.15 - Math.hypot(p[0] - 0.05, p[1] - 0.15) * 1.3)) * (p[0] > 0.5 && p[1] > 0.5 ? 0.35 : 1);
export default (el: HTMLElement, animated: boolean) => {
  const val = PTS.map(light); const tris = delaunay(PTS); let speed = 0.15, drag: V | null = null; const N = 300;
  const path = (k: number): V => { const t = (k / N) * Math.PI * 2; return [0.5 + 0.52 * Math.cos(t), 0.5 + 0.36 * Math.sin(t * 2)]; };
  let geo = { ox: 0, oy: 0, s: 1 }; const eased: number[] = []; const easedAt = (k: number) => { if (eased.length === 0 || drag) { eased.length = 0; let e = 0; for (let i = 0; i < N; i++) { const r = sample(PTS, val, tris, path(i)); e += ((r ? r.v : 0) - e) * Math.min(1, speed); eased.push(e); } } return eased[k]; };
  const d: Demo = { frames: N, fps: 30, aspect: 0.75, caption: "Probe interpolation in 2D: baked probes (brighter = more bounced light from the top-left window) are joined into Delaunay triangles, standing in for tetrahedra. The moving square finds its cell, blends the three corner probes by clamped barycentric weight, and eases its own light towards that value. Outside every cell it gets no probe light. Drag to move it; the slider sets the update speed.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = Math.min(w - 20, (h - 46) / 1.0); const ox = (w - s) / 2, oy = 26; geo = { ox, oy, s }; const X = (p: V): V => [ox + p[0] * s, oy + p[1] * s];
      const shade = (v: number) => { const g = Math.round(40 + v * 200); return "rgb(" + g + "," + Math.round(g * 0.85) + "," + Math.round(g * 0.55) + ")"; };
      ctx.strokeStyle = c.line; ctx.lineWidth = 1; for (const t of tris) { const a = X(PTS[t[0]]), b = X(PTS[t[1]]), cc = X(PTS[t[2]]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(cc[0], cc[1]); ctx.closePath(); ctx.stroke(); }
      const p = drag ?? path(k); const r = sample(PTS, val, tris, p); const q = X(p);
      if (r) { ctx.fillStyle = c.a2; ctx.globalAlpha = 0.12; const a = X(PTS[r.t[0]]), b = X(PTS[r.t[1]]), cc = X(PTS[r.t[2]]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(cc[0], cc[1]); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        r.t.forEach((i, j) => { const e = X(PTS[i]); ctx.strokeStyle = c.a2; ctx.lineWidth = 1 + r.w[j] * 4; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(e[0], e[1]); ctx.stroke(); text(ctx, r.w[j].toFixed(2), (q[0] + e[0]) / 2 + 4, (q[1] + e[1]) / 2 - 3, c.ink, 10); }); }
      PTS.forEach((pt, i) => { const e = X(pt); ctx.fillStyle = shade(val[i]); ctx.beginPath(); ctx.arc(e[0], e[1], 7, 0, 7); ctx.fill(); ctx.strokeStyle = c.line; ctx.stroke(); });
      const lv = drag ? (r ? r.v : 0) : easedAt(k); ctx.fillStyle = shade(lv); ctx.fillRect(q[0] - 10, q[1] - 10, 20, 20); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.strokeRect(q[0] - 10, q[1] - 10, 20, 20);
      text(ctx, r ? "inside a cell: weights sum to 1, light " + r.v.toFixed(2) + ", object " + lv.toFixed(2) : "outside every cell: no probe light (object " + lv.toFixed(2) + ")", 8, 16, c.ink, 12); },
    pointer(x, y, kind) { if (kind === "up") { drag = null; eased.length = 0; return true; } drag = [(x - geo.ox) / geo.s, (y - geo.oy) / geo.s]; return true; },
    extra(bar, refresh) { slider(bar, "update speed", 0.02, 1, 0.02, speed, (v) => { speed = v; eased.length = 0; refresh(); }); } };
  return run(el, d, animated);
};
