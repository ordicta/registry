import { define, backdrop, tag, vignette, pal, camera, drawTris, boxTris, project, glowLine, hex, lerpc, noise2, type Tri, type V3 } from "../../../packages/visuals/src/kit.ts";
// A box swept through voxel terrain with the method of fenomas/voxel-aabb-sweep (MIT), ported to TypeScript in 3D: the
// leading corner is ray-walked from one voxel boundary to the next, only the layer of voxels the leading face enters is
// tested, and on a hit that axis of the remaining move is zeroed so the box slides on. Each step adds gravity and a run
// speed; the box lands, slides along the ground, jumps when blocked and climbs. Snapshots every few steps are drawn.
export function sweep3(solid: (x: number, y: number, z: number) => boolean, base: V3, max: V3, vec: V3) {
  const b = base.slice() as V3, m = max.slice() as V3; let v = vec.slice() as V3; const eps = 1e-10; const hits: number[] = [];
  for (let guard = 0; guard < 8; guard++) {
    const len = Math.hypot(v[0], v[1], v[2]); if (len === 0) break;
    const st: number[] = [], tr: number[] = [], ld: number[] = [], ti: number[] = [], n: number[] = [], tD: number[] = [], tN: number[] = [];
    for (let i = 0; i < 3; i++) { const pos = v[i] >= 0; st[i] = pos ? 1 : -1; const lead = pos ? m[i] : b[i]; tr[i] = pos ? b[i] : m[i]; ld[i] = Math.floor(lead - st[i] * eps); ti[i] = Math.floor(tr[i] + st[i] * eps); n[i] = v[i] / len; tD[i] = Math.abs(1 / n[i]); const d = pos ? ld[i] + 1 - lead : lead - ld[i]; tN[i] = tD[i] < Infinity ? tD[i] * d : Infinity; }
    let t = 0, hit = false;
    for (;;) {
      const ax = tN[0] < tN[1] ? (tN[0] < tN[2] ? 0 : 2) : tN[1] < tN[2] ? 1 : 2; const dt = tN[ax] - t; t = tN[ax]; if (t > len) break;
      ld[ax] += st[ax]; tN[ax] += tD[ax]; for (let i = 0; i < 3; i++) { tr[i] += dt * n[i]; ti[i] = Math.floor(tr[i] + st[i] * eps); }
      const lo = [0, 1, 2].map((i) => (i === ax ? ld[i] : ti[i])); let any = false;
      for (let x = lo[0]; x !== ld[0] + st[0] && !any; x += st[0]) for (let y = lo[1]; y !== ld[1] + st[1] && !any; y += st[1]) for (let z = lo[2]; z !== ld[2] + st[2]; z += st[2]) if (solid(x, y, z)) { any = true; break; }
      if (any) { const k = t / len; for (let i = 0; i < 3; i++) { b[i] += v[i] * k; m[i] += v[i] * k; } const sz = m[ax] - b[ax]; if (st[ax] > 0) { m[ax] = Math.round(m[ax]); b[ax] = m[ax] - sz; } else { b[ax] = Math.round(b[ax]); m[ax] = b[ax] + sz; }
        v = v.map((q) => q * (1 - k)) as V3; v[ax] = 0; hits.push(ax * 2 + (st[ax] > 0 ? 1 : 0)); hit = true; break; }
    }
    if (!hit) { for (let i = 0; i < 3; i++) { b[i] += v[i]; m[i] += v[i]; } break; }
  }
  return { base: b, max: m, hits };
}
export default define<{ tris: Tri[]; path: V3[]; n: number }>({ domain: "voxels", seed: 5, params: { columns: "16 x 8", box: 0.8, steps: 90 }, illustrative: true, animated: false,
  alt: "Blocky voxel terrain in purple and blue tones, a field of square columns of different heights seen from above at an angle. An orange box has been swept across it from left to right: semi-transparent copies of the box mark its position every few steps, and a glowing orange line traces its centre, dropping onto the ground, sliding along the top of the columns, hopping up when a taller column blocks it and dropping down the far side, without ever passing into a solid voxel.",
  setup: () => { const NX = 16, NZ = 8; const nz = noise2(5); const hgt = (x: number, z: number) => Math.max(1, Math.min(5, Math.round(2 + 2.2 * nz(x * 0.18, z * 0.22) + (x === 9 ? 2 : 0))));
    const H: number[][] = []; for (let x = 0; x < NX; x++) { H.push([]); for (let z = 0; z < NZ; z++) H[x].push(hgt(x, z)); }
    const solid = (x: number, y: number, z: number) => x < 0 || z < 0 || x >= NX || z >= NZ || y < 0 || y < H[x][z];
    const p = pal("voxels"); const A = hex(p.a), B = hex(p.b); const tris: Tri[] = [];
    for (let x = 0; x < NX; x++) for (let z = 0; z < NZ; z++) { const h = H[x][z]; tris.push(...boxTris([x, 0, z], [x + 1, h, z + 1], lerpc(B, A, h / 5), "rgba(255,255,255,0.08)")); }
    let b: V3 = [0.4, 7, 3.6]; let vx = 0.16, vy = 0, last = -99; const path: V3[] = []; const S = 90;
    for (let k = 0; k < S; k++) { vy = Math.max(vy - 0.045, -0.9); const r = sweep3(solid, b, [b[0] + 0.8, b[1] + 0.8, b[2] + 0.8], [vx, vy, 0.01]); b = r.base;
      for (const h of r.hits) { if (h === 2) { vy = 0; } else if (h === 3) vy = 0; else if (h === 1) { if (k - last > 6) { vy = 0.55; last = k; } } else vx = -vx; }
      if (b[0] > NX - 1.2) vx = 0; path.push([b[0] + 0.4, b[1] + 0.4, b[2] + 0.4]); if (k % 6 === 0) tris.push(...boxTris(b, [b[0] + 0.8, b[1] + 0.8, b[2] + 0.8], hex("#ffb454"), "rgba(255,200,120,0.5)", 0.55)); }
    return { tris, path, n: S }; },
  draw(g, s) { backdrop(g, "voxels"); const p = pal("voxels"); const cam = camera([8, 15, 17], [8, 1.5, 3.5], 42); drawTris(g, cam, s.tris, { light: [-0.4, 0.9, 0.5], ambient: 0.32 });
    glowLine(g.ctx, s.path.map((q) => { const r = project(cam, q); return [r[0], r[1]] as [number, number]; }), "#ffb454", 2.2, 10);
    vignette(g, 0.3); tag(g, "Swept box vs voxels: walk the leading corner, test the layer entered, slide on", 16, 16, { maxW: 600, color: p.glow }); tag(g, s.n + " sweeps with gravity; boxes drawn every 6 steps", 16, 340, { size: 10 }); } });
