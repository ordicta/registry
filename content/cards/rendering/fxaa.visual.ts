import { define, backdrop, tag, pixels, vignette, glowLine, dot, pal } from "../../../packages/visuals/src/kit.ts";
// FXAA run for real with the same CPU port of three.js's FXAAShader as the demo (luminance only, contrast threshold
// 0.0312, relative 0.063, sub-pixel 1.0). A 96 x 54 image of a triangle, a thin bar and a ring is drawn with one
// sample per pixel and no anti-aliasing, then filtered. Both panels show the same 48 x 40 corner, raw on the left and FXAA's output
// on the right, with each image pixel as a visible square so the smoothing of the steps can be seen.
function fxaa(img: Float32Array, W: number, H: number, ct = 0.0312, rt = 0.063, sub = 1.0) {
  const steps = [1, 1.5, 2, 2, 2, 4], GUESS = 8; const at = (x: number, y: number) => img[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))];
  const S = (u: number, v: number) => { const x = u - 0.5, y = v - 0.5, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0; return (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) + (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy; };
  const out = new Float32Array(W * H), touched = new Uint8Array(W * H);
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    let u = px + 0.5, v = py + 0.5; const m = S(u, v), n = S(u, v + 1), e = S(u + 1, v), s = S(u, v - 1), w = S(u - 1, v);
    const hi = Math.max(n, e, s, w, m), lo = Math.min(n, e, s, w, m), con = hi - lo; if (con < Math.max(ct, rt * hi)) { out[py * W + px] = m; continue; }
    const ne = S(u + 1, v + 1), nw = S(u - 1, v + 1), se = S(u + 1, v - 1), sw = S(u - 1, v - 1);
    let f = (2 * (n + e + s + w) + ne + nw + se + sw) / 12; f = Math.min(1, Math.max(0, Math.abs(f - m) / con)); const sm = f * f * (3 - 2 * f); const pixelBlend = sm * sm * sub;
    const hor = Math.abs(n + s - 2 * m) * 2 + Math.abs(ne + se - 2 * e) + Math.abs(nw + sw - 2 * w), ver = Math.abs(e + w - 2 * m) * 2 + Math.abs(ne + nw - 2 * n) + Math.abs(se + sw - 2 * s);
    const isH = hor >= ver; const pL = isH ? n : e, nL = isH ? s : w; const pG = Math.abs(pL - m), nG = Math.abs(nL - m); let step = 1, opp = pL, grad = pG; if (pG < nG) { step = -1; opp = nL; grad = nG; }
    let eu = u, ev = v; const du = isH ? 1 : 0, dv = isH ? 0 : 1; if (isH) ev += step * 0.5; else eu += step * 0.5; const edgeL = (m + opp) * 0.5, gT = grad * 0.25;
    let pu = eu + du * steps[0], pv = ev + dv * steps[0], pD = S(pu, pv) - edgeL, pEnd = Math.abs(pD) >= gT; for (let i = 1; i < 6 && !pEnd; i++) { pu += du * steps[i]; pv += dv * steps[i]; pD = S(pu, pv) - edgeL; pEnd = Math.abs(pD) >= gT; } if (!pEnd) { pu += du * GUESS; pv += dv * GUESS; }
    let nu = eu - du * steps[0], nv = ev - dv * steps[0], nD = S(nu, nv) - edgeL, nEnd = Math.abs(nD) >= gT; for (let i = 1; i < 6 && !nEnd; i++) { nu -= du * steps[i]; nv -= dv * steps[i]; nD = S(nu, nv) - edgeL; nEnd = Math.abs(nD) >= gT; } if (!nEnd) { nu -= du * GUESS; nv -= dv * GUESS; }
    const pDist = isH ? pu - u : pv - v, nDist = isH ? u - nu : v - nv; let sd: number, sign: boolean; if (pDist <= nDist) { sd = pDist; sign = pD >= 0; } else { sd = nDist; sign = nD >= 0; }
    const edgeBlend = sign === (m - edgeL >= 0) ? 0 : 0.5 - sd / (pDist + nDist); const fb = Math.max(pixelBlend, edgeBlend); if (isH) v += step * fb; else u += step * fb;
    out[py * W + px] = S(u, v); touched[py * W + px] = 1; }
  return { out, touched };
}
const GW = 96, GH = 54;
function raster() { const img = new Float32Array(GW * GH); const tri = [[14, 46], [44, 6], [62, 40]]; const ins = (x: number, y: number, P: number[][]) => { let s = 0; for (let i = 0; i < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length]; const c = (bx - ax) * (y - ay) - (by - ay) * (x - ax); if (!s) s = Math.sign(c); else if (Math.sign(c) !== s && c !== 0) return false; } return true; };
  const b = 0.42, ux = Math.cos(b), uy = Math.sin(b), bx = 70, by = 30; const bar = [[bx - ux * 26 - uy * 1.5, by - uy * 26 + ux * 1.5], [bx + ux * 26 - uy * 1.5, by + uy * 26 + ux * 1.5], [bx + ux * 26 + uy * 1.5, by + uy * 26 - ux * 1.5], [bx - ux * 26 + uy * 1.5, by - uy * 26 - ux * 1.5]];
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const px = x + 0.5, py = y + 0.5; let v = 0.06; const rr = Math.hypot(px - 78, py - 14); if (rr > 6 && rr < 9.5) v = 0.8; if (ins(px, py, tri)) v = 0.95; if (ins(px, py, bar)) v = 0.55; img[y * GW + x] = v; } return img; }
export default define<{ a: Float32Array; b: Float32Array; t: Uint8Array }>({ domain: "rendering", seed: 1, params: { image: GW + " x " + GH, contrast: 0.0312, relative: 0.063, subpixel: 1 }, illustrative: false, animated: false, stillAt: 0.5,
  alt: "Two magnified copies of the same corner of a low-resolution image, where a white triangle meets a grey diagonal bar on a dark background, with every pixel drawn as a visible square. On the left every slanted edge is a hard staircase of pixels. On the right, after FXAA, the same edges are softened into graded ramps of grey so the steps blend into smooth slopes, while flat areas inside the shapes are untouched. A faint warm tint marks the pixels the filter changed.",
  setup() { const a = raster(); const r = fxaa(a, GW, GH); return { a, b: r.out, t: r.touched }; },
  draw(g, s) { backdrop(g, "rendering", false); const cx0 = 10, cy0 = 6, cw = 48, ch = 40, pw = 288, ph = 240, y0 = 64, xa = 24, xb = 640 - 24 - pw;
    const panel = (x0: number, src: Float32Array, mark: boolean) => pixels(g, x0, y0, pw, ph, (u, v, o) => { const fx = u * cw, fy = v * ch, x = cx0 + Math.min(cw - 1, Math.floor(fx)), y = cy0 + Math.min(ch - 1, Math.floor(fy)), i = y * GW + x; const val = src[i]; const edge = fx - Math.floor(fx) < 0.06 || fy - Math.floor(fy) < 0.06 ? 0.85 : 1;
      o[0] = val * edge; o[1] = val * edge; o[2] = val * edge * 1.04; if (mark && s.t[i]) { o[0] = Math.min(1, o[0] * 0.9 + 0.1); o[1] *= 0.94; o[2] *= 0.82; } }, 1);
    panel(xa, s.a, false); panel(xb, s.b, true);
    vignette(g, 0.3); tag(g, "no anti-aliasing (one sample per pixel)", xa, 42, { maxW: pw }); tag(g, "after FXAA, the same pixels", xb, 42, { maxW: pw }); tag(g, "a " + cw + " x " + ch + " corner of a " + GW + " x " + GH + " image; warm tint: pixels FXAA changed", 320, 330, { align: "center", size: 10, maxW: 600 }); } });
