import { define, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Froxel volumetric fog run for real in the shape of Godot's volumetric_fog_process.glsl (MIT): a 64 x 36 x 48 froxel grid
// over the camera frustum, slice depth = length x u^2; each froxel gets density (a base plus height falloff), sun light
// through a row of pillars (shadow by casting a ray towards the sun against the pillars) weighted by a Henyey-Greenstein
// phase function (g = 0.55), plus a little ambient. Each column is then walked front to back (Beer-Lambert), storing the
// accumulated light and transmittance per slice. Every pixel ray-casts the ground and pillars and applies one lookup at
// its depth: surface x transmittance + accumulated light.
const GW = 320, GH = 180, FX = 64, FY = 36, FZ = 48, LEN = 18, TX = 0.75, TY = TX * (GH / GW);
type S = { img: Float32Array };
const SUN = (() => { const v = [-0.75, 0.42, 0.5]; const l = Math.hypot(...v); return v.map((x) => x / l); })();
const PIL: [number, number][] = []; for (let i = 0; i < 6; i++) PIL.push([-1.9, 3 + i * 2.2]); for (let i = 0; i < 6; i++) PIL.push([2.1, 4 + i * 2.2]);
const PR = 0.32, TOP = 2.4, GROUND = -1;
function shadowed(x: number, y: number, z: number) { if (y < GROUND) return true; for (const [px, pz] of PIL) { const ox = x - px, oz = z - pz, dx = SUN[0], dz = SUN[2]; const a = dx * dx + dz * dz, b = ox * dx + oz * dz, c = ox * ox + oz * oz - PR * PR; const h = b * b - a * c; if (h < 0) continue; const t = (-b - Math.sqrt(h)) / a; if (t > 0 && y + SUN[1] * t < TOP) return true; } return false; }
const hg = (c: number, g: number) => (1 - g * g) / (4 * Math.PI * Math.pow(1 + g * g - 2 * g * c, 1.5));
export default define<S>({ domain: "rendering", seed: 5, params: { froxels: "64 x 36 x 48", length: LEN, spread: 2, phaseG: 0.55 }, illustrative: true, animated: false,
  alt: "A camera view down a dim hall of two rows of dark pillars standing on a flat floor, filled with haze. Low sunlight comes in from the left between the pillars, so bright shafts of lit fog alternate with dark shadow bands that stretch across the floor and recede into the distance. Far away the haze thickens and the pillars fade into a warm glow. Labels name the froxel grid size and the front-to-back integration.",
  setup: () => { const acc = new Float32Array(FX * FY * FZ * 4); const dep = (u: number) => LEN * u * u;
    for (let j = 0; j < FY; j++) for (let i = 0; i < FX; i++) { let r = 0, g = 0, b = 0, T = 1, prev = 0; const sx = ((i + 0.5) / FX) * 2 - 1, sy = 1 - ((j + 0.5) / FY) * 2;
      for (let k = 0; k < FZ; k++) { const z = dep((k + 0.5) / FZ), x = sx * z * TX, y = sy * z * TY + 0.2; const zEnd = dep((k + 1) / FZ), len = zEnd - prev; prev = zEnd;
        const dens = 0.035 + 0.06 * Math.exp(-Math.max(0, y - GROUND) * 0.7); const vl = Math.hypot(x, y - 0.2, z) || 1; const cos = -(x * SUN[0] + (y - 0.2) * SUN[1] + z * SUN[2]) / vl;
        const sun = shadowed(x, y, z) ? 0 : 9 * hg(-cos, 0.55); const amb = 0.06; const sr = (sun * 1.0 + amb * 0.5) * dens, sg = (sun * 0.82 + amb * 0.6) * dens, sb = (sun * 0.6 + amb * 0.8) * dens;
        const t = Math.exp(-len * dens); const w = ((1 - t) / dens) * T; r += sr * w; g += sg * w; b += sb * w; T *= t; const o = ((j * FX + i) * FZ + k) * 4; acc[o] = r; acc[o + 1] = g; acc[o + 2] = b; acc[o + 3] = T; } }
    const img = new Float32Array(GW * GH * 3);
    for (let py = 0; py < GH; py++) for (let px = 0; px < GW; px++) { const sx = ((px + 0.5) / GW) * 2 - 1, sy = 1 - ((py + 0.5) / GH) * 2; const d = [sx * TX, sy * TY, 1]; const o = [0, 0.2, 0];
      let tHit = 1e9, col = [0.02, 0.025, 0.035]; if (d[1] < 0) { const t = (GROUND - o[1]) / d[1]; if (t > 0) { tHit = t; const hx = o[0] + d[0] * t, hz = t; const ch = (Math.floor(hx) + Math.floor(hz)) & 1 ? 0.2 : 0.16; const lit = shadowed(hx, GROUND + 1e-3, hz) ? 0.03 : 0.42 * SUN[1]; col = [ch * (lit + 0.05) * 3, ch * (lit + 0.05) * 2.6, ch * (lit + 0.06) * 2.2]; } }
      for (const [cx, cz] of PIL) { const ox = o[0] - cx, oz = o[2] - cz; const a = d[0] * d[0] + d[2] * d[2], b = ox * d[0] + oz * d[2], c = ox * ox + oz * oz - PR * PR, h = b * b - a * c; if (h < 0) continue; const t = (-b - Math.sqrt(h)) / a; const yy = o[1] + d[1] * t; if (t > 0 && t < tHit && yy < TOP && yy > GROUND) { tHit = t; const nx = (o[0] + d[0] * t - cx) / PR, nz = (o[2] + d[2] * t - cz) / PR; const l = Math.max(0, nx * SUN[0] + nz * SUN[2]) * (shadowed(o[0] + d[0] * t + nx * 0.01, yy, o[2] + d[2] * t + nz * 0.01) ? 0.1 : 1); col = [0.05 + 0.5 * l, 0.045 + 0.4 * l, 0.04 + 0.3 * l]; } }
      const fi = Math.min(FX - 1, Math.floor(((sx + 1) / 2) * FX)), fj = Math.min(FY - 1, Math.floor(((1 - sy) / 2) * FY)); const zd = Math.min(LEN, tHit); const fk = Math.min(FZ - 1, Math.max(0, Math.round(Math.sqrt(zd / LEN) * FZ - 1)));
      const q = ((fj * FX + fi) * FZ + fk) * 4; const T = tHit > LEN ? acc[q + 3] * 0.6 : acc[q + 3]; const i3 = (py * GW + px) * 3; img[i3] = col[0] * T + acc[q]; img[i3 + 1] = col[1] * T + acc[q + 1]; img[i3 + 2] = col[2] * T + acc[q + 2]; }
    return { img }; },
  draw(g, s) { const { ctx } = g; const p = pal("rendering"); const im = new ImageData(GW, GH); const tm = (v: number) => Math.round(255 * Math.pow(1 - Math.exp(-2.2 * v), 1 / 2.2));
    for (let i = 0; i < GW * GH; i++) { im.data[i * 4] = tm(s.img[i * 3]); im.data[i * 4 + 1] = tm(s.img[i * 3 + 1]); im.data[i * 4 + 2] = tm(s.img[i * 3 + 2]); im.data[i * 4 + 3] = 255; }
    const cv = new OffscreenCanvas(GW, GH); cv.getContext("2d")!.putImageData(im, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, 0, 0, 640, 360);
    vignette(g, 0.25); tag(g, "Froxel fog: 64 x 36 x 48 cells, lit, then summed front to back", 16, 16, { maxW: 560, color: p.glow }); tag(g, "one 3D lookup per pixel: surface x T + light", 624, 344, { align: "right", size: 11 }); } });
