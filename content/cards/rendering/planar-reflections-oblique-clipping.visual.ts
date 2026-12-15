import { define, backdrop, tag, vignette, pal, pixels, hex, lerpc, type RGB } from "../../../packages/visuals/src/kit.ts";
// Side view of a planar reflection, in the spirit of three.js Reflector.js (MIT) and Lengyel's oblique near plane. The
// main camera sits 2 m above a water plane; the reflection camera is its mirror image 2 m below, looking up through the
// plane. Every pixel inside the reflection camera's 40 degree frustum is tested: points above the water are what the
// reflection should show; points below the water but past the ordinary near plane would leak into the reflection
// (red). The oblique near plane is the water plane itself, so with it only the blue region survives.
type S = { eye: [number, number]; dir: [number, number]; rock: [number, number, number]; post: [number, number, number, number] };
const X0 = -1, X1 = 13, Y0 = -4.2, Y1 = 4.2, FOV = (40 * Math.PI) / 180, NEAR = 0.3;
export default define<S>({ domain: "rendering", seed: 9, params: { cameraHeight: 2, fovDeg: 40 }, illustrative: true, animated: false,
  alt: "A side view across a horizontal water line. Above it, the main camera looks down towards the water at a post standing on the bank; below it, a mirrored reflection camera looks up through the water. The reflection camera's view wedge is shaded: the part above the water line glows blue and is kept, while a red region below the water line, including a submerged rock, marks what would leak into the reflection without an oblique near plane. The tilted oblique near plane lies along the water.",
  setup: () => { const eye: [number, number] = [0, -2]; const t: [number, number] = [8, 1.2]; const l = Math.hypot(t[0] - eye[0], t[1] - eye[1]); return { eye, dir: [(t[0] - eye[0]) / l, (t[1] - eye[1]) / l], rock: [5.2, -1.3, 0.8], post: [9, 0, 9.4, 2.6] }; },
  draw(g, s) { backdrop(g, "rendering", false); const p = pal("rendering"); const { ctx } = g; const sx = (x: number) => ((x - X0) / (X1 - X0)) * 640, sy = (y: number) => ((Y1 - y) / (Y1 - Y0)) * 360;
    const sky = hex("#0b1a2c"), deep = hex("#04121c"), keep = hex(p.a), leak: RGB = [1, 0.35, 0.3];
    pixels(g, 0, 0, 640, 360, (u, v, out) => { const x = X0 + u * (X1 - X0), y = Y1 - v * (Y1 - Y0); let c = y > 0 ? sky : deep;
      const dx = x - s.eye[0], dy = y - s.eye[1]; const along = dx * s.dir[0] + dy * s.dir[1]; const across = -dx * s.dir[1] + dy * s.dir[0];
      if (along > NEAR && along < 14 && Math.abs(across) < along * Math.tan(FOV / 2)) { const k = 0.35 + 0.25 * Math.exp(-along / 8); c = y > 0 ? lerpc(c, keep, k) : lerpc(c, leak, k * 0.8); }
      const [rx, ry, rr] = s.rock; if ((x - rx) ** 2 + ((y - ry) * 1.6) ** 2 < rr * rr) c = lerpc(c, [0.45, 0.42, 0.4], 0.85);
      out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; }, 0.5);
    ctx.fillStyle = "#8a6a4a"; ctx.fillRect(sx(s.post[0]), sy(s.post[3]), sx(s.post[2]) - sx(s.post[0]), sy(0) - sy(s.post[3]));
    ctx.strokeStyle = "rgba(160,220,255,0.9)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, sy(0)); ctx.lineTo(640, sy(0)); ctx.stroke();
    const cam = (x: number, y: number, d: [number, number], col: string) => { ctx.save(); ctx.translate(sx(x), sy(y)); ctx.rotate(-Math.atan2(d[1], d[0])); ctx.fillStyle = col; ctx.fillRect(-12, -7, 16, 14); ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(13, -7); ctx.lineTo(13, 7); ctx.closePath(); ctx.fill(); ctx.restore(); };
    cam(0, 2, [s.dir[0], -s.dir[1]], "#eaf1f8"); cam(s.eye[0], s.eye[1], s.dir, p.glow);
    const nx = s.eye[0] + s.dir[0] * NEAR, ny = s.eye[1] + s.dir[1] * NEAR, h = NEAR * Math.tan(FOV / 2) + 0.15; ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(sx(nx - s.dir[1] * h), sy(ny + s.dir[0] * h)); ctx.lineTo(sx(nx + s.dir[1] * h), sy(ny - s.dir[0] * h)); ctx.stroke(); ctx.setLineDash([]);
    tag(g, "main camera", sx(0) + 16, sy(2) - 14, { size: 10 }); tag(g, "reflection camera (mirrored)", sx(0) + 16, sy(-2) + 14, { size: 10, color: p.glow });
    tag(g, "ordinary near plane", sx(nx) + 14, sy(ny) - 22, { size: 9 }); tag(g, "oblique near plane = water surface", 600, sy(0) - 12, { size: 10, align: "right", color: "#a0dcff" });
    tag(g, "submerged rock: leaks in without oblique clipping", sx(s.rock[0]), sy(-0.45), { size: 10, align: "center", color: "#ff9a8a", maxW: 260 });
    vignette(g, 0.2); tag(g, "Planar reflection: clip at the mirror, not at the near plane", 16, 16, { maxW: 600, color: p.glow }); } });
