import { run, C, text, slider, btn, type Demo } from "./kit.ts";
// FXAA on the CPU, following three.js's FXAAShader (the 3.11 quality path with luminance only). A small scene of
// shapes is drawn with no anti-aliasing (one sample at each pixel centre), so edges are hard stairs. For each pixel
// FXAA reads its four neighbours: if their contrast is below max(0.0312, 0.063 x the brightest), it is skipped.
// Otherwise it decides whether the edge runs across or along, walks both ways along it (steps 1, 1.5, 2, 2, 2, 4,
// then a guess of 8) to find where the edge ends, and shifts its sample towards the neighbour by an amount from how
// far it is from the nearer end, or by a sub-pixel blend for lone dots. Both panels are shown scaled up with no
// smoothing so each square is one pixel. "Mask" tints the pixels FXAA actually changed.
const GW = 72, GH = 48;
export function fxaa(img: Float32Array, W: number, H: number, ct = 0.0312, rt = 0.063, sub = 1.0) {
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
// hard-edged raster: one sample per pixel centre, no coverage
function scene(t: number) { const img = new Float32Array(GW * GH).fill(0.08); const cx = GW * 0.36, cy = GH * 0.5, a = t * Math.PI * 2;
  const tri = [0, 1, 2].map((i) => [cx + Math.cos(a + (i * 2 * Math.PI) / 3) * 17, cy + Math.sin(a + (i * 2 * Math.PI) / 3) * 17]);
  const ins = (x: number, y: number, P: number[][]) => { let s = 0; for (let i = 0; i < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length]; const c = (bx - ax) * (y - ay) - (by - ay) * (x - ax); if (c === 0) continue; if (!s) s = Math.sign(c); else if (Math.sign(c) !== s) return false; } return true; };
  const b = -a * 0.5 + 0.3, bx = GW * 0.74, by = GH * 0.5, ux = Math.cos(b), uy = Math.sin(b); const bar = [[bx - ux * 20 - uy * 1.6, by - uy * 20 + ux * 1.6], [bx + ux * 20 - uy * 1.6, by + uy * 20 + ux * 1.6], [bx + ux * 20 + uy * 1.6, by + uy * 20 - ux * 1.6], [bx - ux * 20 + uy * 1.6, by - uy * 20 - ux * 1.6]];
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const px = x + 0.5, py = y + 0.5; let v = 0.08; if (ins(px, py, tri)) v = 0.92; if (ins(px, py, bar)) v = 0.62; if ((px - GW * 0.6) ** 2 + (py - GH * 0.2) ** 2 < 2.2) v = 1; img[y * GW + x] = v; }
  return img; }
export default (el: HTMLElement, animated: boolean) => {
  let mask = false, sub = 1.0; const cv = document.createElement("canvas"); cv.width = GW; cv.height = GH; const cx = cv.getContext("2d")!; const id = cx.createImageData(GW, GH); const F = 480;
  const paint = (src: Float32Array, touched: Uint8Array | null, tint: number[], tint2: number[]) => { for (let i = 0; i < GW * GH; i++) { const v = src[i]; const T = touched && mask && touched[i] ? tint2 : tint; id.data[i * 4] = v * T[0]; id.data[i * 4 + 1] = v * T[1]; id.data[i * 4 + 2] = v * T[2]; id.data[i * 4 + 3] = 255; } cx.putImageData(id, 0, 0); };
  const d: Demo = { frames: F, fps: 30, aspect: 0.86, caption: "A spinning triangle and bar drawn with hard pixel edges, shown raw and after FXAA, which finds edges from brightness alone and blends along them", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const img = scene(k / F); const t0 = performance.now(); const r = fxaa(img, GW, GH, 0.0312, 0.063, sub); const ms = performance.now() - t0;
      const pw = w - 24, ph = Math.min((pw * GH) / GW, (h - 80) / 2), pwx = (ph * GW) / GH, x0 = (w - pwx) / 2; ctx.imageSmoothingEnabled = false;
      const base = [255, 255, 255], hot = [255, 180, 84]; paint(img, null, base, base); ctx.drawImage(cv, x0, 22, pwx, ph); paint(r.out, r.touched, base, hot); ctx.drawImage(cv, x0, 42 + ph, pwx, ph); ctx.imageSmoothingEnabled = true;
      let nt = 0; for (let i = 0; i < r.touched.length; i++) nt += r.touched[i];
      text(ctx, "no anti-aliasing, " + GW + " x " + GH + " pixels", x0, 15, c.ink, 11); text(ctx, "after FXAA: " + nt + " of " + GW * GH + " pixels changed", x0, 36 + ph, c.ink, 11);
      text(ctx, "sub-pixel blend " + sub.toFixed(2) + "; CPU port, " + ms.toFixed(1) + " ms this frame", x0, 58 + 2 * ph, c.mut, 10); },
    extra(bar, refresh) { const b = btn(bar, "Mask", () => { mask = !mask; b.textContent = mask ? "Hide mask" : "Mask"; refresh(); }); slider(bar, "sub-pixel", 0, 1, 0.25, 1, (v) => { sub = v; refresh(); }); } };
  return run(el, d, animated);
};
