import { run, C, text, btn, slider, type Demo } from "./kit.ts";
// Analytic two-bone IK in 2D, following ozz-animation's IKTwoBoneJob: soften the target distance past soften x chain
// length with 1 - 3^4 / (alpha + 3)^4, get the middle joint angle from the law of cosines, then swing the chain about
// the start joint so the end lands on the (softened) target. The bend side plays the role of the pole vector. The
// target loops through the reach: inside, past full length (softening eases the arm out instead of snapping it
// straight) and closer than the difference of the bone lengths (the arm folds as far as it can). Drag the target.
type P = [number, number];
export function softenLen(L1: number, L2: number, dist: number, s: number) { const chain = L1 + L2, da = chain * Math.min(1, Math.max(0, s)), ds = chain - da; let len = dist;
  if (dist > da && dist > 0 && ds > 0) { const a = (dist - da) / ds; len = da + ds - ds * (81 / Math.pow(a + 3, 4)); }
  return { len, reached: !(dist > da) && dist > Math.abs(L1 - L2), da }; }
export function solve2(L1: number, L2: number, start: P, target: P, s: number, bend: number) {
  const dx = target[0] - start[0], dy = target[1] - start[1], dist = Math.hypot(dx, dy); const so = softenLen(L1, L2, dist, s); const c = Math.min(so.len, L1 + L2);
  const mid = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + L2 * L2 - c * c) / (2 * L1 * L2))));
  const a = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + c * c - L2 * L2) / (2 * L1 * (c || 1e-9))))); const base = Math.atan2(dy, dx), th1 = base + bend * a;
  const m: P = [start[0] + L1 * Math.cos(th1), start[1] + L1 * Math.sin(th1)]; const th2 = th1 - bend * (Math.PI - mid); const e: P = [m[0] + L2 * Math.cos(th2), m[1] + L2 * Math.sin(th2)];
  return { dist, len: c, reached: so.reached, da: so.da, mid, m, e, th1, th2 };
}
export default (el: HTMLElement, animated: boolean) => {
  const L1 = 1, L2 = 0.75; let soft = 0.9, bend = 1, manual: P | null = null, drag = false; const F = 360; let view = { ox: 0, oy: 0, s: 1 }; let tgt: P = [1, 0];
  const path = (k: number): P => { const a = (k / F) * Math.PI * 2; return [0.25 + 1.65 * Math.cos(a) * (0.75 + 0.25 * Math.cos(2 * a)), 0.95 * Math.sin(2 * a) - 0.15]; };
  const d: Demo = { frames: F, fps: 30, aspect: 0.8, caption: "A two-bone arm reaching a moving target in one step: law of cosines for the elbow, one swing at the shoulder, and softening near full reach", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = Math.min((w - 20) / 4.4, (h - 80) / 3.2); view = { ox: w * 0.36, oy: 30 + (h - 80) / 2, s };
      const X = (p: P): [number, number] => [view.ox + p[0] * s, view.oy - p[1] * s]; tgt = manual ?? path(k); const r = solve2(L1, L2, [0, 0], tgt, soft, bend);
      const ring = (rad: number, col: string, dash: number[]) => { ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(view.ox, view.oy, rad * s, 0, 6.283); ctx.stroke(); ctx.setLineDash([]); };
      ring(L1 + L2, c.line, []); ring(r.da, c.a3, [4, 4]); ring(Math.abs(L1 - L2), c.line, [2, 3]);
      ctx.setLineDash([3, 4]); ctx.strokeStyle = c.mut; ctx.beginPath(); ctx.moveTo(...X([0, 0])); ctx.lineTo(...X(tgt)); ctx.stroke(); ctx.setLineDash([]);
      // the triangle: start, middle, end
      ctx.fillStyle = c.a1; ctx.globalAlpha = 0.12; ctx.beginPath(); ctx.moveTo(...X([0, 0])); ctx.lineTo(...X(r.m)); ctx.lineTo(...X(r.e)); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
      ctx.lineCap = "round"; ctx.strokeStyle = c.a1; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(...X([0, 0])); ctx.lineTo(...X(r.m)); ctx.stroke(); ctx.strokeStyle = c.a2; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(...X(r.m)); ctx.lineTo(...X(r.e)); ctx.stroke(); ctx.lineCap = "butt";
      for (const p of [[0, 0] as P, r.m, r.e]) { ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(...X(p), 4.5, 0, 6.283); ctx.fill(); }
      // middle joint angle arc
      const [mx, my] = X(r.m); const a0 = Math.atan2(-(0 - r.m[1]), 0 - r.m[0]), a1 = Math.atan2(-(r.e[1] - r.m[1]), r.e[0] - r.m[0]); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(mx, my, 16, Math.min(a0, a1), Math.max(a0, a1), Math.abs(a0 - a1) > Math.PI); ctx.stroke();
      text(ctx, ((r.mid * 180) / Math.PI).toFixed(0) + " deg", mx + 18, my - 12, c.ink, 10);
      const [tx, ty] = X(tgt); ctx.strokeStyle = r.reached ? c.a1 : c.a2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx - 7, ty); ctx.lineTo(tx + 7, ty); ctx.moveTo(tx, ty - 7); ctx.lineTo(tx, ty + 7); ctx.stroke();
      text(ctx, "target " + r.dist.toFixed(2) + " away, arm reaches " + r.len.toFixed(2) + " of " + (L1 + L2).toFixed(2) + (r.reached ? " (reached)" : " (not reached)"), 10, 16, c.ink, 11);
      text(ctx, "elbow angle = acos((a\u00b2 + b\u00b2 - d\u00b2) / 2ab), bones a = " + L1 + ", b = " + L2, 10, h - 36, c.mut, 10);
      text(ctx, "rings: full reach, softening starts (" + soft.toFixed(2) + " x length), closest reach", 10, h - 22, c.mut, 10);
      text(ctx, manual ? "dragging the target (Reset to resume)" : "drag the target", 10, h - 8, c.mut, 10); },
    pointer(x, y, kind) { const wx = (x - view.ox) / view.s, wy = -(y - view.oy) / view.s;
      if (kind === "down") { drag = Math.hypot(wx - tgt[0], wy - tgt[1]) < 0.5 || manual !== null; if (drag) manual = [wx, wy]; return drag; }
      if (kind === "move" && drag) { manual = [wx, wy]; return true; } if (kind === "up") { const was = drag; drag = false; return was; } return false; },
    extra(bar, refresh) { slider(bar, "soften", 0.6, 1, 0.05, soft, (v) => { soft = v; refresh(); }); btn(bar, "Flip bend", () => { bend = -bend; refresh(); }); btn(bar, "Reset", () => { manual = null; refresh(); }); } };
  return run(el, d, animated);
};
