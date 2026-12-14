import { define, backdrop, tag, pixels, vignette, glowLine, dot, pal } from "../../../packages/visuals/src/kit.ts";
// Recursive shadowcasting run for real with the same port of rot.js 2.2.1 as the demo, on a 64 x 36 map: seeded
// scattered pillars plus a few walled rooms with doorways. Two viewers each compute their field of view (radius 14);
// lit cells get each viewer's colour, fading with distance, and walls that are seen are drawn lit.
function fov(pass: (x: number, y: number) => boolean, sx: number, sy: number, radius: number, cb: (x: number, y: number) => void) {
  cb(sx, sy); const R = radius + 1; const OCT = [[-1, 0, 0, 1], [0, -1, 1, 0], [0, -1, -1, 0], [-1, 0, 0, -1], [1, 0, 0, -1], [0, 1, -1, 0], [0, 1, 1, 0], [1, 0, 0, 1]];
  const cast = (row: number, vs: number, ve: number, xx: number, xy: number, yx: number, yy: number) => { if (vs < ve) return;
    for (let i = row; i <= R; i++) { let dx = -i - 1; const dy = -i; let blocked = false, ns = 0;
      while (dx <= 0) { dx += 1; const mx = sx + dx * xx + dy * xy, my = sy + dx * yx + dy * yy; const ss = (dx - 0.5) / (dy + 0.5), se = (dx + 0.5) / (dy - 0.5);
        if (se > vs) continue; if (ss < ve) break; if (dx * dx + dy * dy < R * R) cb(mx, my);
        if (!blocked) { if (!pass(mx, my) && i < R) { blocked = true; cast(i + 1, vs, ss, xx, xy, yx, yy); ns = se; } }
        else { if (!pass(mx, my)) { ns = se; continue; } blocked = false; vs = ns; } }
      if (blocked) break; } };
  for (const o of OCT) cast(1, 1, 0, o[0], o[1], o[2], o[3]);
}
const GW = 64, GH = 36, RADIUS = 14;
export default define<{ wall: Uint8Array; L: Float32Array[]; V: [number, number][] }>({ domain: "ai", seed: 12, params: { grid: GW + " x " + GH, radius: RADIUS, viewers: 2 }, illustrative: false, animated: false, stillAt: 0.5,
  alt: "A top-down grid map with scattered square pillars and a few small walled rooms. Two glowing viewers, one blue and one orange, each light up the cells they can see: bright near them and fading with distance, with sharp-edged dark shadows fanning out behind every pillar and wall. Where the two lit areas overlap the colours mix, and walls facing a viewer are drawn lit while hidden ones stay dark.",
  setup(rand) { const wall = new Uint8Array(GW * GH); for (let i = 0; i < GW * GH; i++) { const x = i % GW, y = (i / GW) | 0; wall[i] = x === 0 || y === 0 || x === GW - 1 || y === GH - 1 || rand() < 0.07 ? 1 : 0; }
    for (let r = 0; r < 5; r++) { const x = 2 + Math.floor(rand() * (GW - 14)), y = 2 + Math.floor(rand() * (GH - 10)), w = 6 + Math.floor(rand() * 6), h = 4 + Math.floor(rand() * 4); for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) wall[yy * GW + xx] = xx === x || yy === y || xx === x + w - 1 || yy === y + h - 1 ? 1 : 0; wall[y * GW + x + 2 + Math.floor(rand() * (w - 4))] = 0; wall[(y + 1 + Math.floor(rand() * (h - 2))) * GW + x + w - 1] = 0; }
    const V: [number, number][] = [[20, 18], [45, 14]]; V.forEach(([x, y]) => { wall[y * GW + x] = 0; });
    const pass = (x: number, y: number) => x >= 0 && y >= 0 && x < GW && y < GH && !wall[y * GW + x];
    const L = V.map(([vx, vy]) => { const l = new Float32Array(GW * GH); fov(pass, vx, vy, RADIUS, (x, y) => { if (x < 0 || y < 0 || x >= GW || y >= GH) return; l[y * GW + x] = Math.max(0.12, 1 - Math.hypot(x - vx, y - vy) / (RADIUS + 1)); }); return l; });
    return { wall, L, V }; },
  draw(g, s) { backdrop(g, "ai", false); const { ctx } = g; const cs = 9.4, x0 = (640 - cs * GW) / 2, y0 = 14; const A = [92, 200, 255], B = [255, 180, 84];
    for (let i = 0; i < GW * GH; i++) { const x = i % GW, y = (i / GW) | 0, a = s.L[0][i], b = s.L[1][i]; let r = 10, gg = 14, bb = 22;
      if (s.wall[i]) { const l = Math.max(a, b); r = 40 + 120 * l; gg = 36 + 100 * l; bb = 60 + 170 * l; } else { r += A[0] * a * 0.75 + B[0] * b * 0.75; gg += A[1] * a * 0.75 + B[1] * b * 0.75; bb += A[2] * a * 0.75 + B[2] * b * 0.75; }
      ctx.fillStyle = "rgb(" + Math.min(255, r | 0) + "," + Math.min(255, gg | 0) + "," + Math.min(255, bb | 0) + ")"; ctx.fillRect(x0 + x * cs, y0 + y * cs, cs - 0.6, cs - 0.6); }
    s.V.forEach(([x, y], i) => dot(ctx, x0 + (x + 0.5) * cs, y0 + (y + 0.5) * cs, 4.2, i ? "#ffd59a" : "#bfe9ff", 12));
    vignette(g, 0.35); tag(g, "field of view, radius " + RADIUS + ", two viewers", 16, 22); } });
