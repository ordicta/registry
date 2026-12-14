import { define, backdrop, tag, pal, rrect, dot } from "../../../packages/visuals/src/kit.ts";
// GPU-driven indirect drawing, top-down. 300 instances of 3 meshes are scattered on a field; a camera turns at the
// centre. Each frame a "compute pass" runs over every instance: frustum test (2D wedge with a bounding circle), and
// survivors are appended to their mesh's batch with an atomic-style counter. The right column is the indirect
// argument buffer: one record per mesh with indexCount, instanceCount, firstIndex, baseVertex, firstInstance, where
// firstInstance is the prefix sum of earlier counts. The CPU only issues the 3 indirect draws.
const NI = 300, MESH = [{ name: "rock", idx: 240, col: 0 }, { name: "tree", idx: 960, col: 1 }, { name: "crate", idx: 36, col: 2 }];
export default define({ domain: "rendering", seed: 23, params: { instances: NI, meshes: 3, fovDeg: 70, range: 0.42 }, illustrative: true, animated: true, seconds: 16, stillAt: 0.15,
  alt: "A top-down field of 300 small shapes in three colours, standing for rocks, trees and crates. A glowing camera wedge turns at the centre; shapes inside it are bright and the rest are faded out, culled. A column on the right lists three draw records, one per mesh, each with its index count, the live number of visible instances and the first instance offset, and a footer gives the total visible and the fact that the CPU issued only three draw calls.",
  setup(rand) { return Array.from({ length: NI }, () => { const a = rand() * 6.283, r = 0.08 + Math.sqrt(rand()) * 0.5; return { x: 0.5 + Math.cos(a) * r, y: 0.5 + Math.sin(a) * r, m: Math.floor(rand() * 3), s: 0.006 + rand() * 0.008 }; }); },
  draw(g, s) { backdrop(g, "rendering", true); const { ctx } = g; const p = pal("rendering"); const cols = [p.a, p.b, p.glow];
    const F = { x: 20, y: 16, w: 360, h: 328 }, px = (u: number) => F.x + u * F.w, py = (v: number) => F.y + v * F.h, sc = Math.min(F.w, F.h);
    const yaw = g.t * 6.283, half = (70 * Math.PI) / 360, R = 0.42, cx = 0.5, cy = 0.5;
    ctx.save(); ctx.fillStyle = "rgba(255,255,255,0.05)"; ctx.shadowColor = p.glow; ctx.shadowBlur = 14; ctx.beginPath(); ctx.moveTo(px(cx), py(cy)); for (let k = 0; k <= 24; k++) { const a = yaw - half + (2 * half * k) / 24; ctx.lineTo(px(cx + Math.cos(a) * R * (sc / F.w)), py(cy + Math.sin(a) * R * (sc / F.h))); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = p.glow; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
    const cnt = [0, 0, 0]; const fx = Math.cos(yaw), fy = Math.sin(yaw);
    for (const o of s) { const dx = (o.x - cx) * F.w / sc, dy = (o.y - cy) * F.h / sc, d = Math.hypot(dx, dy); const along = dx * fx + dy * fy, side = Math.abs(-dx * fy + dy * fx);
      const vis = along > -o.s && d < R + o.s && side * Math.cos(half) - along * Math.sin(half) < o.s; if (vis) cnt[o.m]++;
      const r = o.s * sc; ctx.globalAlpha = vis ? 1 : 0.18; if (o.m === 0) dot(ctx, px(o.x), py(o.y), r * 0.8, cols[0], vis ? 6 : 0); else if (o.m === 1) { ctx.fillStyle = cols[1]; ctx.beginPath(); ctx.moveTo(px(o.x), py(o.y) - r); ctx.lineTo(px(o.x) + r * 0.9, py(o.y) + r * 0.7); ctx.lineTo(px(o.x) - r * 0.9, py(o.y) + r * 0.7); ctx.closePath(); ctx.fill(); } else { ctx.fillStyle = cols[2]; ctx.fillRect(px(o.x) - r * 0.6, py(o.y) - r * 0.6, r * 1.2, r * 1.2); } ctx.globalAlpha = 1; }
    dot(ctx, px(cx), py(cy), 4, "#ffffff", 8);
    tag(g, "compute pass: test all " + NI + " instances", 400, 26, { maxW: 232 }); let first = 0;
    MESH.forEach((m, i) => { const y = 52 + i * 84; ctx.fillStyle = "rgba(6,9,14,0.7)"; rrect(ctx, 400, y, 224, 72, 10); ctx.fill(); ctx.strokeStyle = cols[m.col]; ctx.lineWidth = 1.5; ctx.stroke();
      tag(g, "draw " + i + ": " + m.name, 408, y + 14, { color: cols[m.col], maxW: 200, bg: "rgba(0,0,0,0)" }); tag(g, "indexCount " + m.idx, 408, y + 34, { size: 10, maxW: 200, bg: "rgba(0,0,0,0)" }); tag(g, "instanceCount " + cnt[i] + ", firstInstance " + first, 408, y + 54, { size: 10, maxW: 210, bg: "rgba(0,0,0,0)" }); first += cnt[i]; });
    tag(g, first + " of " + NI + " visible", 400, 316, { maxW: 224, color: p.glow }); tag(g, "CPU issues 3 indirect draws", 400, 340, { maxW: 224 }); } });
