import { define, backdrop, vignette, tag, rrect, INK, MUTED } from "../../../packages/visuals/src/kit.ts";
const LINES = ["#include <begin_vertex>", "vec3 transformed = position;", "#include <project_vertex>", "gl_Position = projectionMatrix * mvPosition;"];
export default define<null>({ domain: "rendering", seed: 81, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.6,
  alt: "On the left, the generated shader of a built-in lit material shown as lines of code, with the line that sets the vertex position highlighted. A patch replaces that line with custom code that adds a wave offset. On the right, a flat grid sphere is drawn with standard lighting; after the patch its vertices ripple in waves while the lighting and shading stay the same.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const { ctx } = g; const u = (g.t * 10) % 10; const patched = u > 3;
    ctx.fillStyle = "#171b27"; rrect(ctx, 24, 50, 280, 270, 8); ctx.fill(); tag(g, "built-in material shader", 34, 70, { size: 12, color: MUTED });
    ctx.font = "12px monospace"; LINES.forEach((l, i) => { const y = 100 + i * 26; if (i === 1) { ctx.fillStyle = patched ? "rgba(127,207,122,0.25)" : "rgba(242,193,78,0.25)"; ctx.fillRect(30, y - 15, 268, 22); }
      ctx.fillStyle = i === 1 && patched ? "#7fcf7a" : "#cfd6e6"; ctx.fillText(i === 1 && patched ? "transformed = position + wave;" : l, 38, y); });
    tag(g, patched ? "keyword position patched" : "keyword: position", 38, 220, { size: 12, color: patched ? "#7fcf7a" : "#f2c14e" });
    tag(g, "lighting chunks unchanged", 38, 244, { size: 11, color: MUTED });
    const cx = 460, cy = 190, R = 100;
    for (let j = -8; j <= 8; j++) { ctx.beginPath(); for (let i = -40; i <= 40; i++) { const a = i / 40, yy = j / 8; if (a * a + yy * yy > 1) continue; const w = patched ? Math.sin(a * 9 + yy * 4 + u * 2) * 7 : 0;
        const x = cx + a * R * Math.sqrt(1 - yy * yy) , y = cy + yy * R + w * (1 - Math.abs(yy)); if (i === -40 || ctx.getLineDash) {} i === -40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.strokeStyle = "rgba(160,190,230,0.35)"; ctx.stroke(); }
    for (let i = -8; i <= 8; i++) { ctx.beginPath(); for (let j = -40; j <= 40; j++) { const yy = j / 40, a = i / 8; if (a * a + yy * yy > 1) continue; const w = patched ? Math.sin(a * 9 + yy * 4 + u * 2) * 7 : 0; const x = cx + a * R * Math.sqrt(1 - yy * yy); const y = cy + yy * R + w; j === -40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.strokeStyle = "rgba(160,190,230,0.35)"; ctx.stroke(); }
    const grd = ctx.createRadialGradient(cx - 35, cy - 35, 10, cx, cy, R); grd.addColorStop(0, "rgba(255,220,160,0.55)"); grd.addColorStop(1, "rgba(60,70,120,0.35)"); ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    tag(g, patched ? "waves added, lighting kept" : "standard lit sphere", cx - 90, 320, { size: 12, color: INK });
    vignette(g, 0.2); tag(g, "Patching keywords in a built-in material", 16, 24, { maxW: 610, color: INK }); } });
