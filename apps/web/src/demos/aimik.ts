import { run, C, text, slider, type Demo } from "./kit.ts";
// Aim IK on a spine-neck-head chain, a 2D port of ozz-animation's IKAimJob and its look-at sample (MIT). Per joint, in the
// joint's own frame: the forward is corrected for the eye offset by sliding from the offset along forward to the sphere
// through the target (unreachable if the offset reaches past it), the aim angle turns that forward onto the target, and
// the weight blends from identity by normalised lerp of the quaternion. Joints run head first; forward and offset are
// carried through the previous correction into the next joint's frame; the last joint (the spine) gets weight 1.
// In 2D the pole/roll step has nothing to do, so it is left out. A gentle idle sway stands in for the animation.
type V = [number, number];
const rot = (p: V, a: number): V => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
export function aimAngle(fwd: V, off: V, t: V): number | null { const aol = fwd[0] * off[0] + fwd[1] * off[1], acl2 = off[0] ** 2 + off[1] ** 2 - aol * aol, r2 = t[0] ** 2 + t[1] ** 2;
  if (acl2 > r2 || r2 === 0) return null; const ail = Math.sqrt(r2 - acl2); const f: V = [off[0] + fwd[0] * (ail - aol), off[1] + fwd[1] * (ail - aol)]; return Math.atan2(f[0] * t[1] - f[1] * t[0], f[0] * t[0] + f[1] * t[1]); }
export const nlerpAngle = (a: number, w: number) => (w >= 1 ? a : 2 * Math.atan2(w * Math.sin(a / 2), 1 - w + w * Math.cos(a / 2)));
export default (el: HTMLElement, animated: boolean) => {
  const F = 600; let jw = 0.35, ik = 1; const LEN = [0, 0.55, 0.32, 0.22]; const FWD: V = [1, 0], EYE: V = [0.1, 0.06];
  const d: Demo = { frames: F, fps: 30, aspect: 0.66, caption: "A character's spine, neck and head turning to look at a moving target. Each joint takes only part of the turn, starting from the head, and the spine at the end of the chain takes whatever is left so the eyes land exactly on the target. The orange line is the eye ray. When the target comes closer to the head than the eyes are, it cannot be aimed at and the correction drops out", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const t = (k / F) * Math.PI * 2; const S = Math.min(w, h * 1.5) * 0.42, ox = w * 0.28, oy = h * 0.9; const P = (p: V): V => [ox + p[0] * S, oy - p[1] * S];
      const tgt: V = [0.55 + 0.75 * Math.cos(t), 1.15 + 0.55 * Math.sin(2 * t)];
      // local angles from the "animation": the chain stands roughly upright and sways
      const local = [Math.PI / 2 + 0.06 * Math.sin(t * 3), -0.15 + 0.05 * Math.sin(t * 2 + 1), -0.25 + 0.05 * Math.sin(t * 4), -0.2];
      const fk = (loc: number[]) => { const pos: V[] = [[0, 0]], ang: number[] = []; let a = 0; for (let i = 0; i < 4; i++) { a += loc[i]; ang.push(a); if (i < 3) { const p = pos[i]; pos.push([p[0] + Math.cos(a) * LEN[i + 1], p[1] + Math.sin(a) * LEN[i + 1]]); } } return { pos, ang }; };
      const before = fk(local); const loc = local.slice(); let reached = true;
      if (ik) { const chain = [3, 2, 1]; const m = before; let fwd: V = FWD, off: V = EYE, prev = -1, corr = 0;
        for (let i = 0; i < chain.length; i++) { const j = chain[i]; const jp = m.pos[j], ja = m.ang[j];
          if (i > 0) { const pa = m.ang[prev], pp = m.pos[prev]; const fm = rot(rot(fwd, corr), pa), om0 = rot(rot(off, corr), pa); const om: V = [pp[0] + om0[0], pp[1] + om0[1]]; fwd = rot(fm, -ja); off = rot([om[0] - jp[0], om[1] - jp[1]], -ja); }
          const tl = rot([tgt[0] - jp[0], tgt[1] - jp[1]], -ja); const a = aimAngle(fwd, off, tl); if (a === null) { if (i === 0) reached = false; corr = 0; } else corr = nlerpAngle(a, i === chain.length - 1 ? 1 : jw); loc[j] += corr; prev = j; } }
      const after = fk(loc);
      const draw = (r: { pos: V[]; ang: number[] }, col: string, lw: number) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(...P([0, -0.25])); r.pos.forEach((p) => ctx.lineTo(...P(p))); const hp = r.pos[3], ha = r.ang[3]; const tip = [hp[0] + Math.cos(ha) * LEN[3], hp[1] + Math.sin(ha) * LEN[3]] as V; ctx.lineTo(...P(tip)); ctx.stroke(); r.pos.forEach((p) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(...P(p), 4, 0, 7); ctx.fill(); }); };
      draw(before, c.line, 3); draw(after, c.a1, 3);
      const hp = after.pos[3], ha = after.ang[3]; const eye = rot(EYE, ha), ew: V = [hp[0] + eye[0], hp[1] + eye[1]], ef = rot(FWD, ha);
      ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(...P(ew), 3, 0, 7); ctx.fill(); ctx.strokeStyle = c.a2; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(...P(ew)); ctx.lineTo(...P([ew[0] + ef[0] * 2.4, ew[1] + ef[1] * 2.4])); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(...P(tgt), 6, 0, 7); ctx.fill();
      const turn = (i: number) => ((loc[i] - local[i]) * 180 / Math.PI).toFixed(0);
      text(ctx, "grey: animation only   blue: with aim IK", 8, 16, c.mut, 11);
      text(ctx, "turn added  head " + turn(3) + "\u00b0  neck " + turn(2) + "\u00b0  spine " + turn(1) + "\u00b0", 8, 32, c.ink, 11);
      text(ctx, reached ? "target reached" : "target inside the eye offset: not reached, no correction", 8, h - 8, reached ? c.mut : c.a2, 11);
    }, extra(bar, refresh) { slider(bar, "joint weight", 0, 1, 0.05, jw, (v) => { jw = v; refresh(); }); slider(bar, "IK on", 0, 1, 1, ik, (v) => { ik = v; refresh(); }); } };
  return run(el, d, animated);
};
