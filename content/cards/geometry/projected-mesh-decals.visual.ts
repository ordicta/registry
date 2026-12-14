import { define, backdrop, tag, vignette, pal, camera, project, drawTris, type Tri, type V3, type RGB } from "../../../packages/visuals/src/kit.ts";
// Projected mesh decals as in three.js DecalGeometry: the triangles of a wavy height-field mesh are moved into each
// projector's box space, clipped against the box's six faces (0 corners out keep, 1 out two triangles, 2 out one,
// 3 out drop), given uv = 0.5 + x / width, 0.5 + y / height, and moved back. Four decals, each a checker picture by
// uv, sit on the mesh at different positions, sizes and spins; the projector boxes are drawn as outlines.
const G = 28, S = 6;
const hgt = (x: number, z: number) => 0.55 * Math.sin(x * 1.1) * Math.cos(z * 0.9) + 0.25 * Math.sin(z * 2.1 + x * 0.7);
type DV = { p: V3 };
function clip(vs: DV[], ax: number, sg: number, half: number): DV[] { const out: DV[] = []; const dd = (v: DV) => v.p[ax] * sg - half; const cut = (a: DV, b: DV): DV => { const d0 = dd(a), d1 = dd(b), s = d0 / (d0 - d1); return { p: [a.p[0] + s * (b.p[0] - a.p[0]), a.p[1] + s * (b.p[1] - a.p[1]), a.p[2] + s * (b.p[2] - a.p[2])] }; };
  for (let i = 0; i < vs.length; i += 3) { const t = [vs[i], vs[i + 1], vs[i + 2]], o = t.map((v) => dd(v) > 0), n = o.filter(Boolean).length;
    if (n === 0) out.push(...t); else if (n === 1) { const k = o.indexOf(true), a = t[(k + 1) % 3], b = t[(k + 2) % 3], c1 = cut(t[k], a), c2 = cut(t[k], b); out.push(a, b, c1, c1, b, c2); } else if (n === 2) { const k = o.indexOf(false), a = t[k]; out.push(a, cut(a, t[(k + 1) % 3]), cut(a, t[(k + 2) % 3])); } } return out; }
interface St { tris: Tri[]; dec: Tri[]; boxes: [V3, V3][]; counts: number[] }
export default define<St>({ domain: "geometry", seed: 24, params: { grid: 28, decals: 4 }, illustrative: false, animated: false,
  alt: "A wavy grey surface made of small triangles, lit from the upper left, with four checkered decals lying on it in orange and pale tones. Each decal bends over the ridges and hollows under it, its squares stretching slightly where the surface slopes, and each sits inside a thin cyan outline of the box that projected it. One decal is turned at an angle and one is much larger and wraps over a whole ridge.",
  setup: () => { const P = (i: number, j: number): V3 => { const x = -S / 2 + (i / G) * S, z = -S / 2 + (j / G) * S; return [x, hgt(x, z), z]; }; const base: V3[] = [];
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) base.push(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j), P(i + 1, j + 1), P(i, j + 1));
    const tris: Tri[] = [], dec: Tri[] = []; for (let i = 0; i < base.length; i += 3) tris.push({ a: base[i], b: base[i + 1], c: base[i + 2], col: [0.42, 0.45, 0.5] as RGB, edge: "rgba(255,255,255,0.08)" });
    const decals = [[-1.6, -0.8, 1.1, 0.3], [0.9, -1.2, 1.0, 1.0], [0.2, 1.0, 2.2, -0.4], [-1.9, 1.6, 0.8, 0.8]]; const boxes: [V3, V3][] = []; const counts: number[] = [];
    for (const [cx, cz, size, rot] of decals) { const cy = hgt(cx, cz), cr = Math.cos(rot), sr = Math.sin(rot), depth = 1.2;
      const toB = (v: V3): V3 => { const x = v[0] - cx, y = v[1] - cy, z = v[2] - cz; return [x * cr + z * sr, -x * sr + z * cr, y]; }; const fromB = (b: V3): V3 => [b[0] * cr - b[1] * sr + cx, b[2] + cy + 0.004, b[0] * sr + b[1] * cr + cz];
      let dv: DV[] = base.map((q) => ({ p: toB(q) })); for (const [ax, sg, hf] of [[0, 1, size / 2], [0, -1, size / 2], [1, 1, size / 2], [1, -1, size / 2], [2, 1, depth / 2], [2, -1, depth / 2]] as [number, number, number][]) dv = clip(dv, ax, sg, hf); counts.push(dv.length / 3);
      for (let i = 0; i < dv.length; i += 3) { const b = [dv[i].p, dv[i + 1].p, dv[i + 2].p]; const u = (b[0][0] + b[1][0] + b[2][0]) / 3 / size + 0.5, v = (b[0][1] + b[1][1] + b[2][1]) / 3 / size + 0.5; const chk = (Math.floor(u * 5) + Math.floor(v * 5)) % 2; dec.push({ a: fromB(b[0]), b: fromB(b[1]), c: fromB(b[2]), col: chk ? ([1, 0.58, 0.2] as RGB) : ([0.95, 0.9, 0.8] as RGB) }); }
      boxes.push([[cx, cy, cz], [size, depth, rot]]); }
    return { tris, dec, boxes, counts }; },
  draw(g, s) { backdrop(g, "geometry"); const p = pal("geometry"); const cam = camera([0, 5.2, 6.4], [0, -0.3, 0], 42); drawTris(g, cam, s.tris, { light: [-0.5, 0.8, 0.4], ambient: 0.35 }); drawTris(g, cam, s.dec, { light: [-0.5, 0.8, 0.4], ambient: 0.45 }); // decal mesh drawn after its surface, as a decal pass with depth offset would be
    const ctx = g.ctx; ctx.strokeStyle = "rgba(92,225,230,0.85)"; ctx.lineWidth = 1.2; for (const [[cx, cy, cz], [size, depth, rot]] of s.boxes) { const cr = Math.cos(rot), sr = Math.sin(rot); const C: [number, number][] = []; for (const yy of [-depth / 2, depth / 2]) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const bx = (a * size) / 2, bz = (b * size) / 2; const q = project(cam, [bx * cr - bz * sr + cx, yy + cy, bx * sr + bz * cr + cz]); C.push([q[0], q[1]]); }
      for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) { ctx.beginPath(); ctx.moveTo(C[a][0], C[a][1]); ctx.lineTo(C[b][0], C[b][1]); ctx.stroke(); } }
    vignette(g, 0.3); tag(g, "Four projected decals clipped onto a wavy mesh: " + s.counts.join(", ") + " triangles each", 16, 24, { maxW: 610, color: p.glow }); tag(g, "uv from the projector box, so each picture follows the surface", 320, 338, { align: "center", size: 10, maxW: 420 }); } });
