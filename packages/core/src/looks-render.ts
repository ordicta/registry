// Drawing for the compare-looks page, kept free of the DOM so tests can check it: a shaded stone sphere (GGX
// microfacet highlight, height-correlated Smith visibility, Schlick Fresnel, Lambert diffuse, a hemisphere ambient term,
// then exposure and a tone curve) and the height-over-time path of a jump from the registry's jump model.
import { stepBody, toJumpParams, type Body } from "./feel.ts";
import type { LookValues } from "./looks.ts";

const num = (v: LookValues, k: string) => { const x = v[k]; if (typeof x !== "number") throw new Error("look value " + k + " must be a number"); return x; };
const srgbToLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const linearToSrgb = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
const aces = (x: number) => Math.min(1, Math.max(0, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)));
export const TONE_CURVES: Record<string, (x: number) => number> = { clamp: (x) => Math.min(1, Math.max(0, x)), reinhard: (x) => x / (1 + x), "aces-fit": aces };
/** Approximate colour of a black body light, normalised so its largest channel is 1 (Tanner Helland's fit). */
export function kelvinToLinear(k: number): [number, number, number] {
  const t = Math.min(40000, Math.max(1000, k)) / 100; let r: number, g: number, b: number;
  r = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  const c = [r, g, b].map((x) => srgbToLinear(Math.min(255, Math.max(0, x)) / 255)); const m = Math.max(...c); return [c[0] / m, c[1] / m, c[2] / m];
}
const hash = (x: number, y: number, s: number) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = (t: number) => t * t * (3 - 2 * t);
function noise(x: number, y: number, s: number) { const x0 = Math.floor(x), y0 = Math.floor(y), fx = smooth(x - x0), fy = smooth(y - y0); const a = hash(x0, y0, s), b = hash(x0 + 1, y0, s), c = hash(x0, y0 + 1, s), d = hash(x0 + 1, y0 + 1, s); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
// Three value-noise octaves, each turned by a different angle so the lattice does not show as a grid.
const OCT: [number, number, number, number][] = [[3.2, 0.5, 0.55, 0], [7.1, 1.1, 0.3, 11], [15.3, 2.2, 0.15, 23]];
const relief = (x: number, y: number, s: number) => { let t = 0; for (const [f, ang, amp, off] of OCT) { const c = Math.cos(ang), n = Math.sin(ang); t += amp * noise((x * c - y * n) * f + off, (x * n + y * c) * f + off, s + off); } return t; };
const BG: [number, number, number] = [22, 27, 34];

/** Renders the stone sphere for one candidate's resolved values. Returns RGBA bytes, row by row from the top. */
export function shadeStone(v: LookValues, w: number, h: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(w * h * 4);
  const hex = String(v.base_colour).replace("#", ""); const base = [0, 2, 4].map((i) => srgbToLinear(parseInt(hex.slice(i, i + 2), 16) / 255));
  const rough = num(v, "roughness"), a = Math.max(0.002, rough * rough), a2 = a * a, f0 = num(v, "specular_f0"), seed = num(v, "relief_seed"), depth = num(v, "relief_depth");
  const el = (num(v, "key_elevation") * Math.PI) / 180, az = (num(v, "key_azimuth") * Math.PI) / 180;
  const L: [number, number, number] = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  const key = kelvinToLinear(num(v, "key_temperature")), I = num(v, "key_intensity"), amb = num(v, "ambient"), exp = Math.pow(2, num(v, "exposure_ev"));
  const tone = TONE_CURVES[String(v.tone_map)]; if (!tone) throw new Error("unknown tone map " + String(v.tone_map));
  const H0: [number, number, number] = [L[0], L[1], L[2] + 1]; const hl = Math.hypot(...H0); const Hv: [number, number, number] = [H0[0] / hl, H0[1] / hl, H0[2] / hl];
  const R = 0.92, px = 2 / Math.min(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = ((i + 0.5) / w) * 2 - 1, y = 1 - ((j + 0.5) / h) * 2, d = Math.hypot(x, y); const o = (j * w + i) * 4;
    const cover = Math.min(1, Math.max(0, (R - d) / px + 0.5));
    let col: [number, number, number] = BG;
    if (cover > 0) {
      const sx = x / R, sy = y / R, sz = Math.sqrt(Math.max(0, 1 - sx * sx - sy * sy));
      const e = 0.02, hx = (relief(sx + e, sy, seed) - relief(sx - e, sy, seed)) / (2 * e), hy = (relief(sx, sy + e, seed) - relief(sx, sy - e, seed)) / (2 * e);
      let nx = sx - depth * 0.25 * hx, ny = sy - depth * 0.25 * hy, nz = sz; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
      const NoL = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), NoV = Math.max(1e-4, nz), NoH = Math.max(0, nx * Hv[0] + ny * Hv[1] + nz * Hv[2]), VoH = Math.max(0, Hv[2]);
      const dd = NoH * NoH * (a2 - 1) + 1, D = a2 / (Math.PI * dd * dd);
      const Vis = 0.5 / (NoL * Math.sqrt(NoV * NoV * (1 - a2) + a2) + NoV * Math.sqrt(NoL * NoL * (1 - a2) + a2) + 1e-6);
      const F = f0 + (1 - f0) * Math.pow(1 - VoH, 5);
      const spec = D * Vis * F * NoL * Math.PI * I, hemi = 0.5 + 0.5 * ny;
      const lin = [0, 1, 2].map((c) => { const diffuse = base[c] * (1 - F) * NoL * I * key[c] + base[c] * amb * hemi; return (diffuse + spec * key[c]) * exp; });
      const rgb = lin.map((x) => Math.round(linearToSrgb(tone(x)) * 255)); col = [rgb[0], rgb[1], rgb[2]];
      if (cover < 1) col = [0, 1, 2].map((c) => Math.round(col[c] * cover + BG[c] * (1 - cover))) as [number, number, number];
    }
    out[o] = col[0]; out[o + 1] = col[1]; out[o + 2] = col[2]; out[o + 3] = 255;
  }
  return out;
}
/** The brightest value in the render, as a share of white (255). It shows at a glance how hard the highlight is. */
export function peakBrightness(px: Uint8ClampedArray) { let m = 0; for (let i = 0; i < px.length; i += 4) m = Math.max(m, px[i], px[i + 1], px[i + 2]); return m / 255; }

/** Height over time for one jump on flat ground, from the registry's jump model, with the jump button held or just tapped. */
export function jumpPath(v: LookValues, held: boolean, hz = 240): { t: number; y: number }[] {
  const p = toJumpParams(v as Record<string, number>); const dt = 1 / hz;
  const b: Body = { x: 0, y: 0, vx: 0, vy: 0, grounded: true, hold: 0, sinceGround: 0, sincePress: Infinity, jumped: false };
  const pts = [{ t: 0, y: 0 }]; let first = true;
  for (let i = 1; i < hz * 6; i++) { stepBody(b, { left: false, right: false, jump: held || first, pressed: first }, p, dt); first = false; pts.push({ t: i * dt, y: Math.max(0, b.y) }); if (b.y <= 0) break; }
  return pts;
}
