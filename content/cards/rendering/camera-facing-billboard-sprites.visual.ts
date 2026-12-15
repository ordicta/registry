import { define, backdrop, vignette, tag, pal, css, rrect, dot, line, arrow, INK, MUTED, rng } from "../../../packages/visuals/src/kit.ts";
// 3D ground grid, upright sprite quad turning to face orbiting camera, top-down inset.
export default define<null>({ domain: "rendering", seed: 53, params: { orbit: true }, illustrative: true, animated: true, seconds: 12, stillAt: 2,
  alt: "A 3D ground plane drawn as a grid, seen from a camera that slowly orbits around it. A painted character sprite stands on an upright quad, and the quad turns about its vertical axis to keep facing the camera as it moves, with its feet on the ground. A small top-down inset shows the camera position circling and an arrow from the sprite pointing at the camera.",
  setup: () => null,
  draw(g) { backdrop(g, "rendering", false); const { ctx } = g; const yaw = g.t * 0.5; const cx = 290, cy = 230;
    const proj = (x: number, z: number, y = 0): [number, number] => { const rx = x * Math.cos(yaw) + z * Math.sin(yaw), rz = -x * Math.sin(yaw) + z * Math.cos(yaw); return [cx + rx * 40, cy + rz * 18 - y * 40]; };
    ctx.strokeStyle = "rgba(160,200,180,0.25)"; ctx.lineWidth = 1;
    for (let i = -5; i <= 5; i++) { let a = proj(i, -5), b = proj(i, 5); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); a = proj(-5, i); b = proj(5, i); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    // billboard: vertical axis, horizontal direction perpendicular to view in screen = horizontal
    const [fx, fy] = proj(0, 0); const w = 46, h = 90;
    ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.ellipse(fx, fy, 30, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(127,212,255,0.10)"; ctx.fillRect(fx - w / 2 - 4, fy - h - 4, w + 8, h + 4); ctx.strokeStyle = "rgba(127,212,255,0.6)"; ctx.strokeRect(fx - w / 2 - 4, fy - h - 4, w + 8, h + 4);
    ctx.fillStyle = "#d8a04f"; rrect(ctx, fx - 16, fy - 58, 32, 44, 6); ctx.fill(); ctx.fillStyle = "#e8c8a0"; ctx.beginPath(); ctx.arc(fx, fy - 70, 13, 0, 7); ctx.fill(); ctx.fillStyle = "#5a3a2a"; ctx.fillRect(fx - 13, fy - 84, 26, 8);
    const face = Math.sin(yaw) > 0; ctx.fillStyle = "#1a1420"; ctx.fillRect(fx - 7, fy - 72, 3, 3); ctx.fillRect(fx + 4, fy - 72, 3, 3);
    ctx.fillStyle = "#3a4a7a"; ctx.fillRect(fx - 14, fy - 14, 11, 14); ctx.fillRect(fx + 3, fy - 14, 11, 14);
    tag(g, "upright quad faces camera", fx + 40, fy - 100, { size: 9, color: "#7fd4ff" });
    // inset top-down
    const ix = 540, iy = 110, ir = 60; ctx.fillStyle = "rgba(10,10,20,0.7)"; ctx.beginPath(); ctx.arc(ix, iy, ir + 10, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, 7); ctx.stroke();
    dot(ctx, ix, iy, 7, "#d8a04f"); const camx = ix + Math.sin(yaw) * ir, camy = iy + Math.cos(yaw) * ir;
    ctx.fillStyle = "#ffffff"; ctx.fillRect(camx - 6, camy - 4, 12, 8);
    ctx.strokeStyle = "#7fd4ff"; ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(camx, camy); ctx.stroke();
    tag(g, "top-down: quad turns to camera", ix, iy + ir + 26, { size: 8, color: MUTED, align: "center", maxW: 150 });
    vignette(g, 0.25); tag(g, "Billboard sprites: upright and facing the camera", 16, 24, { maxW: 610, color: INK }); } });
