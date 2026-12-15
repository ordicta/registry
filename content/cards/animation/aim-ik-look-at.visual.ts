import { define, backdrop, tag, vignette, pal, glowLine, dot } from "../../../packages/visuals/src/kit.ts";
// Aim IK on a spine-neck-head chain, a 2D port of ozz-animation's IKAimJob as used by its look-at sample: per joint the
// forward is corrected for the eye offset (slide from the offset along forward to the target sphere), the aim angle turns
// it onto the target, and the weight blends from identity by normalised lerp; head first, forward and offset carried
// through each correction, last joint weight 1. Seven target positions along an arc each get their own solved pose.
type V = [number, number];
const rot = (p: V, a: number): V => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
const aim = (f0: V, off: V, t: V) => { const aol = f0[0] * off[0] + f0[1] * off[1], acl2 = off[0] ** 2 + off[1] ** 2 - aol * aol, r2 = t[0] ** 2 + t[1] ** 2; if (acl2 > r2) return 0; const s = Math.sqrt(r2 - acl2) - aol, f: V = [off[0] + f0[0] * s, off[1] + f0[1] * s]; return Math.atan2(f[0] * t[1] - f[1] * t[0], f[0] * t[0] + f[1] * t[1]); };
const nl = (a: number, w: number) => (w >= 1 ? a : 2 * Math.atan2(w * Math.sin(a / 2), 1 - w + w * Math.cos(a / 2)));
const LEN = [0, 0.55, 0.32, 0.22], FWD: V = [1, 0], EYE: V = [0.1, 0.06];
const fk = (loc: number[]) => { const pos: V[] = [[0, 0]], ang: number[] = []; let a = 0; for (let i = 0; i < 4; i++) { a += loc[i]; ang.push(a); if (i < 3) pos.push([pos[i][0] + Math.cos(a) * LEN[i + 1], pos[i][1] + Math.sin(a) * LEN[i + 1]]); } return { pos, ang }; };
function solve(tgt: V, jw: number) { const local = [Math.PI / 2, -0.15, -0.25, -0.2], m = fk(local), loc = local.slice(); let fwd = FWD, off = EYE, prev = -1, corr = 0; const ch = [3, 2, 1];
  for (let i = 0; i < 3; i++) { const j = ch[i], jp = m.pos[j], ja = m.ang[j]; if (i > 0) { const pa = m.ang[prev], pp = m.pos[prev], fm = rot(rot(fwd, corr), pa), om = rot(rot(off, corr), pa); fwd = rot(fm, -ja); off = rot([pp[0] + om[0] - jp[0], pp[1] + om[1] - jp[1]], -ja); }
    corr = nl(aim(fwd, off, rot([tgt[0] - jp[0], tgt[1] - jp[1]], -ja)), i === 2 ? 1 : jw); loc[j] += corr; prev = j; } return { rest: m, out: fk(loc), turns: [3, 2, 1].map((j) => ((loc[j] - local[j]) * 180) / Math.PI) }; }
export default define<{ t: V; r: ReturnType<typeof solve> }[]>({ domain: "animation", seed: 12, params: { jointWeight: 0.35, targets: 7, chain: "head, neck, spine" }, illustrative: true, animated: false,
  alt: "Seven overlaid side-view poses of a simple spine, neck and head chain, each solved to look at one of seven target dots spread along an arc from low in front to high overhead. The resting pose is drawn faintly in grey. In every solved pose a dashed eye ray, drawn along the head's forward direction from just in front of the head, ends on its target; the head takes the largest share of each turn, the neck less and the spine the remainder.",
  setup: () => { const out: { t: V; r: ReturnType<typeof solve> }[] = []; for (let i = 0; i < 7; i++) { const a = -0.55 + (i / 6) * 1.9; const t: V = [0.15 + 1.25 * Math.cos(a), 0.95 + 1.0 * Math.sin(a)]; out.push({ t, r: solve(t, 0.35) }); } return out; },
  draw(g, s) { backdrop(g, "animation"); const p = pal("animation"); const { ctx } = g; const S = 125, ox = 230, oy = 305; const P = (q: V): [number, number] => [ox + q[0] * S, oy - q[1] * S];
    const chainPts = (r: { pos: V[]; ang: number[] }) => { const hp = r.pos[3], ha = r.ang[3]; return [...r.pos, [hp[0] + Math.cos(ha) * LEN[3], hp[1] + Math.sin(ha) * LEN[3]] as V].map(P); };
    glowLine(ctx, [P([0, -0.3]), ...chainPts(s[0].r.rest)], "rgba(200,210,220,0.35)", 3, 0);
    s.forEach(({ t, r }, i) => { const col = i % 2 ? p.a : p.b; const hp = r.out.pos[3], ha = r.out.ang[3], e = rot(EYE, ha), ew: V = [hp[0] + e[0], hp[1] + e[1]];
      ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = col; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.2; const ef = rot(FWD, ha), L = Math.hypot(t[0] - ew[0], t[1] - ew[1]); ctx.beginPath(); ctx.moveTo(...P(ew)); ctx.lineTo(...P([ew[0] + ef[0] * L, ew[1] + ef[1] * L])); ctx.stroke(); ctx.restore();
      glowLine(ctx, [P([0, -0.3]), ...chainPts(r.out)], col, 2.2, 6); r.out.pos.forEach((q) => dot(ctx, ...P(q), 2.6, col)); dot(ctx, ...P(t), 5, p.glow, 10); });
    const last = s[s.length - 1].r.turns; tag(g, "last target: head " + last[0].toFixed(0) + "\u00b0, neck " + last[1].toFixed(0) + "\u00b0, spine " + last[2].toFixed(0) + "\u00b0 added", 16, 340, { size: 10, maxW: 330 });
    tag(g, "joint weight 0.35, spine (last) 1.0", 624, 340, { align: "right", size: 10 });
    vignette(g, 0.2); tag(g, "Aim IK: one chain solved for seven targets; every eye ray hits its target", 16, 16, { maxW: 600, color: p.glow }); } });
