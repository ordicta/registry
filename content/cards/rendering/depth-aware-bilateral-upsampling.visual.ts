import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Depth-aware bilateral upsampling following FidelityFX CACAO (ffx_cacao.hlsl, MIT), ported: a small scene of spheres on
// a ground plane is ray traced at 180 x 150 for depth, with an analytic sphere-occlusion term standing in for AO. The AO
// is point-sampled at half resolution (as a half-res AO pass computes it), then brought back up twice: bilinear, and with the CACAO weights (5 x 5 window,
// exp(-d^2 / 5) x exp(-dz^2 / 0.01) on view depth, 0.001 seed on the nearest sample). Panels: half-res input, bilinear,
// depth-aware, each enlarged around a sphere's silhouette.
const FW = 180, FH = 150;
type S = { ao: Float32Array; lin: Float32Array; bil: Float32Array; low: Float32Array; err: [number, number] };
const SPH: [number, number, number, number][] = [[-0.9, 0.6, 5.2, 0.6], [0.55, 0.45, 4.2, 0.45], [0.25, 0.9, 7.0, 0.9], [-0.15, 0.25, 3.4, 0.25]];
function trace(px: number, py: number) { const dx = (px / FW - 0.5) * 1.6, dy = -(py / FH - 0.5) * 1.33 + 0.18, dz = 1; const l = Math.hypot(dx, dy, dz); const d = [dx / l, dy / l, dz / l]; const o = [0, 1.1, 0];
  let tBest = Infinity, n = [0, 1, 0], hitS = -1; for (let i = 0; i < SPH.length; i++) { const [cx, cy, cz, r] = SPH[i]; const oc = [o[0] - cx, o[1] - cy, o[2] - cz]; const b = oc[0] * d[0] + oc[1] * d[1] + oc[2] * d[2]; const c = oc[0] ** 2 + oc[1] ** 2 + oc[2] ** 2 - r * r; const h = b * b - c; if (h > 0) { const t = -b - Math.sqrt(h); if (t > 0 && t < tBest) { tBest = t; hitS = i; } } }
  if (d[1] < 0) { const t = -o[1] / d[1]; if (t < tBest) { tBest = t; hitS = -1; } } if (!isFinite(tBest)) return { z: 60, ao: 1 };
  const p = [o[0] + d[0] * tBest, o[1] + d[1] * tBest, o[2] + d[2] * tBest]; if (hitS >= 0) { const [cx, cy, cz, r] = SPH[hitS]; n = [(p[0] - cx) / r, (p[1] - cy) / r, (p[2] - cz) / r]; }
  let occ = 0; for (let i = 0; i < SPH.length; i++) { if (i === hitS) continue; const [cx, cy, cz, r] = SPH[i]; const v = [cx - p[0], cy - p[1], cz - p[2]]; const dd = Math.hypot(v[0], v[1], v[2]); const cosT = Math.max(0, (v[0] * n[0] + v[1] * n[1] + v[2] * n[2]) / dd); occ += cosT * (r * r) / (dd * dd); }
  if (hitS >= 0) occ += Math.max(0, -n[1]) * 0.5; return { z: tBest * d[2], ao: Math.max(0.05, 1 - 1.6 * occ) }; }
export default define<S>({ domain: "rendering", seed: 3, params: { full: "180 x 150", window: "5 x 5", sigmaSpatial2: 5, sigmaDepth: 0.01 }, illustrative: true, animated: false,
  alt: "Three panels of the same grey occlusion image of four spheres resting on a floor, each with soft dark contact shadows under and between the spheres. Left, the half-resolution input, visibly blocky. Middle, bilinear upscaling: smooth, but the sphere outlines are fuzzy and dark shadow from the floor bleeds onto the lower rims of the spheres. Right, depth-aware upscaling: the outlines are crisp and the floor shadow stops at each sphere's edge. Small labels give the average error against the full-resolution reference along edges for bilinear and depth-aware.",
  setup: () => { const ao = new Float32Array(FW * FH), z = new Float32Array(FW * FH); for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const r = trace(x + 0.5, y + 0.5); ao[y * FW + x] = r.ao; z[y * FW + x] = r.z; }
    const LW = FW / 2, LH = FH / 2; const low = new Float32Array(LW * LH), lz = new Float32Array(LW * LH); for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { low[y * LW + x] = ao[2 * y * FW + 2 * x]; lz[y * LW + x] = z[2 * y * FW + 2 * x]; }
    const at = (a: Float32Array, x: number, y: number) => a[Math.min(LH - 1, Math.max(0, y)) * LW + Math.min(LW - 1, Math.max(0, x))];
    const lin = new Float32Array(FW * FH), bil = new Float32Array(FW * FH); let eL = 0, eB = 0, ne = 0;
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const u = (x + 0.5) / 2 - 0.5, v = (y + 0.5) / 2 - 0.5, x0 = Math.floor(u), y0 = Math.floor(v), fx = u - x0, fy = v - y0; const i = y * FW + x;
      lin[i] = (at(low, x0, y0) * (1 - fx) + at(low, x0 + 1, y0) * fx) * (1 - fy) + (at(low, x0, y0 + 1) * (1 - fx) + at(low, x0 + 1, y0 + 1) * fx) * fy;
      const bx = x >> 1, by = y >> 1, ox = (x & 1) * 0.5, oy = (y & 1) * 0.5; let sw = 0.001, sa = 0.001 * at(low, bx, by);
      for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) { const d2 = (k - ox) ** 2 + (j - oy) ** 2; const dz = z[i] - at(lz, bx + k, by + j); const w = Math.exp(-d2 / 5) * Math.exp(-(dz * dz) / 0.01); sw += w; sa += w * at(low, bx + k, by + j); }
      bil[i] = sa / sw; const edge = x > 0 && y > 0 && x < FW - 1 && y < FH - 1 && (Math.abs(z[i] - z[i + 1]) > 0.3 || Math.abs(z[i] - z[i + FW]) > 0.3); if (edge) { eL += Math.abs(lin[i] - ao[i]); eB += Math.abs(bil[i] - ao[i]); ne++; } }
    const lowUp = new Float32Array(FW * FH); for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) lowUp[y * FW + x] = at(low, x >> 1, y >> 1);
    return { ao, lin, bil, low: lowUp, err: [eL / ne, eB / ne] }; },
  draw(g, s) { backdrop(g, "rendering", false); const p = pal("rendering"); const { ctx } = g; const pw = 196, ph = 163, y0 = 52; const xs = [14, 222, 430];
    const panel = (a: Float32Array, x0: number) => { const img = ctx.createImageData(FW, FH); for (let i = 0; i < FW * FH; i++) { const v = Math.round(Math.max(0, Math.min(1, a[i])) * 236); img.data[4 * i] = v; img.data[4 * i + 1] = v; img.data[4 * i + 2] = Math.min(255, v + 10); img.data[4 * i + 3] = 255; }
      const c = new OffscreenCanvas(FW, FH); c.getContext("2d")!.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, x0, y0, pw, ph);
      // enlarged inset around the front sphere's lower rim
      ctx.drawImage(c, 96, 96, 36, 30, x0 + 40, y0 + ph + 12, 116, 97); ctx.strokeStyle = "rgba(255,180,84,0.9)"; ctx.lineWidth = 1.2; ctx.strokeRect(x0 + (96 / FW) * pw, y0 + (96 / FH) * ph, (36 / FW) * pw, (30 / FH) * ph); ctx.strokeRect(x0 + 40, y0 + ph + 12, 116, 97); };
    panel(s.low, xs[0]); panel(s.lin, xs[1]); panel(s.bil, xs[2]);
    tag(g, "half-res input (90 x 75)", xs[0] + pw / 2, y0 - 10, { align: "center", size: 10 }); tag(g, "bilinear: edge error " + s.err[0].toFixed(3), xs[1] + pw / 2, y0 - 10, { align: "center", size: 10 }); tag(g, "depth-aware: edge error " + s.err[1].toFixed(3), xs[2] + pw / 2, y0 - 10, { align: "center", size: 10, color: p.glow });
    vignette(g, 0.1); tag(g, "Bilateral upsampling: weights by distance and by depth match keep AO edges sharp", 16, 16, { maxW: 610, color: p.glow }); } });
