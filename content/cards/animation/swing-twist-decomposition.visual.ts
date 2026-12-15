import { define, backdrop, tag, vignette, pal, camera, project, type V3 } from "../../../packages/visuals/src/kit.ts";
// Swing-twist decomposition following Jolt Quat::GetSwingTwist (MIT): 160 random joint rotations of a bone along x are
// split into swing (tilt of the bone axis) and twist (roll about it); the swing is clamped into a 60-degree cone (its
// (y, z) into a circle of radius sin(30 deg)) and the twist to +-45 degrees, as Jolt's ClampSwingTwist does with equal
// cone radii. Each bone tip is drawn where the raw rotation puts it, joined to where the clamped rotation puts it.
type Q = [number, number, number, number];
const mul = (a: Q, b: Q): Q => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const rot = (q: Q, v: V3): V3 => { const p = mul(mul(q, [v[0], v[1], v[2], 0]), [-q[0], -q[1], -q[2], q[3]]); return [p[0], p[1], p[2]]; };
function split(q: Q) { const [x, y, z, w] = q; const s = Math.sqrt(w * w + x * x); if (s === 0) return { sw: q, tw: [0, 0, 0, 1] as Q }; return { tw: [x / s, 0, 0, w / s] as Q, sw: [0, (w * y - x * z) / s, (w * z + x * y) / s, s] as Q }; }
type S = { items: { raw: Q; cl: Q; clamped: boolean }[] };
const CONE = Math.PI / 3, TW = Math.PI / 4;
export default define<S>({ domain: "animation", seed: 21, params: { rotations: 160, coneDeg: 60, twistDeg: 45 }, illustrative: false, animated: false,
  alt: "A shoulder joint at the centre of a dark 3D space with a translucent cone opening along the x axis, the swing limit. One hundred and sixty thin bones radiate from the joint, one per random joint rotation, each with a small orange fin showing its roll. Bones whose rotation is inside the limits are bright; for those outside, a faint bone shows the raw rotation and a line runs from its tip to the clamped tip on the cone's rim. A label counts how many rotations were clamped.",
  setup: (rand) => { const items: S["items"] = [];
    for (let i = 0; i < 160; i++) { let u = [rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1]; const L = Math.hypot(...u); u = u.map((v) => v / L); let q = u as Q; // bias towards the rest pose
      q = [q[0] * 0.9, q[1] * 0.55, q[2] * 0.55, Math.abs(q[3]) + 0.8] as Q; const l2 = Math.hypot(...q); q = q.map((v) => v / l2) as Q;
      let { sw, tw } = split(q); if (sw[3] < 0) sw = sw.map((v) => -v) as Q; if (tw[3] < 0) tw = tw.map((v) => -v) as Q; let clamped = false;
      const st = Math.sin(TW / 2); if (Math.abs(tw[0]) > st) { const a = (Math.sign(tw[0]) * TW) / 2; tw = [Math.sin(a), 0, 0, Math.cos(a)]; clamped = true; }
      const r = Math.sin(CONE / 2), l = Math.hypot(sw[1], sw[2]); if (l > r) { const y = (sw[1] / l) * r, z = (sw[2] / l) * r; sw = [0, y, z, Math.sqrt(1 - y * y - z * z)]; clamped = true; }
      items.push({ raw: q, cl: mul(sw, tw), clamped }); }
    return { items }; },
  draw(g, s) { backdrop(g, "animation", true); const p = pal("animation"); const { ctx } = g; const cam = camera([4.2, 1.5, 2.4], [0.9, 0, 0], 50); const P = (v: V3) => project(cam, v); const o = P([0, 0, 0]); const L = 2.1;
    ctx.strokeStyle = "rgba(255,255,255,0.10)"; ctx.lineWidth = 1; for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; const rim: V3 = [Math.cos(CONE) * L, Math.sin(CONE) * Math.cos(a) * L, Math.sin(CONE) * Math.sin(a) * L]; const e = P(rim); ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(e[0], e[1]); ctx.stroke(); }
    ctx.strokeStyle = p.a; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.4; ctx.beginPath(); for (let k = 0; k <= 64; k++) { const a = (k / 64) * Math.PI * 2; const e = P([Math.cos(CONE) * L, Math.sin(CONE) * Math.cos(a) * L, Math.sin(CONE) * Math.sin(a) * L]); if (k) ctx.lineTo(e[0], e[1]); else ctx.moveTo(e[0], e[1]); } ctx.stroke(); ctx.globalAlpha = 1;
    let n = 0; for (const it of s.items) { const tip = P(rot(it.cl, [L, 0, 0])); if (it.clamped) { n++; const raw = P(rot(it.raw, [L, 0, 0])); ctx.strokeStyle = "rgba(234,241,248,0.14)"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(raw[0], raw[1]); ctx.stroke(); ctx.strokeStyle = "rgba(255,180,84,0.6)"; ctx.setLineDash([2, 2]); ctx.beginPath(); ctx.moveTo(raw[0], raw[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); ctx.setLineDash([]); }
      ctx.strokeStyle = it.clamped ? p.glow : "rgba(234,241,248,0.7)"; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
      const m = rot(it.cl, [L * 0.8, 0, 0]), f = rot(it.cl, [0, 0.16, 0]); const a = P(m), b = P([m[0] + f[0], m[1] + f[1], m[2] + f[2]]); ctx.strokeStyle = "#ffb454"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    ctx.fillStyle = "#ffffff"; ctx.shadowColor = p.glow; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(o[0], o[1], 5, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    tag(g, s.items.length + " joint rotations, " + n + " clamped to a 60 degree swing cone and +-45 degree twist; orange fins show roll", 320, 344, { align: "center", size: 10, maxW: 600 });
    vignette(g, 0.18); tag(g, "Swing-twist: limit the bone's tilt and its roll separately", 16, 16, { maxW: 600, color: p.glow }); } });
