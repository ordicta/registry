import { define, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// A point light's cube shadow map run for real on a 2D slice, following three.js (WebGLShadowMap.js and
// shadowmap_pars_fragment.glsl.js, MIT): four faces (+X, -X, +Z, -Z) of 256 texels store the nearest occluder depth along
// each face's axis; every floor pixel picks its face from the larger of |dx| and |dz|, compares its own axis depth with
// the stored depth plus a bias, and averages five taps spread along the tangent (the 2D slice of three.js's small disk) for soft edges. Inverse-square falloff.
type Box = [number, number, number, number]; type S = { img: Float32Array; face: Uint8Array };
const GW = 320, GH = 180, RES = 256, L: [number, number] = [0.48, 0.52];
const BOXES: Box[] = [[0.3, 0.3, 0.38, 0.44], [0.58, 0.24, 0.74, 0.3], [0.62, 0.6, 0.68, 0.82], [0.2, 0.68, 0.36, 0.74], [0.5, 0.56, 0.53, 0.6], [0.12, 0.2, 0.16, 0.26], [0.84, 0.44, 0.9, 0.5]];
function hit(ox: number, oz: number, dx: number, dz: number) { let best = 1e9; for (const [x0, z0, x1, z1] of BOXES) { let t0 = -1e9, t1 = 1e9, miss = false; for (const [o, d, a, b] of [[ox, dx, x0, x1], [oz, dz, z0, z1]] as const) { if (Math.abs(d) < 1e-12) { if (o < a || o > b) miss = true; } else { let ta = (a - o) / d, tb = (b - o) / d; if (ta > tb) [ta, tb] = [tb, ta]; t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); } } if (!miss && t0 <= t1 && t0 > 0) best = Math.min(best, t0); } return best; }
export default define<S>({ domain: "rendering", seed: 12, params: { faces: 4, texelsPerFace: RES, taps: 5, bias: 0.003, boxes: BOXES.length }, illustrative: true, animated: false,
  alt: "A top-down view of a dark floor lit by a warm point light in the middle. Seven grey boxes are scattered around it and each throws a long, sharp-near, slightly softened shadow straight away from the light, in every direction at once. The floor is very faintly tinted in four triangular sectors meeting at the light, marking which of the cube's faces each pixel looked up, and the shadows continue seamlessly across the sector borders.",
  setup: () => { const faces: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]]; const maps = faces.map(([ax, az]) => { const m = new Float32Array(RES); for (let j = 0; j < RES; j++) { const u = -1 + (2 * j + 1) / RES; m[j] = hit(L[0], L[1], ax + (az ? u : 0), az + (ax ? u : 0)); } return m; });
    const look = (vx: number, vz: number) => { const z = Math.max(Math.abs(vx), Math.abs(vz)); const f = Math.abs(vx) >= Math.abs(vz) ? (vx > 0 ? 0 : 1) : vz > 0 ? 2 : 3; const u = f < 2 ? vz / z : vx / z; const j = Math.min(RES - 1, Math.max(0, Math.floor(((u + 1) / 2) * RES))); return { f, z, d: maps[f][j] }; };
    const img = new Float32Array(GW * GH), face = new Uint8Array(GW * GH);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const px = (x + 0.5) / GW, pz = (y + 0.5) / GH, vx = px - L[0], vz = pz - L[1]; const len = Math.hypot(vx, vz) || 1e-6; const tx = -vz / len, tz = vx / len; let lit = 0;
      for (let t = 0; t < 5; t++) { const a = t * 2.39996, r = Math.sqrt((t + 0.5) / 5) * 0.03 * len; const sx = vx + tx * Math.cos(a) * r, sz = vz + tz * Math.cos(a) * r; const q = look(sx, sz); const own = Math.max(Math.abs(sx), Math.abs(sz)); if (own <= q.d + 0.003) lit++; }
      const q = look(vx, vz); face[y * GW + x] = q.f; img[y * GW + x] = (lit / 5) / (1 + 14 * len * len); }
    return { img, face }; },
  draw(g, s) { const { ctx } = g; const p = pal("rendering"); const im = new ImageData(GW, GH); const tint = [[1, 0.9, 0.75], [1, 0.9, 0.75], [0.92, 0.88, 1], [0.92, 0.88, 1]];
    for (let i = 0; i < GW * GH; i++) { const v = s.img[i], t = tint[s.face[i]]; im.data[i * 4] = Math.min(255, 12 + 255 * v * 1.05 * t[0]); im.data[i * 4 + 1] = Math.min(255, 14 + 225 * v * t[1]); im.data[i * 4 + 2] = Math.min(255, 22 + 170 * v * t[2]); im.data[i * 4 + 3] = 255; }
    const cv = new OffscreenCanvas(GW, GH); cv.getContext("2d")!.putImageData(im, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, 0, 0, 640, 360);
    for (const [x0, z0, x1, z1] of BOXES) { ctx.fillStyle = "#3a4452"; ctx.fillRect(x0 * 640, z0 * 360, (x1 - x0) * 640, (z1 - z0) * 360); ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 1; ctx.strokeRect(x0 * 640, z0 * 360, (x1 - x0) * 640, (z1 - z0) * 360); }
    ctx.save(); ctx.shadowColor = "#ffd08a"; ctx.shadowBlur = 18; ctx.fillStyle = "#fff1c9"; ctx.beginPath(); ctx.arc(L[0] * 640, L[1] * 360, 7, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    vignette(g, 0.3); tag(g, "Point light cube shadows: face = largest axis of light-to-pixel", 16, 16, { maxW: 560, color: p.glow }); tag(g, "4 faces x 256 texels (2D slice of 6), 5 taps", 624, 344, { align: "right", size: 11 }); } });
