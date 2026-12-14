import { define, backdrop, tag, vignette, pixels, pal, type V3 } from "../../../packages/visuals/src/kit.ts";
// Per-vertex tangents as in three.js BufferGeometry.computeTangents, computed for a UV sphere (48 x 24) whose right
// half reuses the left half's texture mirrored (u runs backwards), with split vertices on the mirror seam. Each pixel
// ray-hits the sphere, interpolates the vertex tangent (with its w sign) of the nearest grid cell, rebuilds the
// bitangent as w (n x t) and perturbs the normal with a procedural tangent-space normal map of round studs.
// Left sphere: w used, so both halves light alike. Right sphere: w ignored (always +1), so the mirrored half's studs
// light from the wrong side. A light from the upper left.
type T4 = [number, number, number, number];
interface S { tan: T4[]; nx: number; ny: number }
const NX = 48, NY = 24;
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const sph = (i: number, j: number): V3 => { const ph = (i / NX) * Math.PI * 2 - Math.PI, th = (j / NY) * Math.PI; return [Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph)]; };
const uvOf = (i: number, j: number): [number, number] => { const h = NX / 2; return [i <= h ? i / h : (NX - i) / h, 1 - j / NY]; }; // mirrored: right half u = 1..0
export default define<S>({ domain: "geometry", seed: 2, params: { columns: NX, rows: NY, mirrored: true }, illustrative: true, animated: false,
  alt: "Two warm grey spheres covered in a grid of small round studs from a normal map, lit from the upper left. On the left sphere every stud is lit on its upper-left side and shadowed on its lower-right, across both halves of the sphere, even though the right half uses the texture mirrored. On the right sphere the shader ignores the tangent's handedness sign, and on its mirrored half the studs are lit from the opposite side, so they look like dents, with a visible change where the two halves meet down the middle.",
  setup: () => { // build an indexed grid with split vertices at the mirror seam (column NX/2 appears twice) and run computeTangents
    const pos: V3[] = [], nrm: V3[] = [], uv: [number, number][] = [], id: number[] = [], vid: number[][] = [];
    for (let j = 0; j <= NY; j++) { vid.push([]); for (let i = 0; i <= NX + 1; i++) { const gi = i <= NX / 2 ? i : i - 1; const p = sph(gi, j); pos.push(p); nrm.push(p); const [u, v] = uvOf(gi, j); uv.push([i === NX / 2 + 1 ? 1 : u, v]); vid[j].push(pos.length - 1); } }
    for (let j = 0; j < NY; j++) for (let i = 0; i <= NX; i++) { if (i === NX / 2) continue; const a = vid[j][i], b = vid[j][i + 1], c = vid[j + 1][i], d = vid[j + 1][i + 1]; id.push(a, c, d, a, d, b); }
    const t1: V3[] = pos.map(() => [0, 0, 0]), t2: V3[] = pos.map(() => [0, 0, 0]);
    for (let k = 0; k < id.length; k += 3) { const [a, b, c] = [id[k], id[k + 1], id[k + 2]]; const e1 = sub(pos[b], pos[a]), e2 = sub(pos[c], pos[a]); const du1 = uv[b][0] - uv[a][0], dv1 = uv[b][1] - uv[a][1], du2 = uv[c][0] - uv[a][0], dv2 = uv[c][1] - uv[a][1]; const r = 1 / (du1 * dv2 - du2 * dv1); if (!isFinite(r)) continue;
      const sd = [0, 1, 2].map((q) => (e1[q] * dv2 - e2[q] * dv1) * r), td = [0, 1, 2].map((q) => (e2[q] * du1 - e1[q] * du2) * r); for (const v of [a, b, c]) for (let q = 0; q < 3; q++) { t1[v][q] += sd[q]; t2[v][q] += td[q]; } }
    const tv: T4[] = pos.map((_, v) => { const n = nrm[v], t = t1[v]; let tt = norm(sub(t, n.map((x) => x * dot(n, t)) as V3)); if (!isFinite(tt[0]) || Math.hypot(...tt) === 0) tt = norm(cross(n, Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])); return [tt[0], tt[1], tt[2], dot(cross(n, t), t2[v]) < 0 ? -1 : 1]; });
    // per grid cell (i, j), keep the tangent of its lower-left vertex on the correct side of the seam
    const tan: T4[] = []; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) tan.push(tv[vid[j][i < NX / 2 ? i : i + 1]]);
    return { tan, nx: NX, ny: NY }; },
  draw(g, s) { backdrop(g, "geometry", false); const p = pal("geometry"); const L = norm([-0.6, 0.6, 0.55]);
    const ball = (cx: number, useW: boolean) => pixels(g, cx - 140, 50, 280, 280, (u, v, out) => { const x = u * 2 - 1, y = 1 - v * 2, r2 = x * x + y * y; if (r2 > 1) { out[0] = -1; return; } const n: V3 = [x, y, Math.sqrt(1 - r2)];
      const ph = Math.atan2(n[0], n[2]), th = Math.acos(Math.max(-1, Math.min(1, n[1]))); const fi = ((ph + Math.PI) / (Math.PI * 2)) * NX, fj = (th / Math.PI) * NY; const i = Math.min(NX - 1, Math.floor(fi)), j = Math.min(NY - 1, Math.floor(fj)); const tt = s.tan[j * NX + i];
      let t = norm(sub([tt[0], tt[1], tt[2]], n.map((q) => q * dot(n, [tt[0], tt[1], tt[2]])) as V3)); const w = useW ? tt[3] : 1; const b = cross(n, t).map((q) => q * w) as V3;
      const uu = fi <= NX / 2 ? fi / (NX / 2) : (NX - fi) / (NX / 2), vv = 1 - fj / NY; const cx2 = uu * 8 - Math.floor(uu * 8) - 0.5, cy2 = vv * 8 - Math.floor(vv * 8) - 0.5; const rr = cx2 * cx2 + cy2 * cy2; const sx = rr < 0.13 ? cx2 * 2.4 : 0, sy = rr < 0.13 ? cy2 * 2.4 : 0;
      const pn = norm([n[0] + t[0] * sx + b[0] * sy, n[1] + t[1] * sx + b[1] * sy, n[2] + t[2] * sx + b[2] * sy]); const lit = Math.max(0, dot(pn, L)) * 0.85 + 0.1; out[0] = lit * 0.92; out[1] = lit * 0.84; out[2] = lit * 0.74; void t; }, 0.8);
    ball(170, true); ball(470, false);
    vignette(g, 0.25); tag(g, "Vertex tangents with handedness: the right half of each sphere reuses the texture mirrored", 16, 26, { maxW: 600, color: p.glow });
    tag(g, "w used: studs lit alike on both halves", 170, 344, { align: "center", size: 10 }); tag(g, "w ignored: mirrored half lit from the wrong side", 470, 344, { align: "center", size: 10 }); } });
