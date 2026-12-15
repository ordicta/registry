import { define, backdrop, vignette, tag, pal, css, rrect, dot, INK, MUTED, rng, clamp, mix } from "../../../packages/visuals/src/kit.ts";
export default define<null>({ domain: "physics", seed: 64, params: {}, illustrative: true, animated: true, seconds: 10, stillAt: 0.45,
  alt: "A wooden maze board floating against a sky, seen at an angle, with walls, a hole and a goal. The board tilts as the player steers, and a glass marble rolls downhill, bouncing off walls. The marble passes near the hole but reaches the goal. A tilt indicator shows the board's tilt direction.",
  setup: () => null,
  draw(g) { backdrop(g, "physics", false); const { ctx } = g; const T = g.t * 10; const u = T % 10;
    const sky = ctx.createLinearGradient(0, 40, 0, 340); sky.addColorStop(0, "#5a8fd0"); sky.addColorStop(1, "#b8d8f0"); ctx.fillStyle = sky; ctx.fillRect(0, 40, 640, 300);
    const tilt = Math.sin(u * 0.9) * 0.08;
    ctx.save(); ctx.translate(320, 195); ctx.rotate(tilt); ctx.transform(1, 0, -0.3, 0.75, 0, 0);
    ctx.fillStyle = "#c89a5a"; ctx.fillRect(-220, -140, 440, 280); ctx.strokeStyle = "#7a5a30"; ctx.lineWidth = 10; ctx.strokeRect(-220, -140, 440, 280);
    ctx.fillStyle = "#8a6236"; [[-120, -140, 12, 170], [20, -30, 12, 170], [120, -140, 12, 150], [-60, 60, 150, 12]].forEach(([x, y, w, h]) => ctx.fillRect(x, y, w, h));
    ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(70, -80, 16, 0, 7); ctx.fill();
    ctx.fillStyle = "#7fcf7a"; ctx.beginPath(); ctx.arc(180, 100, 18, 0, 7); ctx.fill();
    const path: [number, number][] = [[-190, -110], [-150, 20], [-80, 110], [0, 40], [60, 20], [100, 80], [180, 100]];
    const p = clamp(u / 9) * (path.length - 1); const i = Math.min(path.length - 2, Math.floor(p)); const f = p - i;
    const mx = mix(path[i][0], path[i + 1][0], f), my = mix(path[i][1], path[i + 1][1], f);
    const grd = ctx.createRadialGradient(mx - 5, my - 6, 2, mx, my, 14); grd.addColorStop(0, "#ffffff"); grd.addColorStop(1, "#7fb0d8"); ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(mx, my, 13, 0, 7); ctx.fill();
    ctx.restore();
    tag(g, "tilt " + (tilt * 57).toFixed(1) + " deg", 30, 330, { size: 12, color: "#1d2a3a" });
    vignette(g, 0.2); tag(g, "Tilting marble maze: roll, walls, holes and goal", 16, 24, { maxW: 610, color: INK }); } });
