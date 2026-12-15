import { run, C, text, btn, type Demo } from "./kit.ts";
// Sutherland-Hodgman clipping as Jolt's ClipPolyVsPlane / ClipPolyVsPoly do it (Jolt/Geometry/ClipPoly.h, MIT): walk the corners from the
// last one, keep inside corners, add a crossing point when the side changes, then clip the result against the next edge.
// A rotating star (concave) is clipped by a convex hexagon; the scrub reveals the passes one edge at a time. Drag to move the star.
type V = [number, number];
export function clipPlane(pg: V[], o: V, n: V): V[] { const out: V[] = []; if (pg.length < 2) return out; let e1 = pg[pg.length - 1]; let pn = (o[0] - e1[0]) * n[0] + (o[1] - e1[1]) * n[1]; let pin = pn < 0;
  for (const e2 of pg) { const num = (o[0] - e2[0]) * n[0] + (o[1] - e2[1]) * n[1]; let cin = num < 0;
    if (cin !== pin) { const ex = e2[0] - e1[0], ey = e2[1] - e1[1], den = ex * n[0] + ey * n[1]; if (den !== 0) out.push([e1[0] + (pn / den) * ex, e1[1] + (pn / den) * ey]); else cin = pin; }
    if (cin) out.push(e2); pn = num; pin = cin; e1 = e2; } return out; }
export default (el: HTMLElement, animated: boolean) => {
  let drag: V | null = null, star = true; const N = 360;
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "A shape (blue outline) is clipped against a convex hexagon (dashed), one hexagon edge per pass, the way Jolt's ClipPolyVsPoly does it. Each pass walks the corners, keeps the ones on the inner side of that edge and adds a new corner (orange) wherever an edge crosses it. The filled orange shape is the result after the passes shown. Drag to move the shape; the button switches between a concave star and a square.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const t = (k / N) * Math.PI * 2, R = Math.min(w, h) * 0.3, cx = w / 2, cy = h / 2 + 8;
      const hex: V[] = []; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3; hex.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); }
      const sc: V = drag ?? [cx + Math.cos(t) * R * 0.55, cy + Math.sin(t * 2) * R * 0.35]; const shape: V[] = [];
      if (star) for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + t * 0.5, r = (i % 2 ? 0.45 : 1) * R * 0.9; shape.push([sc[0] + Math.cos(a) * r, sc[1] + Math.sin(a) * r]); }
      else for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + t * 0.5 + 0.78; shape.push([sc[0] + Math.cos(a) * R * 0.8, sc[1] + Math.sin(a) * R * 0.8]); }
      const passes = Math.min(6, Math.floor(((k % 120) / 120) * 8)); let cur = shape; const added: V[] = [];
      for (let i = 0; i < passes && cur.length; i++) { const a = hex[i], b = hex[(i + 1) % 6]; const n: V = [-(b[1] - a[1]), b[0] - a[0]]; const nx = clipPlane(cur, a, n); for (const p of nx) if (!cur.some((q) => q[0] === p[0] && q[1] === p[1])) added.push(p); cur = nx.length >= 3 ? nx : []; }
      ctx.setLineDash([6, 5]); ctx.strokeStyle = c.mut; ctx.lineWidth = 1.5; ctx.beginPath(); hex.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
      if (passes > 0 && passes <= 6) { const a = hex[passes - 1], b = hex[passes % 6]; ctx.strokeStyle = c.a2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      ctx.strokeStyle = c.a1; ctx.lineWidth = 1.5; ctx.beginPath(); shape.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.stroke();
      if (cur.length >= 3) { ctx.fillStyle = "rgba(255,180,84,0.35)"; ctx.strokeStyle = c.a2; ctx.lineWidth = 2; ctx.beginPath(); cur.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      for (const p of added) { if (!cur.includes(p)) continue; ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(p[0], p[1], 3.5, 0, Math.PI * 2); ctx.fill(); }
      text(ctx, "passes: " + passes + " of 6   corners: " + shape.length + " in, " + cur.length + " out", 8, 16, c.ink, 11);
      text(ctx, passes === 0 ? "unclipped" : passes < 6 ? "clipping against edge " + passes : "done: inside the hexagon", 8, 32, c.mut, 11); },
    pointer(x, y, kind) { if (kind === "up") { drag = null; return true; } drag = [x, y]; return true; },
    extra(bar, refresh) { const b = btn(bar, "Shape: star", () => { star = !star; b.textContent = "Shape: " + (star ? "star" : "square"); refresh(); }); } };
  return run(el, d, animated);
};
