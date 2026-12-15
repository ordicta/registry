import { run, C, text, slider, btn, type Demo } from "./kit.ts";
// Wide lines following three.js LineMaterial's screen-space branch (examples/jsm/lines/LineMaterial.js, MIT): each
// segment of a turning 3D helix is projected, its screen direction is found, and the corners of a body quad and two cap
// quads are pushed out by the perpendicular (and the direction for caps) times half the pixel width. Caps are cut to
// half-discs. The width stays the same on screen at every depth. "Show quads" outlines the per-segment geometry.
type V = [number, number, number];
export function widen(a: [number, number], b: [number, number], width: number) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; const d = [dx / l, dy / l], n = [d[1], -d[0]], h = width / 2;
  return { body: [[a[0] + n[0] * h, a[1] + n[1] * h], [b[0] + n[0] * h, b[1] + n[1] * h], [b[0] - n[0] * h, b[1] - n[1] * h], [a[0] - n[0] * h, a[1] - n[1] * h]] as [number, number][], d, n, h }; }
export default (el: HTMLElement, animated: boolean) => {
  let width = 10, quads = false; const N = 360;
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "Wide lines: a 3D helix of segments turns in front of the camera; each segment becomes a quad with round caps pushed out to a constant width in pixels, the same near and far",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const a = (k / N) * Math.PI * 2; const f = h * 1.1;
      const P: V[] = []; for (let i = 0; i <= 40; i++) { const t = (i / 40) * Math.PI * 4; P.push([Math.cos(t) * 1.2, (i / 40 - 0.5) * 2.2, Math.sin(t) * 1.2]); }
      const proj = (p: V): [number, number, number] => { const x = p[0] * Math.cos(a) - p[2] * Math.sin(a), z = p[0] * Math.sin(a) + p[2] * Math.cos(a) + 4.2; return [w / 2 + (x * f) / z, h / 2 - (p[1] * f) / z, z]; };
      const S = P.map(proj); const order = S.slice(0, -1).map((_, i) => i).sort((i, j) => S[j][2] + S[j + 1][2] - S[i][2] - S[i + 1][2]);
      for (const i of order) { const A = S[i], B = S[i + 1]; const g = widen([A[0], A[1]], [B[0], B[1]], width); const depth = Math.min(1, Math.max(0, (6 - (A[2] + B[2]) / 2) / 3));
        ctx.fillStyle = c.a1; ctx.globalAlpha = 0.45 + 0.55 * depth; ctx.beginPath(); g.body.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(A[0], A[1], g.h, 0, Math.PI * 2); ctx.arc(B[0], B[1], g.h, 0, Math.PI * 2); ctx.fill();
        if (quads) { ctx.globalAlpha = 1; ctx.strokeStyle = c.a2; ctx.lineWidth = 1; ctx.beginPath(); g.body.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.stroke();
          const [dx, dy] = g.d, hh = g.h; for (const [p, sg] of [[A, -1], [B, 1]] as [[number, number, number], number][]) { const e = g.body; const q = sg < 0 ? [e[0], e[3]] : [e[1], e[2]]; ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); ctx.lineTo(q[0][0] + dx * hh * sg, q[0][1] + dy * hh * sg); ctx.lineTo(q[1][0] + dx * hh * sg, q[1][1] + dy * hh * sg); ctx.lineTo(q[1][0], q[1][1]); ctx.stroke(); void p; } } }
      ctx.globalAlpha = 1; text(ctx, "41 points, 40 segments, width " + width + " px at every depth", 8, 16, c.ink, 11); },
    extra(bar, refresh) { slider(bar, "width px", 1, 30, 1, width, (x) => { width = x; refresh(); }); const b = btn(bar, "Show quads", () => { quads = !quads; b.textContent = quads ? "Hide quads" : "Show quads"; refresh(); }); } };
  return run(el, d, animated);
};
