import { define, backdrop, tag, vignette, pal, srgb } from "../../../packages/visuals/src/kit.ts";
// AgX tone mapping following three.js (tonemapping_pars_fragment.glsl.js, MIT): Rec. 2020, inset matrix, log2 encoding between fixed limits,
// polynomial contrast curve, outset matrix, power 2.2, back to sRGB. A ray-cast HDR scene (bright coloured emissive spheres over a floor) is shown
// with AgX on the left and a per-channel Reinhard curve on the right.
type T = [number, number, number]; type S = Record<string, never>;
const M = (m: number[][], v: T): T => [m[0][0] * v[0] + m[1][0] * v[1] + m[2][0] * v[2], m[0][1] * v[0] + m[1][1] * v[1] + m[2][1] * v[2], m[0][2] * v[0] + m[1][2] * v[1] + m[2][2] * v[2]];
const S2R = [[0.6274, 0.0691, 0.0164], [0.3293, 0.9195, 0.088], [0.0433, 0.0113, 0.8956]], R2S = [[1.6605, -0.1246, -0.0182], [-0.5876, 1.1329, -0.1006], [-0.0728, -0.0083, 1.1187]];
const IN = [[0.856627153315983, 0.137318972929847, 0.11189821299995], [0.0951212405381588, 0.761241990602591, 0.0767994186031903], [0.0482516061458583, 0.101439036467562, 0.811302368396859]];
const OUT = [[1.1271005818144368, -0.1413297634984383, -0.14132976349843826], [-0.11060664309660323, 1.157823702216272, -0.11060664309660294], [-0.016493938717834573, -0.016493938717834257, 1.2519364065950405]];
const curve = (x: number) => { const x2 = x * x, x4 = x2 * x2; return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232; };
const agx = (c: T): T => { let v = M(IN, M(S2R, c)); v = v.map((x) => Math.min(1, Math.max(0, (Math.log2(Math.max(x, 1e-10)) + 12.47393) / (4.026069 + 12.47393)))) as T; v = M(OUT, v.map(curve) as T); v = v.map((x) => Math.pow(Math.max(0, x), 2.2)) as T; return M(R2S, v).map((x) => Math.min(1, Math.max(0, x))) as T; };
const GW = 150, GH = 120;
export default define<S>({ domain: "rendering", seed: 3, params: { scene: "150x120 per side", lights: 3 }, illustrative: true, animated: false,
  alt: "Two copies of the same small scene side by side: three glowing spheres, red, green and blue, floating above a grey floor that they light with coloured pools. On the left, labelled AgX, the sphere centres burn towards white and their glow fades smoothly into the floor. On the right, labelled per-channel curve, the same spheres keep more of their saturated red, green and blue, with less shift towards white in their cores.",
  setup: () => ({}),
  draw(g) { backdrop(g, "rendering", false); const p = pal("rendering"); const { ctx } = g;
    const L: [number, number, number, T][] = [[-1.3, 1.0, 5.5, [40, 1.5, 0.6]], [0, 1.2, 6.2, [1.0, 30, 1.5]], [1.3, 1.0, 5.5, [0.8, 2.5, 50]]];
    const hdr = new Float32Array(GW * GH * 3);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const dx = (i - GW / 2) / (GH * 0.9), dy = -(j - GH / 2) / (GH * 0.9) + 0.05, ln = Math.hypot(dx, dy, 1); const rd: T = [dx / ln, dy / ln, 1 / ln], ro: T = [0, 1.0, 0]; let col: T = [0.01, 0.012, 0.02], best = 1e9;
      if (rd[1] < 0) { const t = -ro[1] / rd[1]; if (t < 40) { best = t; const px = rd[0] * t, pz = rd[2] * t; col = [0, 0, 0]; for (const [lx, ly, lz, lc] of L) { const ddx = lx - px, ddy = ly, ddz = lz - pz, d2 = ddx * ddx + ddy * ddy + ddz * ddz; const nd = ddy / Math.sqrt(d2); for (let q = 0; q < 3; q++) col[q] += (lc[q] * 0.12 * nd) / d2 * 0.55; } } }
      for (const [lx, ly, lz, lc] of L) { const oc: T = [ro[0] - lx, ro[1] - ly, ro[2] - lz]; const b = oc[0] * rd[0] + oc[1] * rd[1] + oc[2] * rd[2]; const hd = b * b - (oc[0] ** 2 + oc[1] ** 2 + oc[2] ** 2 - 0.36); if (hd > 0) { const t = -b - Math.sqrt(hd); if (t > 0 && t < best) { best = t; const edge = Math.sqrt(hd) / 0.6; col = [lc[0] * (0.3 + edge), lc[1] * (0.3 + edge), lc[2] * (0.3 + edge)]; } }
        const glow = Math.max(0, -b) > 0 ? Math.exp(-(oc[0] ** 2 + oc[1] ** 2 + oc[2] ** 2 - b * b) * 3) * 0.6 : 0; for (let q = 0; q < 3; q++) col[q] += lc[q] * glow * 0.08; }
      hdr.set(col, (j * GW + i) * 3); }
    const blit = (x: number, y: number, w: number, h: number, f: (c: T) => T) => { const cv = new OffscreenCanvas(GW, GH); const c2 = cv.getContext("2d")!; const im = c2.createImageData(GW, GH); for (let k = 0; k < GW * GH; k++) { const o = f([hdr[k * 3], hdr[k * 3 + 1], hdr[k * 3 + 2]]); for (let q = 0; q < 3; q++) im.data[k * 4 + q] = Math.round(srgb(Math.min(1, Math.max(0, o[q]))) * 255); im.data[k * 4 + 3] = 255; } c2.putImageData(im, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, x, y, w, h); ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.strokeRect(x, y, w, h); };
    blit(20, 44, 290, 232, agx); blit(330, 44, 290, 232, (c) => c.map((x) => x / (1 + x)) as T);
    tag(g, "AgX (three.js steps)", 165, 296, { align: "center", size: 11, color: p.glow }); tag(g, "per-channel curve (Reinhard)", 475, 296, { align: "center", size: 11 });
    tag(g, "same HDR input: lights 30 to 50 times brighter than white", 320, 326, { align: "center", size: 10 });
    vignette(g, 0.12); tag(g, "AgX tone mapping: bright colours roll off to white", 16, 18, { maxW: 600, color: p.glow }); } });
