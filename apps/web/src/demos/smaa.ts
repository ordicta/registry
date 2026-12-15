import { run, C, text, btn, slider, type Demo } from "./kit.ts";
// Morphological anti-aliasing in the style of SMAA (iryoku/smaa, SMAA.hlsl, MIT), simplified for a small CPU image: pass 1 is the luma edge
// test with local contrast adaptation (SMAALumaEdgeDetectionPS); pass 2 walks each edge run to both ends, reads the crossing edges there and
// computes the covered area under the line through the step midpoints (SMAA looks this up in its precomputed area texture instead);
// pass 3 mixes each pixel with one neighbour, picking the horizontal or vertical pair with the larger weight (SMAANeighborhoodBlendingPS).
type RGB = [number, number, number];
const luma = (c: RGB) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
export function edges(L: Float32Array, w: number, h: number, thr: number) { const E = new Uint8Array(w * h * 2); const at = (x: number, y: number) => L[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const l = at(x, y), dl = Math.abs(l - at(x - 1, y)), dt = Math.abs(l - at(x, y - 1)); let el = dl >= thr ? 1 : 0, et = dt >= thr ? 1 : 0; if (!el && !et) continue;
    const dr = Math.abs(l - at(x + 1, y)), db = Math.abs(l - at(x, y + 1)), dll = Math.abs(at(x - 1, y) - at(x - 2, y)), dtt = Math.abs(at(x, y - 1) - at(x, y - 2)); const fin = Math.max(dl, dt, dr, db, dll, dtt);
    if (fin > 2 * dl) el = 0; if (fin > 2 * dt) et = 0; E[(y * w + x) * 2] = el; E[(y * w + x) * 2 + 1] = et; } return E; }
// Height of the reconstructed line at position t in [0, len] for end offsets a, b (each -0.5, 0 or +0.5).
export function lineAt(t: number, len: number, a: number, b: number) { if (a !== 0 && b !== 0 && Math.sign(a) !== Math.sign(b)) return a + (b - a) * (t / len); const m = len / 2; if (t < m) return a * (1 - t / m); return b * ((t - m) / m); }
export function blend(img: RGB[], E: Uint8Array, w: number, h: number): RGB[] { const Wt = new Float32Array(w * h * 4); // up, down, left, right
  const ed = (x: number, y: number, k: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : E[(y * w + x) * 2 + k]);
  for (let y = 1; y < h; y++) { let x = 0; while (x < w) { if (!ed(x, y, 1)) { x++; continue; } let r = x; while (r + 1 < w && ed(r + 1, y, 1) && !ed(r + 1, y, 0) && !ed(r + 1, y - 1, 0)) r++;
      const a = ed(x, y, 0) ? 0.5 : ed(x, y - 1, 0) ? -0.5 : 0, b = ed(r + 1, y, 0) ? 0.5 : ed(r + 1, y - 1, 0) ? -0.5 : 0; const len = r - x + 1;
      for (let i = x; i <= r; i++) { const v = lineAt(i - x + 0.5, len, a, b); if (v > 0) Wt[(y * w + i) * 4] = v; else if (v < 0) Wt[((y - 1) * w + i) * 4 + 1] = -v; } x = r + 1; } }
  for (let x = 1; x < w; x++) { let y = 0; while (y < h) { if (!ed(x, y, 0)) { y++; continue; } let r = y; while (r + 1 < h && ed(x, r + 1, 0) && !ed(x, r + 1, 1) && !ed(x - 1, r + 1, 1)) r++;
      const a = ed(x, y, 1) ? 0.5 : ed(x - 1, y, 1) ? -0.5 : 0, b = ed(x, r + 1, 1) ? 0.5 : ed(x - 1, r + 1, 1) ? -0.5 : 0; const len = r - y + 1;
      for (let i = y; i <= r; i++) { const v = lineAt(i - y + 0.5, len, a, b); if (v > 0) Wt[(i * w + x) * 4 + 2] = v; else if (v < 0) Wt[(i * w + x - 1) * 4 + 3] = -v; } y = r + 1; } }
  const out: RGB[] = new Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4, me = img[y * w + x]; const up = Wt[o], dn = Wt[o + 1], lf = Wt[o + 2], rt = Wt[o + 3];
    if (up + dn + lf + rt < 1e-5) { out[y * w + x] = me; continue; } const hz = Math.max(lf, rt) > Math.max(up, dn); const w1 = hz ? lf : up, w2 = hz ? rt : dn; const n1 = hz ? img[y * w + Math.max(0, x - 1)] : img[Math.max(0, y - 1) * w + x], n2 = hz ? img[y * w + Math.min(w - 1, x + 1)] : img[Math.min(h - 1, y + 1) * w + x]; const k = 1 - w1 - w2;
    out[y * w + x] = [me[0] * k + n1[0] * w1 + n2[0] * w2, me[1] * k + n1[1] * w1 + n2[1] * w2, me[2] * k + n1[2] * w1 + n2[2] * w2]; } return out; }
export function scene(w: number, h: number, ang: number): RGB[] { const img: RGB[] = new Array(w * h); const cx = w * 0.42, cy = h * 0.55, ca = Math.cos(ang), sa = Math.sin(ang);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const px = x + 0.5, py = y + 0.5; const u = (px - cx) * ca + (py - cy) * sa, v = -(px - cx) * sa + (py - cy) * ca; let c: RGB = [0.86, 0.88, 0.9];
    if (py > h * 0.8 + (px - w / 2) * 0.12) c = [0.55, 0.62, 0.7]; if (Math.abs(u) < h * 0.32 && Math.abs(v) < h * 0.14) c = [0.1, 0.16, 0.32]; const tx = px - w * 0.78, ty = py - h * 0.45; if (ty > -h * 0.3 && Math.abs(tx) < (ty + h * 0.3) * 0.45 && ty < h * 0.22) c = [0.95, 0.58, 0.18]; img[y * w + x] = c; } return img; }
export default (el: HTMLElement, animated: boolean) => {
  const N = 600, RW = 72, RH = 44; let thr = 0.1, split = 0.5, showEdges = false, W = 1;
  const cv = document.createElement("canvas"); cv.width = RW; cv.height = RH; const cx = cv.getContext("2d")!; const im = cx.createImageData(RW, RH);
  const d: Demo = { frames: N, fps: 30, aspect: RH / RW, caption: "A tiny rendered frame, magnified so each pixel shows. A blue bar rotates slowly over a sloped floor and an orange triangle. Left of the line is the raw aliased image; right of it the same frame after a simplified SMAA: edges are found where brightness jumps by at least the threshold (and are at least half as strong as nearby jumps), each edge run is followed to both ends to see which way the staircase turns, the line through the step midpoints decides how much of the neighbour each pixel takes, and each pixel is mixed with one neighbour. Show edges to see pass 1. Drag to move the split.",
    render(ctx, w, h, k) { W = w; const c = C(); const img = scene(RW, RH, (k / N) * Math.PI); const L = new Float32Array(RW * RH); for (let i = 0; i < img.length; i++) L[i] = luma(img[i]); const E = edges(L, RW, RH, thr); const out = blend(img, E, RW, RH); const sx = Math.floor(split * RW);
      for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const p = x < sx ? img[y * RW + x] : out[y * RW + x]; const o = (y * RW + x) * 4; im.data[o] = p[0] * 255; im.data[o + 1] = p[1] * 255; im.data[o + 2] = p[2] * 255; im.data[o + 3] = 255; }
      cx.putImageData(im, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, 0, w, h); const s = w / RW;
      if (showEdges) { ctx.strokeStyle = c.a1; ctx.lineWidth = Math.max(1, s * 0.25); ctx.beginPath(); for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const o = (y * RW + x) * 2; if (E[o]) { ctx.moveTo(x * s, y * s); ctx.lineTo(x * s, (y + 1) * s); } if (E[o + 1]) { ctx.moveTo(x * s, y * s); ctx.lineTo((x + 1) * s, y * s); } } ctx.stroke(); ctx.lineWidth = 1; }
      ctx.strokeStyle = c.a2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx * s, 0); ctx.lineTo(sx * s, h); ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(0, 0, w, 20); text(ctx, "aliased", 6, 14, "#fff", 11); text(ctx, "SMAA-style, threshold " + thr.toFixed(2), w - 6, 14, "#fff", 11, "right"); },
    pointer(x, _y, kind) { if (kind === "up") return false; split = Math.min(1, Math.max(0, x / W)); return true; },
    extra(bar, refresh) { slider(bar, "Threshold", 0.05, 0.3, 0.05, thr, (v) => { thr = v; refresh(); }); const b = btn(bar, "Show edges", () => { showEdges = !showEdges; b.textContent = showEdges ? "Hide edges" : "Show edges"; refresh(); }); } };
  return run(el, d, animated);
};
