import { run, C, text, slider, type Demo } from "./kit.ts";
// Split-sum image-based lighting following the Khronos glTF IBL Sampler and sample renderer (Apache-2.0): a small
// procedural sky (gradient, sun, ground) is prefiltered for the chosen roughness by GGX importance sampling with the view
// taken equal to the normal, a 2D table of A and B is integrated over NdotV and roughness, and a sphere is shaded with
// env(R) x (F0 x A + B). The table is drawn on the right with the sample point for the sphere's centre. Interactive,
// not animated: move the sliders. Simplified: one prefiltered map per roughness instead of a mip chain, low resolution.
const PI = Math.PI;
const radInv = (b: number) => { b = ((b << 16) | (b >>> 16)) >>> 0; b = (((b & 0x55555555) << 1) | ((b & 0xaaaaaaaa) >>> 1)) >>> 0; b = (((b & 0x33333333) << 2) | ((b & 0xcccccccc) >>> 2)) >>> 0; b = (((b & 0x0f0f0f0f) << 4) | ((b & 0xf0f0f0f0) >>> 4)) >>> 0; b = (((b & 0x00ff00ff) << 8) | ((b & 0xff00ff00) >>> 8)) >>> 0; return b * 2.3283064365386963e-10; };
type V = [number, number, number];
const norm = (v: V): V => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const SUN = norm([0.5, 0.55, -0.65]);
export function sky(d: V): V { if (d[1] < 0) { const g = 0.18 + 0.05 * Math.sin(d[0] * 9) * Math.sin(d[2] * 9); return [g * 0.9, g * 0.8, g * 0.6]; } const t = d[1]; const s = Math.max(0, d[0] * SUN[0] + d[1] * SUN[1] + d[2] * SUN[2]); const sun = s > 0.995 ? 60 : 3 * Math.pow(s, 40); return [0.35 + 0.3 * (1 - t) + sun, 0.55 + 0.25 * (1 - t) + sun * 0.95, 1.0 + sun * 0.8]; }
const EW = 48, EH = 24; const dirOf = (i: number, j: number): V => { const ph = ((i + 0.5) / EW) * 2 * PI - PI, th = ((j + 0.5) / EH) * PI; return [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]; };
function basis(n: V): [V, V] { const up: V = Math.abs(n[1]) > 0.999 ? [0, 0, n[1] > 0 ? 1 : -1] : [0, 1, 0]; const t = norm([up[1] * n[2] - up[2] * n[1], up[2] * n[0] - up[0] * n[2], up[0] * n[1] - up[1] * n[0]]); const b: V = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]]; return [t, b]; }
export function prefilter(rough: number, N = 48): Float32Array { const out = new Float32Array(EW * EH * 3); const a = rough * rough;
  for (let j = 0; j < EH; j++) for (let i = 0; i < EW; i++) { const n = dirOf(i, j); const [t, b] = basis(n); let r = 0, g = 0, bl = 0, wsum = 0;
    for (let s = 0; s < N; s++) { const x0 = s / N, x1 = radInv(s); const ct = Math.min(1, Math.sqrt((1 - x1) / (1 + (a * a - 1) * x1))), st = Math.sqrt(1 - ct * ct), ph = 2 * PI * x0;
      const h: V = [t[0] * st * Math.cos(ph) + b[0] * st * Math.sin(ph) + n[0] * ct, t[1] * st * Math.cos(ph) + b[1] * st * Math.sin(ph) + n[1] * ct, t[2] * st * Math.cos(ph) + b[2] * st * Math.sin(ph) + n[2] * ct];
      const vh = n[0] * h[0] + n[1] * h[1] + n[2] * h[2]; const l: V = [2 * vh * h[0] - n[0], 2 * vh * h[1] - n[1], 2 * vh * h[2] - n[2]]; const nl = n[0] * l[0] + n[1] * l[1] + n[2] * l[2];
      if (nl > 0) { const c = sky(l); const cl: V = [Math.min(c[0], 8), Math.min(c[1], 8), Math.min(c[2], 8)]; r += cl[0] * nl; g += cl[1] * nl; bl += cl[2] * nl; wsum += nl; } }
    const k = (j * EW + i) * 3; out[k] = r / wsum; out[k + 1] = g / wsum; out[k + 2] = bl / wsum; }
  return out; }
export function lutAB(NoV: number, r: number, N = 96): [number, number] { const Vv = [Math.sqrt(1 - NoV * NoV), 0, NoV]; let A = 0, B = 0; const a = r * r, a2 = r ** 4;
  for (let i = 0; i < N; i++) { const ct = Math.min(1, Math.sqrt((1 - radInv(i)) / (1 + (a * a - 1) * radInv(i)))), st = Math.sqrt(1 - ct * ct), ph = (2 * PI * i) / N; const H = [st * Math.cos(ph), st * Math.sin(ph), ct]; const vh = Vv[0] * H[0] + Vv[2] * H[2];
    const NoL = Math.min(1, Math.max(0, 2 * vh * H[2] - Vv[2])), NoH = Math.min(1, Math.max(0, H[2])), VoH = Math.min(1, Math.max(0, vh)); if (NoL > 0) { const vis = 0.5 / (NoL * Math.sqrt(NoV * NoV * (1 - a2) + a2) + NoV * Math.sqrt(NoL * NoL * (1 - a2) + a2)); const vp = (vis * VoH * NoL) / NoH, Fc = (1 - VoH) ** 5; A += (1 - Fc) * vp; B += Fc * vp; } }
  return [(4 * A) / N, (4 * B) / N]; }
const LN = 16; let LUT: Float32Array | null = null; const lut = () => { if (!LUT) { LUT = new Float32Array(LN * LN * 2); for (let j = 0; j < LN; j++) for (let i = 0; i < LN; i++) { const [A, B] = lutAB(Math.max(0.02, (i + 0.5) / LN), (j + 0.5) / LN); LUT[(j * LN + i) * 2] = A; LUT[(j * LN + i) * 2 + 1] = B; } } return LUT; };
const lutAt = (nv: number, r: number): [number, number] => { const L = lut(); const i = Math.min(LN - 1, Math.max(0, Math.floor(nv * LN))), j = Math.min(LN - 1, Math.max(0, Math.floor(r * LN))); return [L[(j * LN + i) * 2], L[(j * LN + i) * 2 + 1]]; };
const envAt = (E: Float32Array, d: V): V => { const ph = Math.atan2(d[2], d[0]), th = Math.acos(Math.max(-1, Math.min(1, d[1]))); const i = Math.min(EW - 1, Math.max(0, Math.floor(((ph + PI) / (2 * PI)) * EW))), j = Math.min(EH - 1, Math.max(0, Math.floor((th / PI) * EH))); const k = (j * EW + i) * 3; return [E[k], E[k + 1], E[k + 2]]; };
export default (el: HTMLElement, animated: boolean) => {
  let rough = 0.35, f0 = 0.04; let env = prefilter(rough); let img: ImageData | null = null; let iw = 0; const off = document.createElement("canvas"); const octx = off.getContext("2d")!;
  const d: Demo = { frames: 1, aspect: 0.62, caption: "Split-sum image-based lighting: a sphere lit by a prefiltered sky times the BRDF table's scale and bias; move the roughness and F0 sliders",
    render(ctx, w, h) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const S = Math.min(Math.floor(h - 40), Math.floor(w * 0.55)), R = Math.min(140, S);
      if (!img || iw !== R) { off.width = R; off.height = R; img = octx.createImageData(R, R); iw = R; }
      for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) { const u = (x + 0.5) / R * 2 - 1, v = 1 - (y + 0.5) / R * 2, q = u * u + v * v, p = (y * R + x) * 4;
        if (q > 1) { const bg = sky(norm([u * 0.6, v * 0.6 + 0.1, 1])); for (let ch = 0; ch < 3; ch++) img.data[p + ch] = 255 * Math.pow(bg[ch] / (1 + bg[ch]), 1 / 2.2) * 0.55; img.data[p + 3] = 255; continue; }
        const n: V = [u, v, Math.sqrt(1 - q)]; const nv = n[2]; const rr: V = [2 * nv * n[0], 2 * nv * n[1], 2 * nv * n[2] - 1]; const e = envAt(env, [rr[0], rr[1], -rr[2]]); const [A, B] = lutAt(nv, rough); const k = f0 * A + B;
        for (let ch = 0; ch < 3; ch++) { const L = e[ch] * k * 2.2; img.data[p + ch] = 255 * Math.pow(L / (1 + L), 1 / 2.2); } img.data[p + 3] = 255; }
      octx.putImageData(img, 0, 0); const sx = 8, sy = 26; ctx.drawImage(off, sx, sy, S, S);
      const lx = sx + S + 16, ls = Math.min(w - lx - 8, S - 24); if (ls > 40) { const L = lut(); const cs = ls / LN; for (let j = 0; j < LN; j++) for (let i = 0; i < LN; i++) { const A = L[(j * LN + i) * 2], B = L[(j * LN + i) * 2 + 1]; ctx.fillStyle = "rgb(" + Math.round(A * 255) + "," + Math.round(Math.min(1, B * 6) * 255) + ",40)"; ctx.fillRect(lx + i * cs, sy + ls - (j + 1) * cs, cs + 0.5, cs + 0.5); }
        ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.strokeRect(lx + 0.95 * ls - 4, sy + ls - rough * ls - 4, 8, 8); ctx.lineWidth = 1; text(ctx, "A red, B green x6", lx, sy + ls + 14, c.mut, 10); text(ctx, "NdotV ->, roughness up", lx, sy + ls + 26, c.mut, 10); }
      const [A, B] = lutAt(0.95, rough); text(ctx, "roughness " + rough.toFixed(2) + ", F0 " + f0.toFixed(2) + ": centre A " + A.toFixed(3) + ", B " + B.toFixed(3), 8, 16, c.ink, 11); },
    extra(bar, refresh) { slider(bar, "roughness", 0, 1, 0.05, rough, (x) => { rough = x; env = prefilter(Math.max(0.02, rough)); refresh(); }); slider(bar, "F0", 0.02, 1, 0.02, f0, (x) => { f0 = x; refresh(); }); } };
  return run(el, d, animated);
};
