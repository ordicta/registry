import { define, backdrop, tag, vignette, pal, dot } from "../../../packages/visuals/src/kit.ts";
// Static k-d tree in flat arrays following mourner/kdbush (ISC), ported: 1500 clustered points are k-d sorted in place
// (median of each range moved to its middle slot by selection, alternating x and y, node size 16), the split lines are
// drawn from the implied tree with brightness by depth, and a box query and a radius query walk it with a stack. Leaf
// ranges the queries visit are tinted; found points are orange.
type T = { ids: number[]; xy: number[]; ns: number };
function build(pts: [number, number][], ns: number): T { const ids = pts.map((_, i) => i); const xy = pts.flat();
  const sw = (i: number, j: number) => { [ids[i], ids[j]] = [ids[j], ids[i]]; [xy[2 * i], xy[2 * j]] = [xy[2 * j], xy[2 * i]]; [xy[2 * i + 1], xy[2 * j + 1]] = [xy[2 * j + 1], xy[2 * i + 1]]; };
  const select = (k: number, l: number, r: number, ax: number) => { while (r > l) { const t = xy[2 * k + ax]; let i = l, j = r; sw(l, k); if (xy[2 * r + ax] > t) sw(l, r); while (i < j) { sw(i, j); i++; j--; while (xy[2 * i + ax] < t) i++; while (xy[2 * j + ax] > t) j--; } if (xy[2 * l + ax] === t) sw(l, j); else { j++; sw(j, r); } if (j <= k) l = j + 1; if (k <= j) r = j - 1; } };
  const sort = (l: number, r: number, ax: number) => { if (r - l <= ns) return; const m = (l + r) >> 1; select(m, l, r, ax); sort(l, m - 1, 1 - ax); sort(m + 1, r, 1 - ax); };
  sort(0, ids.length - 1, 0); return { ids, xy, ns }; }
function walk(t: T, test: (x: number, y: number) => boolean, reach: (ax: number, v: number) => [boolean, boolean]) { const st = [0, t.ids.length - 1, 0]; const found: number[] = []; const leaves: number[] = [];
  while (st.length) { const ax = st.pop()!, r = st.pop()!, l = st.pop()!; if (r - l <= t.ns) { for (let i = l; i <= r; i++) { leaves.push(i); if (test(t.xy[2 * i], t.xy[2 * i + 1])) found.push(i); } continue; }
    const m = (l + r) >> 1; if (test(t.xy[2 * m], t.xy[2 * m + 1])) found.push(m); const [lo, hi] = reach(ax, t.xy[2 * m + ax]); if (lo) st.push(l, m - 1, 1 - ax); if (hi) st.push(m + 1, r, 1 - ax); }
  return { found, leaves }; }
export default define<{ t: T }>({ domain: "geometry", seed: 5, params: { points: 1500, nodeSize: 16, queries: "box and radius" }, illustrative: false, animated: false,
  alt: "A wide field of about 1500 small dots in loose clusters, divided by a hierarchy of thin lines: long bright vertical and horizontal lines for the first median splits and progressively shorter, fainter lines inside each cell for deeper splits, so dense clusters get many small cells. A dashed rectangle on the left and a dashed circle on the right are two queries; the dots in the cells each query had to visit are tinted blue, and the dots inside the rectangle and circle are orange.",
  setup: (rand) => { const C = [[0.25, 0.4], [0.7, 0.3], [0.55, 0.75], [0.85, 0.7]]; const pts: [number, number][] = Array.from({ length: 1500 }, () => { if (rand() < 0.3) return [rand(), rand()]; const c = C[Math.floor(rand() * C.length)]; const a = rand() * 6.283, r = Math.sqrt(-2 * Math.log(1 - rand() * 0.999)) * 0.08; return [Math.min(1, Math.max(0, c[0] + Math.cos(a) * r)), Math.min(1, Math.max(0, c[1] + Math.sin(a) * r))]; }); return { t: build(pts, 16) }; },
  draw(g, s) { backdrop(g, "geometry", false); const p = pal("geometry"); const { ctx } = g; const ox = 20, oy = 40, SW = 600, SH = 300; const X = (u: number) => ox + u * SW, Y = (v: number) => oy + v * SH; const t = s.t;
    const split = (l: number, r: number, ax: number, b: number[], depth: number) => { if (r - l <= t.ns) return; const m = (l + r) >> 1; const v = t.xy[2 * m + ax]; ctx.strokeStyle = depth < 2 ? p.glow : p.a; ctx.globalAlpha = Math.max(0.15, 0.9 - depth * 0.12); ctx.lineWidth = Math.max(0.5, 2 - depth * 0.25); ctx.beginPath();
      if (ax === 0) { ctx.moveTo(X(v), Y(b[1])); ctx.lineTo(X(v), Y(b[3])); } else { ctx.moveTo(X(b[0]), Y(v)); ctx.lineTo(X(b[2]), Y(v)); } ctx.stroke(); ctx.globalAlpha = 1;
      split(l, m - 1, 1 - ax, ax === 0 ? [b[0], b[1], v, b[3]] : [b[0], b[1], b[2], v], depth + 1); split(m + 1, r, 1 - ax, ax === 0 ? [v, b[1], b[2], b[3]] : [b[0], v, b[2], b[3]], depth + 1); };
    split(0, t.ids.length - 1, 0, [0, 0, 1, 1], 0);
    const box = [0.12, 0.28, 0.36, 0.55]; const qb = walk(t, (x, y) => x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3], (ax, v) => [box[ax] <= v, box[ax + 2] >= v]);
    const cc = [0.72, 0.68], rr = 0.11; const qc = walk(t, (x, y) => (x - cc[0]) ** 2 + ((y - cc[1]) * 0.5) ** 2 <= rr * rr, (ax, v) => [cc[ax] - (ax ? rr * 2 : rr) <= v, cc[ax] + (ax ? rr * 2 : rr) >= v]);
    const vis = new Set([...qb.leaves, ...qc.leaves]), hit = new Set([...qb.found, ...qc.found]);
    for (let i = 0; i < t.ids.length; i++) dot(ctx, X(t.xy[2 * i]), Y(t.xy[2 * i + 1]), hit.has(i) ? 2.2 : 1.4, hit.has(i) ? "#ffb454" : vis.has(i) ? "#5cc8ff" : "rgba(234,241,248,0.55)");
    ctx.setLineDash([5, 3]); ctx.strokeStyle = "#ffb454"; ctx.lineWidth = 1.5; ctx.strokeRect(X(box[0]), Y(box[1]), (box[2] - box[0]) * SW, (box[3] - box[1]) * SH); ctx.beginPath(); ctx.ellipse(X(cc[0]), Y(cc[1]), rr * SW, rr * 2 * SH, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    tag(g, "box query: " + qb.found.length + " found, " + qb.leaves.length + " leaf points scanned", X(box[0]), Y(box[3]) + 16, { size: 10 }); tag(g, "radius query: " + qc.found.length + " found", X(cc[0]), Y(cc[1] + rr * 2) + 14, { size: 10, align: "center" });
    vignette(g, 0.15); tag(g, "Static k-d tree: median splits on alternating axes, 1500 points, node size 16", 16, 16, { maxW: 600, color: p.glow }); } });
