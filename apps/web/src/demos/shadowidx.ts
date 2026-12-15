import { run, C, text, btn, type Demo } from "./kit.ts";
// Shadow index buffer after meshoptimizer (src/indexgenerator.cpp, MIT): walk the original index buffer; the first time a vertex index is
// met, look its position bytes up in a hash table; if an earlier vertex has the same bytes, reuse that vertex's index, else this one
// becomes the representative. The output has the same length and triangle order but points split copies at one shared vertex, so a
// depth-only pass loads fewer distinct vertices. The demo uses a 16-entry first-in first-out cache to count vertex loads.
export function shadowIndices(pos: string[], idx: number[]) { const table = new Map<string, number>(); const remap = new Int32Array(pos.length).fill(-1); const out: number[] = []; for (const i of idx) { if (remap[i] < 0) { const k = pos[i]; if (!table.has(k)) table.set(k, i); remap[i] = table.get(k)!; } out.push(remap[i]); } return out; }
export function fifoMisses(idx: number[], size = 16, upTo = idx.length) { const q: number[] = []; let m = 0; for (let t = 0; t < upTo; t++) { const i = idx[t]; if (!q.includes(i)) { m++; q.push(i); if (q.length > size) q.shift(); } } return m; }
// A 5 x 4 grid of flat-shaded quads: every quad has its own four vertices (as a mesh with a normal or UV seam on every edge would).
export function seamGrid(cols = 5, rows = 4) { const pos: string[] = [], P: [number, number][] = [], idx: number[] = []; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const b = pos.length; for (const [dx, dy] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { pos.push((x + dx) + "," + (y + dy)); P.push([x + dx, y + dy]); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); } return { pos, P, idx, cols, rows }; }
export default (el: HTMLElement, animated: boolean) => {
  const g = seamGrid(); const sh = shadowIndices(g.pos, g.idx); const T = g.idx.length / 3; const N = T * 12 + 60; let view = 1;
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "A grid of 20 flat-shaded quads, 40 triangles. Because every quad has its own normal, each corner is stored once per quad that touches it: 80 vertices for only 30 distinct positions. Triangles are drawn one after another in their original order. Left: the normal index buffer, where shared corners are separate vertices (orange dots stacked on each corner). Right: the shadow index buffer, where every copy is pointed at the first vertex with the same position, so a depth or shadow pass, which needs only positions, loads each corner once. The counters show vertex loads through a 16-entry cache.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const t = Math.min(T, Math.floor(k / 12) + 1); const panels = view ? [0, 1] : [0]; const pw = (w - 24) / panels.length;
      panels.forEach((pi, j) => { const ids = pi ? sh : g.idx; const ox = 12 + j * pw, oy = 40; const cs = Math.min((pw - 24) / g.cols, (h - 110) / g.rows); const X = (p: [number, number]): [number, number] => [ox + 8 + p[0] * cs, oy + (g.rows - p[1]) * cs];
        for (let ti = 0; ti < T; ti++) { const [a, b, cc] = [0, 1, 2].map((q) => X(g.P[g.idx[ti * 3 + q]])); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(cc[0], cc[1]); ctx.closePath(); ctx.fillStyle = ti < t ? (ti === t - 1 ? "rgba(92,200,255,0.55)" : "rgba(92,200,255,0.18)") : "rgba(255,255,255,0.03)"; ctx.fill(); ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.stroke(); }
        const used = new Set(ids.slice(0, t * 3)); const stack = new Map<string, number>(); for (const v of used) { const key = g.pos[v]; const n = stack.get(key) ?? 0; stack.set(key, n + 1); const q = X(g.P[v]); ctx.fillStyle = pi ? c.a1 : c.a2; ctx.beginPath(); ctx.arc(q[0] + n * 3.2 - 4, q[1] - n * 3.2 + 4, 2.6, 0, 7); ctx.fill(); }
        const miss = fifoMisses(ids, 16, t * 3); text(ctx, pi ? "shadow index buffer" : "original index buffer", ox, 18, pi ? c.a1 : c.a2, 11);
        text(ctx, "distinct vertices used: " + used.size, ox, h - 40, c.ink, 11); text(ctx, "vertex loads (16-entry cache): " + miss, ox, h - 24, c.mut, 11); });
      text(ctx, "triangle " + t + " of " + T, w - 8, h - 8, c.mut, 10, "right"); },
    extra(bar, refresh) { const b = btn(bar, "Show: both", () => { view = 1 - view; b.textContent = "Show: " + (view ? "both" : "original only"); refresh(); }); } };
  return run(el, d, animated);
};
