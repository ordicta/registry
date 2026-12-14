import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng, ease, smooth } from "../../../packages/visuals/src/kit.ts";
// Cluster LOD hierarchy, built and selected for real on a 2D outline (the 1D analogue of a mesh): 256 segments in 64
// clusters of 4. Each round groups 4 neighbouring clusters (the grouping shifts by 2 clusters every round so borders
// move), locks the group's end points, removes interior vertices with the smallest deviation until half remain, records
// error (never below the children's) and a bounding circle enclosing the children's, and splits the result into 2
// clusters. At runtime a cluster is drawn when its parent group's projected error is visible but its own is not.
type Grp = { err: number; cx: number; cy: number; r: number };
type Cl = { pts: [number, number][]; lvl: number; own: number; parent: number };
const NPTS = 256, PER = 4, THR = 0.9;
function build(rand: () => number) { const n = noise2(5); const P: [number, number][] = []; for (let i = 0; i < NPTS; i++) { const a = (i / NPTS) * Math.PI * 2; const r = 120 + 30 * n(Math.cos(a) * 1.5, Math.sin(a) * 1.5) + 7 * Math.sin(a * 37) + 3 * (rand() - 0.5); P.push([320 + r * 1.35 * Math.cos(a), 200 + r * Math.sin(a)]); }
  const groups: Grp[] = [{ err: 0, cx: 0, cy: 0, r: 0 }]; const all: Cl[] = []; let cur: number[] = [];
  for (let c = 0; c < NPTS / PER; c++) { const pts: [number, number][] = []; for (let k = 0; k <= PER; k++) pts.push(P[(c * PER + k) % NPTS]); const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length; const r = Math.max(...pts.map((p) => Math.hypot(p[0] - cx, p[1] - cy))); groups.push({ err: 0, cx, cy, r }); all.push({ pts, lvl: 0, own: groups.length - 1, parent: -1 }); cur.push(all.length - 1); }
  let round = 0; while (cur.length >= 4) { const off = round % 2 === 0 ? 0 : 2; const next: number[] = []; const m = cur.length;
    for (let gi = 0; gi < m / 4; gi++) { const ids = [0, 1, 2, 3].map((k) => cur[(off + gi * 4 + k) % m]); const line: [number, number][] = []; ids.forEach((id, k) => { const p = all[id].pts; line.push(...(k === 0 ? p : p.slice(1))); });
      const childErr = Math.max(...ids.map((id) => groups[all[id].own].err)); const target = Math.ceil((line.length - 1) / 2) + 1; const keep = line.slice(); let simpErr = 0;
      while (keep.length > target) { let bi = -1, bd = 1e9; for (let i = 1; i < keep.length - 1; i++) { const [ax, ay] = keep[i - 1], [bx, by] = keep[i + 1], [px, py] = keep[i]; const L = Math.hypot(bx - ax, by - ay) || 1; const d = Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / L; if (d < bd) { bd = d; bi = i; } } simpErr = Math.max(simpErr, bd); keep.splice(bi, 1); }
      const cx = line.reduce((s, p) => s + p[0], 0) / line.length, cy = line.reduce((s, p) => s + p[1], 0) / line.length; let r = 0; for (const id of ids) { const g = groups[all[id].own]; r = Math.max(r, Math.hypot(g.cx - cx, g.cy - cy) + g.r); }
      groups.push({ err: Math.max(childErr * 1.05, simpErr + childErr), cx, cy, r }); const gid = groups.length - 1; ids.forEach((id) => (all[id].parent = gid));
      const mid = Math.floor(keep.length / 2); for (const part of [keep.slice(0, mid + 1), keep.slice(mid)]) { all.push({ pts: part, lvl: round + 1, own: gid, parent: -1 }); next.push(all.length - 1); } }
    const shifted: number[] = []; for (let k = 0; k < next.length; k++) shifted.push(next[k]); cur = shifted; round++; }
  return { all, groups, rounds: round }; }
export default define<{ all: Cl[]; groups: Grp[]; rounds: number }>({ domain: "geometry", seed: 6, params: { segments: NPTS, clusterSegments: PER, groupSize: 4, thresholdPx: THR }, illustrative: true, animated: true, seconds: 12, stillAt: 0.15,
  alt: "A wobbly closed outline drawn from clusters coloured by detail level. A camera dot circles near the outline: clusters near it are the finest, drawn in many small segments, and clusters further away switch to coarser levels with fewer, longer segments. The outline stays closed with no gaps wherever two levels meet.",
  setup(rand) { return build(rand); },
  draw(g, S) { backdrop(g, "geometry", false); const { ctx } = g; const a = g.t * Math.PI * 2; const rr = 1 + 0.35 * Math.sin(a * 2); const cam = [320 + 215 * rr * Math.cos(a), 200 + 140 * rr * Math.sin(a)];
    const proj = (gid: number) => { if (gid < 0) return 1e9; const G = S.groups[gid]; return (G.err * 9) / Math.max(1, Math.hypot(G.cx - cam[0], G.cy - cam[1]) - G.r); };
    const cols = ["#7fd1ff", "#9cf0a8", "#ffd36b", "#ffa36b", "#ff7fb1", "#c79bff", "#ffffff"]; const counts: number[] = new Array(8).fill(0);
    for (const c of S.all) { if (!(proj(c.parent) > THR && proj(c.own) <= THR)) continue; counts[c.lvl]++; glowLine(ctx, c.pts, cols[c.lvl % cols.length], 2, 4); for (const p of c.pts) dot(ctx, p[0], p[1], 1.6, cols[c.lvl % cols.length]); }
    dot(ctx, cam[0], cam[1], 6, "#ffffff", 12);
    tag(g, "drawn per level: " + counts.slice(0, S.rounds + 1).map((n, i) => "L" + i + " " + n).join("  "), 18, 22, { maxW: 420 }); tag(g, "no gaps between levels", 622, 22, { align: "right", size: 10, maxW: 180 }); } });
