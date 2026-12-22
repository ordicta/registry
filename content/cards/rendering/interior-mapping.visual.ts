import { define, tag, pal, pixels, clamp, camera, camRay, vignette, W, H, type RGB, type V3 } from "../../../packages/visuals/src/kit.ts";
// Interior mapping on one flat wall, per pixel. Each window is a square of a single plane; the view ray is continued behind the
// glass to the nearest of five walls of a virtual room, as in the cited shaders, and the wall point is coloured by a small procedural
// pattern in place of a texture. Left of the divider every window shows a fixed picture of its room (the view from straight ahead).
const DEPTH = 1.15, COLS = 9, ROWS = 4, M = 0.09; // room depth in cells, windows, frame width
const hash = (x: number, y: number, k: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
type Room = { wall: RGB; floor: RGB; light: RGB; pic: RGB; door: number; px: number; shelf: boolean; curtain: number };
/** nearest wall hit for a ray that enters at (x, y, 0) of a unit cell and travels along (dx, dy, dz), dz < 0 */
function exit(x: number, y: number, dx: number, dy: number, dz: number) {
  const tx = dx > 0 ? (1 - x) / dx : dx < 0 ? -x / dx : 1e9, ty = dy > 0 ? (1 - y) / dy : dy < 0 ? -y / dy : 1e9, tz = -DEPTH / dz;
  return tz <= tx && tz <= ty ? [0, tz] : tx < ty ? [1, tx] : [dy > 0 ? 3 : 2, ty];
}
function shade(r: Room, face: number, x: number, y: number, z: number, o: RGB) {
  let a = r.wall[0], b = r.wall[1], c = r.wall[2], k = 1;
  if (face === 2) { const pl = Math.floor(x * 7), j = ((z * 1.6 + hash(pl, 3, 1)) % 1 + 1) % 1; k = (x * 7 - pl < 0.06 || j < 0.025 ? 0.55 : 0.85 + 0.25 * hash(pl, Math.floor(z * 1.6 + hash(pl, 3, 1)), 2)); a = r.floor[0]; b = r.floor[1]; c = r.floor[2]; const rx = Math.abs(x - 0.5) / 0.3, rz = Math.abs(z + 0.6) / 0.33; if (rx < 1 && rz < 1) { const e = Math.max(rx, rz) > 0.84 ? 1.25 : 0.8; a = r.pic[0] * e; b = r.pic[1] * e; c = r.pic[2] * e; k = 1; } }
  else if (face === 3) { a = b = c = 0.85; const d = Math.hypot(x - 0.5, z + 0.6); if (d < 0.11) { o[0] = 1.5 * r.light[0]; o[1] = 1.5 * r.light[1]; o[2] = 1.5 * r.light[2]; return; } }
  else { if (y < 0.07) k = 1.35; else if (y < 0.085) k = 0.6;
    if (face === 0) { const inR = (x0: number, x1: number, y0: number, y1: number) => x > x0 && x < x1 && y > y0 && y < y1; const d = r.door;
      if (inR(d, d + 0.27, 0, 0.72)) { const e = inR(d + 0.025, d + 0.245, 0, 0.695); a = 0.42; b = 0.27; c = 0.17; k = e ? (inR(d + 0.06, d + 0.21, 0.08, 0.32) || inR(d + 0.06, d + 0.21, 0.4, 0.64) ? 0.75 : 1) : 1.7; if (Math.hypot(x - d - 0.225, y - 0.35) < 0.014) { a = 1; b = 0.8; c = 0.4; k = 1.2; } }
      else if (inR(r.px, r.px + 0.3, 0.47, 0.72)) { const e = inR(r.px + 0.02, r.px + 0.28, 0.49, 0.7); if (e) { const hill = 0.55 + 0.05 * Math.sin((x - r.px) * 24 + r.px * 40); a = y < hill ? r.pic[0] * 0.6 : 0.9; b = y < hill ? r.pic[1] * 0.6 : 0.82; c = y < hill ? r.pic[2] * 0.6 : 0.7; } else { a = 0.16; b = 0.11; c = 0.08; } k = 1; }
      else if (inR(r.px - 0.02, r.px + 0.32, 0, 0.3)) { const u = (x - r.px + 0.02) / 0.34; a = r.pic[0]; b = r.pic[1]; c = r.pic[2]; k = y > 0.2 ? 0.75 : y < 0.04 ? 0.2 : Math.abs(u - 0.5) < 0.012 || y > 0.18 ? 0.55 : 1; } }
    else if (r.shelf && z < -0.35 && z > -0.95 && y > 0.12 && y < 0.8) { const row = Math.floor((y - 0.12) / 0.17), fy = ((y - 0.12) / 0.17) % 1, bk = Math.floor((z + 0.95) / 0.04), hb = hash(bk, row, r.px * 9); if (fy < 0.12) { a = 0.35; b = 0.22; c = 0.13; } else if (fy < 0.5 + 0.4 * hb) { a = 0.25 + 0.6 * hash(bk, row, 4); b = 0.2 + 0.45 * hash(bk, row, 5); c = 0.2 + 0.4 * hash(bk, row, 6); } else { a = 0.12; b = 0.08; c = 0.06; } k = 1; }
    else if (face === 1) k *= 0.85; }
  const d2 = (x - 0.5) ** 2 + (y - 0.95) ** 2 + (z + 0.6) ** 2, l = k * (0.22 + 0.5 / (0.35 + d2)); const ao = Math.min(1, 0.55 + 4 * Math.min(face === 2 || face === 3 ? 9 : Math.min(y, 1 - y), face === 1 ? 9 : Math.min(x, 1 - x), face === 0 ? 9 : z + DEPTH));
  o[0] = a * r.light[0] * l * ao; o[1] = b * r.light[1] * l * ao; o[2] = c * r.light[2] * l * ao;
}
export default define<Room[]>({ domain: "rendering", seed: 21, params: { windows: COLS * ROWS, roomDepth: DEPTH, wallsTestedPerPixel: 3 }, illustrative: true, animated: true, seconds: 12, stillAt: 0.25,
  alt: "A brick building at dusk seen at a slant, with rows of lit square windows and a glowing vertical divider. Left of the divider each window shows the same straight-on picture of its room, so the rooms look like posters stuck to the wall. Right of it interior mapping is on: the far side wall, floor and ceiling of each room come into view and the back wall slides aside, although the whole building is one flat plane.",
  setup(rand) { const walls: RGB[] = [[0.78, 0.62, 0.45], [0.45, 0.62, 0.6], [0.75, 0.45, 0.38], [0.6, 0.62, 0.72], [0.62, 0.68, 0.45]], pics: RGB[] = [[0.2, 0.42, 0.5], [0.62, 0.25, 0.2], [0.7, 0.52, 0.2], [0.28, 0.4, 0.26], [0.35, 0.28, 0.48]];
    return Array.from({ length: COLS * ROWS }, () => { const lit = rand(), left = rand() < 0.5; const light: RGB = lit < 0.2 ? [0.1, 0.13, 0.22] : lit < 0.4 ? [0.75, 0.88, 1.05] : [1.15, 0.9, 0.62]; return { wall: walls[Math.floor(rand() * 5)], floor: [0.55, 0.36, 0.22] as RGB, light, pic: pics[Math.floor(rand() * 5)], door: left ? 0.08 : 0.65, px: left ? 0.52 : 0.16, shelf: rand() < 0.6, curtain: rand() < 0.45 ? 0.1 + 0.12 * rand() : 0 }; }); },
  draw(g, rooms) { const p = pal("rendering"), { ctx } = g; const sway = Math.sin(g.t * Math.PI * 2);
    const eye: V3 = [3.0 - 1.9 * sway, 2.35, 4.4], cam = camera(eye, [3.2 - 0.2 * sway, 2.0, 0], 40); const split = 0.42, ss = g.still ? 2 : 1, tmp: RGB = [0, 0, 0], step = 1 / (g.pw * (g.still ? 1 : 0.6));
    const one = (u: number, v: number, o: RGB) => { const d = camRay(cam, u * W, v * H); if (d[2] > -1e-4) return; const t = -eye[2] / d[2], X = eye[0] + d[0] * t, Y = eye[1] + d[1] * t; const cx = Math.floor(X), cy = Math.floor(Y), x = X - cx, y = Y - cy;
      const r = rooms[(((cy % ROWS) + ROWS) % ROWS) * COLS + (((cx % COLS) + COLS) % COLS)];
      if (x < M || x > 1 - M || y < M || y > 1 - M) { const edge = Math.max(Math.abs(x - 0.5), Math.abs(y - 0.5)); if (edge < 0.44) { o[0] = 0.30; o[1] = 0.31; o[2] = 0.34; } else { const row = Math.floor(Y * 18), bx = X * 7 + (row & 1) * 0.5, n = hash(Math.floor(bx), row, 1); const mortar = (Y * 18) % 1 < 0.14 || ((bx % 1) + 1) % 1 < 0.06; const k = mortar ? 0.5 : 0.75 + 0.4 * n; o[0] = 0.2 * k; o[1] = 0.115 * k; o[2] = 0.115 * k; } return; }
      const wx = (x - M) / (1 - 2 * M), wy = (y - M) / (1 - 2 * M); if (Math.abs(wx - 0.5) < 0.012 || Math.abs(wy - 0.68) < 0.012) { o[0] = 0.24; o[1] = 0.25; o[2] = 0.28; return; }
      const inn = Math.min(wx, 1 - wx); if (r.curtain && inn < r.curtain) { const f = 0.6 + 0.3 * Math.sin(inn * 110); o[0] = 0.55 * f * r.light[0]; o[1] = 0.47 * f * r.light[1]; o[2] = 0.4 * f * r.light[2]; }
      else { const dx = u < split ? wx - 0.5 : d[0], dy = u < split ? wy - 0.5 : d[1], dz = u < split ? -1.3 : d[2]; const [f, s] = exit(wx, wy, dx, dy, dz); shade(r, f, wx + dx * s, wy + dy * s, dz * s, o); }
      const fr = 0.03 + 0.5 * Math.pow(1 + d[2], 5), sky = 0.35 + 0.65 * v; o[0] += fr * 0.45 * sky; o[1] += fr * 0.55 * sky; o[2] += fr * 0.85 * sky; };
    pixels(g, 0, 0, W, H, (u, v, out) => { let a = 0, b = 0, c = 0; for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) { tmp[0] = tmp[1] = tmp[2] = 0; one(u + ((i + 0.5) / ss - 0.5) * step, v + (((j + 0.5) / ss - 0.5) * step * W) / H, tmp); a += clamp(tmp[0]); b += clamp(tmp[1]); c += clamp(tmp[2]); } const q = ss * ss; out[0] = a / q; out[1] = b / q; out[2] = c / q; }, g.still ? 1 : 0.6);
    vignette(g, 0.45); ctx.save(); ctx.shadowColor = p.glow; ctx.shadowBlur = 12; ctx.fillStyle = p.glow; ctx.fillRect(W * split - 1, 0, 2, H); ctx.restore();
    tag(g, "fixed picture in each window", 16, 24, { maxW: 240 }); tag(g, "interior mapping: same flat wall", W - 16, 24, { align: "right", maxW: 300, color: p.glow }); } });
