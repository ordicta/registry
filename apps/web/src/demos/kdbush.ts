import { run, C, text, slider, type Demo } from "./kit.ts";
// Static k-d tree in flat arrays, ported from mourner/kdbush (ISC): points are sorted in place so the median of each
// range sits in its middle slot, alternating x and y, down to a node size; a range query walks the implied tree with a
// stack and only enters halves the query box can reach. A query box sweeps across 400 points; visited leaf ranges are
// shaded and the counts compare the points tested against testing every point.
type P = [number, number];
export function build(pts: P[], nodeSize: number) { const ids = pts.map((_, i) => i); const xy = pts.flat();
  const sw = (i: number, j: number) => { [ids[i], ids[j]] = [ids[j], ids[i]]; [xy[2 * i], xy[2 * j]] = [xy[2 * j], xy[2 * i]]; [xy[2 * i + 1], xy[2 * j + 1]] = [xy[2 * j + 1], xy[2 * i + 1]]; };
  const select = (k: number, l: number, r: number, ax: number) => { while (r > l) { const t = xy[2 * k + ax]; let i = l, j = r; sw(l, k); if (xy[2 * r + ax] > t) sw(l, r); while (i < j) { sw(i, j); i++; j--; while (xy[2 * i + ax] < t) i++; while (xy[2 * j + ax] > t) j--; } if (xy[2 * l + ax] === t) sw(l, j); else { j++; sw(j, r); } if (j <= k) l = j + 1; if (k <= j) r = j - 1; } };
  const sort = (l: number, r: number, ax: number) => { if (r - l <= nodeSize) return; const m = (l + r) >> 1; select(m, l, r, ax); sort(l, m - 1, 1 - ax); sort(m + 1, r, 1 - ax); };
  sort(0, ids.length - 1, 0); return { ids, xy, nodeSize };
}
export function range(t: ReturnType<typeof build>, x0: number, y0: number, x1: number, y1: number) { const { ids, xy, nodeSize } = t; const st = [0, ids.length - 1, 0]; const out: number[] = []; let tested = 0; const leaves: [number, number][] = [];
  while (st.length) { const ax = st.pop()!, r = st.pop()!, l = st.pop()!; if (r - l <= nodeSize) { leaves.push([l, r]); for (let i = l; i <= r; i++) { tested++; const x = xy[2 * i], y = xy[2 * i + 1]; if (x >= x0 && x <= x1 && y >= y0 && y <= y1) out.push(ids[i]); } continue; }
    const m = (l + r) >> 1; const x = xy[2 * m], y = xy[2 * m + 1]; tested++; if (x >= x0 && x <= x1 && y >= y0 && y <= y1) out.push(ids[m]);
    if (ax === 0 ? x0 <= x : y0 <= y) st.push(l, m - 1, 1 - ax); if (ax === 0 ? x1 >= x : y1 >= y) st.push(m + 1, r, 1 - ax); }
  return { out, tested, leaves }; }
export default (el: HTMLElement, animated: boolean) => {
  let seed = 3; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const pts: P[] = Array.from({ length: 400 }, () => { const cl = rnd() < 0.4; return cl ? [0.3 + (rnd() - 0.5) * 0.3, 0.6 + (rnd() - 0.5) * 0.3] : [rnd(), rnd()]; });
  let qs = 0.22; const N = 240; let tree = build(pts, 8);
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "Static k-d tree: a query box sweeps across 400 points; the leaf ranges the walk visits are shaded, the points inside the box are highlighted, and the counter compares points tested with a brute-force scan",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const S = Math.min(w - 16, h - 34), ox = (w - S) / 2, oy = 26;
      const t = k / N; const cx = 0.5 + 0.38 * Math.cos(t * Math.PI * 2), cy = 0.5 + 0.3 * Math.sin(t * Math.PI * 4); const q = [cx - qs / 2, cy - qs / 2, cx + qs / 2, cy + qs / 2];
      const r = range(tree, q[0], q[1], q[2], q[3]); const visited = new Set<number>(); for (const [l, rr] of r.leaves) for (let i = l; i <= rr; i++) visited.add(i);
      const hit = new Set(r.out);
      for (let i = 0; i < pts.length; i++) { const x = tree.xy[2 * i], y = tree.xy[2 * i + 1]; const inBox = hit.has(tree.ids[i]); ctx.fillStyle = inBox ? c.a2 : visited.has(i) ? c.a1 : c.mut; ctx.globalAlpha = inBox || visited.has(i) ? 1 : 0.45; ctx.beginPath(); ctx.arc(ox + x * S, oy + y * S, inBox ? 3.2 : 2.2, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1; ctx.strokeStyle = c.a2; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.strokeRect(ox + q[0] * S, oy + q[1] * S, qs * S, qs * S); ctx.setLineDash([]); ctx.strokeStyle = c.line; ctx.strokeRect(ox, oy, S, S);
      text(ctx, r.out.length + " found; tested " + r.tested + " of " + pts.length + " points (blue: leaves visited)", 8, 16, c.ink, 11); },
    extra(bar, refresh) { slider(bar, "box size", 0.05, 0.6, 0.01, qs, (x) => { qs = x; refresh(); }); slider(bar, "node size", 2, 64, 1, 8, (x) => { tree = build(pts, x); refresh(); }); } };
  return run(el, d, animated);
};
