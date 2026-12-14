import { define, backdrop, vignette, tag, pal, css, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
// InstancedMesh2-style per-instance LOD: a field of instanced objects seen from above with a camera at the bottom.
// Each instance's screen size falls with distance; thresholds pick LOD 0, 1 or 2, and instances outside the view
// frustum are culled. Each LOD level collects its own instance list and is drawn once.
const R = (() => { let s = 7; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();
const pts: [number, number][] = []; for (let i = 0; i < 420; i++) pts.push([(R() - 0.5) * 60, R() * 60 + 2]);
export default define<[number, number][]>({ domain: "rendering", seed: 7, params: { instances: pts.length, thresholds: [0.06, 0.02] }, illustrative: false, animated: true, seconds: 10,
  alt: "Top-down view of a field of small instanced objects with a camera at the bottom centre and its view frustum drawn as two lines. Objects near the camera are large and green (highest detail), those further away are smaller and yellow then blue (lower detail levels), and objects outside the frustum are grey because they are culled. A side panel counts how many instances each detail level holds.",
  setup: () => pts,
  draw(g, s) { backdrop(g, "rendering", false); const { ctx } = g; const p = pal("rendering"); const camA = Math.sin(g.t * Math.PI * 2) * 0.35; const cx = 230, cy = 330, sc = 4.4; const fov = 0.5;
    const dir: [number, number] = [Math.sin(camA), -Math.cos(camA)];
    ctx.strokeStyle = "rgba(255,255,255,0.25)"; for (const sg of [-1, 1]) { const a = camA + sg * fov; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(a) * 400, cy - Math.cos(a) * 400); ctx.stroke(); }
    const counts = [0, 0, 0]; let culled = 0;
    for (const [x, z] of s) { const dx = x - dir[0] * 0, dz = z; const dist = Math.hypot(dx, dz); const ang = Math.atan2(dx, dz); const vis = Math.abs(ang - camA) < fov + 0.05 && dist < 64;
      const size = 1 / dist; const lod = size > 0.06 ? 0 : size > 0.02 ? 1 : 2; const X = cx + x * sc, Y = cy - z * sc; if (Y < 40) continue;
      if (!vis) { culled++; ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.fillRect(X - 1.5, Y - 1.5, 3, 3); continue; }
      counts[lod]++; const col = [css(p.GL, 0.95), "#f2c14e", css(p.B, 0.9)][lod]; const rr = [4, 3, 2][lod]; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X, Y, rr, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(cx, cy - 10); ctx.lineTo(cx - 7, cy + 4); ctx.lineTo(cx + 7, cy + 4); ctx.closePath(); ctx.fill();
    const lx = 470, ly = 90; tag(g, "per-level instance lists", lx, ly - 16, { size: 10 });
    ["LOD 0: full mesh", "LOD 1: medium", "LOD 2: coarse"].forEach((nm, i) => { const col = [css(p.GL, 0.95), "#f2c14e", css(p.B, 0.9)][i]; ctx.fillStyle = col; ctx.fillRect(lx, ly + i * 44, 12, 12); tag(g, nm, lx + 18, ly + i * 44 + 10, { size: 10 }); tag(g, counts[i] + " instances, 1 draw", lx + 18, ly + i * 44 + 26, { size: 9, color: MUTED }); });
    tag(g, culled + " culled by frustum", lx, ly + 140, { size: 9, color: MUTED });
    vignette(g, 0.25); tag(g, "Per-instance LOD by screen size, culled outside the frustum", 16, 24, { maxW: 520, color: INK }); } });
