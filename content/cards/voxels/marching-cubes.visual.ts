import { define, backdrop, tag, pal, css } from "../../../packages/visuals/src/kit.ts";
// Marching squares (the 2D slice of marching cubes) on a metaball field: per cell a 4-bit corner case, edge points by linear interpolation; the field and contour animate as the blobs move.
export default define({ domain: "voxels", seed: 7, params: { cells: 48, blobs: 4, level: 1 }, illustrative: true, animated: true, seconds: 8, stillAt: 0.3,
  alt: "A dark square grid of 48 by 48 cells over a soft density field made by four moving blobs. Grid corners inside the surface glow, and an orange contour line, built cell by cell with points interpolated along each crossed edge, wraps the blobs smoothly and splits and merges as they drift.",
  setup(R) { return { B: Array.from({ length: 4 }, () => [R(), R(), 0.5 + R() * 0.8, R() * 6.283]) }; },
  draw(g, s) { backdrop(g, "voxels"); const { ctx } = g; const p = pal("voxels"); const N = 48, S = 300, ox = 170, oy = 36, cs = S / N, L = 1, t = g.t * 6.283;
    const bl = s.B.map(([x, y, r, ph]: number[]) => [0.5 + 0.28 * Math.cos(t * r + ph) * (0.5 + x), 0.5 + 0.28 * Math.sin(t * (2 - r) + ph) * (0.5 + y), 0.006 + 0.004 * r]);
    const F: number[][] = []; for (let i = 0; i <= N; i++) { F.push([]); for (let j = 0; j <= N; j++) { const x = i / N, y = j / N; let v = 0; for (const [bx, by, rr] of bl) v += rr / ((x - bx) ** 2 + (y - by) ** 2 + 1e-4); F[i].push(v); } }
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { ctx.fillStyle = css(p.A, F[i][j] >= L ? 0.85 : 0.12); ctx.fillRect(ox + i * cs - 1, oy + j * cs - 1, 2, 2); }
    const lp = (a: number, b: number) => (L - a) / (b - a); ctx.strokeStyle = p.b; ctx.lineWidth = 2.2; ctx.beginPath();
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = F[i][j], b = F[i + 1][j], e = F[i + 1][j + 1], c = F[i][j + 1]; const P: [number, number][] = [];
      if ((a >= L) !== (b >= L)) P.push([i + lp(a, b), j]); if ((b >= L) !== (e >= L)) P.push([i + 1, j + lp(b, e)]); if ((c >= L) !== (e >= L)) P.push([i + lp(c, e), j + 1]); if ((a >= L) !== (c >= L)) P.push([i, j + lp(a, c)]);
      for (let q = 0; q + 1 < P.length; q += 2) { ctx.moveTo(ox + P[q][0] * cs, oy + P[q][1] * cs); ctx.lineTo(ox + P[q + 1][0] * cs, oy + P[q + 1][1] * cs); } }
    ctx.stroke(); tag(g, "marching squares (2D slice of marching cubes), 48 x 48 cells, level 1", 10, 20); } });
