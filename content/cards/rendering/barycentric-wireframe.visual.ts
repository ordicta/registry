import { define, backdrop, tag, vignette, pal, pixels, type RGB } from "../../../packages/visuals/src/kit.ts";
// Single-pass barycentric wireframe as in three.js's webgl_materials_wireframe example (MIT): corners carry (1,0,0), (0,1,0),
// (0,0,1); edge = 1 - min(smoothstep((k-1) w, k w, c)) with w the screen-space gradient of c. An icosahedron is rasterised per
// pixel with thickness 1.5 on the left and 4 on the right; back faces are drawn darker under the front faces.
type V = [number, number, number];
type S = Record<string, never>;
const t = (1 + Math.sqrt(5)) / 2;
const VS: V[] = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
const FS = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
export default define<S>({ domain: "rendering", seed: 1, params: { thickness: "1.5 and 4", mesh: "icosahedron" }, illustrative: false, animated: false,
  alt: "Two see-through twenty-sided solids float on a dark background, drawn only as lines. In each, the edges facing the viewer are bright and pale lavender while the edges at the back show through dimmer. The left solid has thin, even lines; the right one has lines several pixels wide. In both, the lines keep the same width all the way along, whether the face is near or far.",
  setup: () => ({}),
  draw(g) { backdrop(g, "rendering", false); const p = pal("rendering"); const W = 640, H = 360;
    const tris: { P: number[][]; front: boolean; k: number; area: number }[] = [];
    [[170, 1.5], [470, 4]].forEach(([cx, k]) => { const a = 0.6, b = 0.45, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); const P = VS.map(([x, y, z]) => { const x1 = x * ca + z * sa, z1 = -x * sa + z * ca, y1 = y * cb - z1 * sb, z2 = y * sb + z1 * cb, f = 6 / (6 + z2); return [cx + x1 * 72 * f, 190 - y1 * 72 * f, z2]; });
      for (const f of FS) { const A = P[f[0]], B = P[f[1]], C = P[f[2]]; const area = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); tris.push({ P: [A, B, C], front: area < 0, k, area }); } });
    tris.sort((x, y) => Number(x.front) - Number(y.front));
    pixels(g, 0, 0, W, H, (u, v, out: RGB) => { const px = u * W, py = v * H; let col: RGB | null = null; let al = 0;
      for (const tr of tris) { const [A, B, C] = tr.P; const l0 = ((B[0] - px) * (C[1] - py) - (B[1] - py) * (C[0] - px)) / tr.area, l1 = ((C[0] - px) * (A[1] - py) - (C[1] - py) * (A[0] - px)) / tr.area, l2 = 1 - l0 - l1; if (l0 < 0 || l1 < 0 || l2 < 0) continue;
        const gx = [(B[1] - C[1]) / tr.area, (C[1] - A[1]) / tr.area, (A[1] - B[1]) / tr.area], gy = [(C[0] - B[0]) / tr.area, (A[0] - C[0]) / tr.area, (B[0] - A[0]) / tr.area]; let m = 1; [l0, l1, l2].forEach((lv, i) => { const w = Math.abs(gx[i]) + Math.abs(gy[i]), lo = (tr.k - 1) * w, hi = tr.k * w, x = Math.min(1, Math.max(0, (lv - lo) / (hi - lo))); m = Math.min(m, x * x * (3 - 2 * x)); });
        const e = 1 - m; if (e <= 0) continue; const c: RGB = tr.front ? [0.9, 0.9, 1] : [0.4, 0.4, 0.5]; const base = col ?? [0.03, 0.04, 0.07]; col = [c[0] * e + base[0] * (1 - e), c[1] * e + base[1] * (1 - e), c[2] * e + base[2] * (1 - e)]; al = Math.max(al, e); }
      if (!col || al <= 0) { out[0] = -1; return; } out[0] = col[0]; out[1] = col[1]; out[2] = col[2]; });
    vignette(g, 0.2); tag(g, "Single-pass wireframe from barycentric coordinates", 16, 18, { maxW: 440, color: p.glow }); tag(g, "thickness 1.5 px", 170, 336, { align: "center", size: 11 }); tag(g, "thickness 4 px", 470, 336, { align: "center", size: 11 }); } });
