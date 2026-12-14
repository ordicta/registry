import { define, backdrop, tag, vignette, pixels, aces, srgb, type RGB } from "../../../packages/visuals/src/kit.ts";
// Spherical-harmonics irradiance run for real: a sky with a low warm sun and a dark ground (top strip, as a
// latitude-longitude map) is projected onto 9 RGB coefficients with 4096 equal-area directions, as three.js does per
// cube texel. Left ball: diffuse light from summing every direction per pixel. Right ball: three.js getIrradianceAt,
// a quadratic polynomial in the normal using only the 9 coefficients. Below: the coefficient values (green channel).
type V = [number, number, number];
const basis = (x: number, y: number, z: number) => [0.282095, 0.488603 * y, 0.488603 * z, 0.488603 * x, 1.092548 * x * y, 1.092548 * y * z, 0.315392 * (3 * z * z - 1), 1.092548 * x * z, 0.546274 * (x * x - y * y)];
const irr = (c: V[], x: number, y: number, z: number): V => { const k = [0.886227, 1.023328 * y, 1.023328 * z, 1.023328 * x, 0.858086 * x * y, 0.858086 * y * z, 0.743125 * z * z - 0.247708, 0.858086 * x * z, 0.429043 * (x * x - y * y)]; const o: V = [0, 0, 0]; for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) o[j] += c[i][j] * k[i]; return o; };
const SUN: V = (() => { const v: V = [0.75, 0.38, 0.55]; const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; })();
const L = (d: V): V => { const up = Math.max(0, d[1]), s = Math.pow(Math.max(0, d[0] * SUN[0] + d[1] * SUN[1] + d[2] * SUN[2]), 12) * 7; return d[1] >= 0 ? [0.08 + 0.04 * up + s, 0.18 + 0.14 * up + 0.7 * s, 0.5 + 0.45 * up + 0.35 * s] : [0.24 + s, 0.15 + 0.7 * s, 0.07 + 0.35 * s]; };
interface S { ds: V[]; ls: V[]; c: V[] }
export default define<S>({ domain: "lighting", seed: 4, params: { directions: 4096, bands: 3, coefficients: 9 }, illustrative: true, animated: false,
  alt: "Top, a wide strip showing a sky: blue above the horizon, a broad bright warm sun low on the right and brown ground below. Underneath, two shaded white balls side by side: the left is lit by adding up light from 4096 directions for every pixel, the right by only nine spherical-harmonic numbers; both are warm orange on the sun side, blue on the far side and top, and brownish below, and look nearly identical. A row of nine small bars at the bottom shows the coefficient values.",
  setup: () => { const n = 4096, ds: V[] = [], ga = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y); ds.push([Math.cos(i * ga) * r, y, Math.sin(i * ga) * r]); } const ls = ds.map(L);
    const c: V[] = Array.from({ length: 9 }, () => [0, 0, 0] as V); const w = (4 * Math.PI) / n; ds.forEach((d, k) => { const b = basis(...d); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) c[i][j] += ls[k][j] * b[i] * w; }); return { ds, ls, c }; },
  draw(g, s) { backdrop(g, "lighting"); const { ctx } = g; const tm = (v: number) => srgb(aces(v * 0.9));
    pixels(g, 40, 44, 560, 74, (u, v, o) => { const ph = (u - 0.5) * 2 * Math.PI, th = (0.5 - v) * Math.PI; const d: V = [Math.cos(th) * Math.sin(ph), Math.sin(th), Math.cos(th) * Math.cos(ph)]; const l = L(d); o[0] = tm(l[0]); o[1] = tm(l[1]); o[2] = tm(l[2]); }, 0.6);
    const ball = (cx: number, sh: boolean) => pixels(g, cx - 82, 136, 164, 164, (u, v, o: RGB) => { const x = u * 2 - 1, y = 1 - v * 2, rr = x * x + y * y; if (rr > 1) { o[0] = -1; return; } const n: V = [x, y, Math.sqrt(1 - rr)];
      // view from +z: the sun (x > 0, z > 0) lights the right front
      let e: V; if (sh) e = irr(s.c, n[0], n[1], n[2]); else { e = [0, 0, 0]; for (let k = 0; k < s.ds.length; k += 2) { const d = s.ds[k], cd = n[0] * d[0] + n[1] * d[1] + n[2] * d[2]; if (cd > 0) { const l = s.ls[k]; e[0] += l[0] * cd; e[1] += l[1] * cd; e[2] += l[2] * cd; } } const w = (8 * Math.PI) / s.ds.length; e = [e[0] * w, e[1] * w, e[2] * w]; }
      for (let j = 0; j < 3; j++) o[j] = tm((0.6 * Math.max(0, e[j])) / Math.PI); }, 0.5);
    ball(200, false); ball(440, true);
    const bw = 30, bx = 320 - (9 * bw) / 2, by = 318; s.c.forEach((q, i) => { const h = Math.max(-1, Math.min(1, q[1] / 2)) * 16; ctx.fillStyle = i === 0 ? "#ffd27a" : i < 4 ? "#9ad0ff" : "#c9a2ff"; ctx.fillRect(bx + i * bw + 6, by - Math.max(0, h), bw - 12, Math.abs(h) + 0.5); });
    vignette(g, 0.25); tag(g, "spherical harmonics: the whole sky's diffuse light in 9 numbers", 16, 22, { maxW: 470 });
    tag(g, "every direction", 200, 132, { align: "center", size: 10, maxW: 150 }); tag(g, "9 coefficients", 440, 132, { align: "center", size: 10, maxW: 150 }); tag(g, "bands 0, 1, 2", 320, 344, { align: "center", size: 9, maxW: 200 }); } });
