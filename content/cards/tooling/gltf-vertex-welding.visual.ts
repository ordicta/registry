import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "tooling", seed: 44, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.6,
  alt: "A quad made of two triangles drawn as separate triangles on the left, each with its own copies of the shared corner vertices, labelled 6 vertices, no indices. A scan moves through the vertices, and identical ones merge. On the right the same quad is shown with 4 shared vertices and an index list of two triangles.",
  setup: () => null,
  draw(g) { backdrop(g, "tooling", false); const { ctx } = g; const T = g.t * 10; const u = T % 10; const f = clamp((u - 2) / 4);
    const A = [70, 250], B = [230, 250], C = [230, 90], D = [70, 90];
    function tri(p: number[][], q: number[][], r: number[][], c: string, off: number) { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p[0] + off, p[1]); ctx.lineTo(q[0] + off, q[1]); ctx.lineTo(r[0] + off, r[1]); ctx.closePath(); ctx.stroke(); }
    tri([A, B, C].map(p => p), B as any, C as any, "#5fb3e0", -f * 0);
    ctx.strokeStyle = "#5fb3e0"; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(C[0], C[1]); ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = "#e07a5f"; ctx.beginPath(); ctx.moveTo(A[0] - 8 * (1 - f), A[1] + 8 * (1 - f)); ctx.lineTo(C[0] - 8 * (1 - f), C[1] + 8 * (1 - f)); ctx.lineTo(D[0] - 8 * (1 - f), D[1] + 8 * (1 - f)); ctx.closePath(); ctx.stroke();
    [A, B, C].forEach(p => { ctx.fillStyle = "#5fb3e0"; ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, 7); ctx.fill(); });
    [A, C, D].forEach(p => { ctx.fillStyle = "#e07a5f"; ctx.beginPath(); ctx.arc(p[0] - 8 * (1 - f), p[1] + 8 * (1 - f), 5, 0, 7); ctx.fill(); });
    tag(g, f < 1 ? "6 vertices, separate triangles" : "4 vertices after welding", 60, 300, { size: 13, color: INK });
    if (u > 1 && u < 6) { const sy = 80 + ((u - 1) / 5) * 180; ctx.strokeStyle = "#f2c14e"; ctx.beginPath(); ctx.moveTo(50, sy); ctx.lineTo(250, sy); ctx.stroke(); }
    ctx.fillStyle = "#1f2433"; rrect(ctx, 330, 70, 280, 230, 8); ctx.fill();
    ctx.fillStyle = "#cfd6e6"; ctx.font = "13px monospace";
    ["hash table keyed by attributes", "v0 (A) -> new 0", "v1 (B) -> new 1", "v2 (C) -> new 2", "v3 (A) -> reuse 0", "v4 (C) -> reuse 2", "v5 (D) -> new 3", "indices: 0 1 2, 0 2 3"].forEach((s, i) => { if (u > 1.5 + i * 0.8) ctx.fillText(s, 346, 100 + i * 26); });
    vignette(g, 0.2); tag(g, "Vertex welding: identical vertices share one index", 16, 24, { maxW: 610, color: INK }); } });
