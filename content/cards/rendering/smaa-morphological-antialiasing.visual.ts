import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// SMAA-style anti-aliasing (iryoku/smaa, SMAA.hlsl, MIT), the same simplified CPU version as the card's demo: luma edges with local contrast
// adaptation, edge runs followed to both ends, coverage from the line through the step midpoints, and a one-neighbour blend. Left: the raw
// aliased frame, magnified. Right: the result.
type RGB = [number, number, number];
const luma = (c: RGB) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
function edges(L: Float32Array, w: number, h: number, thr: number) { const E = new Uint8Array(w * h * 2); const at = (x: number, y: number) => L[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const l = at(x, y), dl = Math.abs(l - at(x - 1, y)), dt = Math.abs(l - at(x, y - 1)); let el = dl >= thr ? 1 : 0, et = dt >= thr ? 1 : 0; if (!el && !et) continue;
    const dr = Math.abs(l - at(x + 1, y)), db = Math.abs(l - at(x, y + 1)), dll = Math.abs(at(x - 1, y) - at(x - 2, y)), dtt = Math.abs(at(x, y - 1) - at(x, y - 2)); const fin = Math.max(dl, dt, dr, db, dll, dtt);
    if (fin > 2 * dl) el = 0; if (fin > 2 * dt) et = 0; E[(y * w + x) * 2] = el; E[(y * w + x) * 2 + 1] = et; } return E; }
function lineAt(t: number, len: number, a: number, b: number) { if (a !== 0 && b !== 0 && Math.sign(a) !== Math.sign(b)) return a + (b - a) * (t / len); const m = len / 2; if (t < m) return a * (1 - t / m); return b * ((t - m) / m); }
function blend(img: RGB[], E: Uint8Array, w: number, h: number): RGB[] { const Wt = new Float32Array(w * h * 4); // up, down, left, right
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
function scene(w: number, h: number, ang: number): RGB[] { const img: RGB[] = new Array(w * h); const cx = w * 0.42, cy = h * 0.55, ca = Math.cos(ang), sa = Math.sin(ang);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const px = x + 0.5, py = y + 0.5; const u = (px - cx) * ca + (py - cy) * sa, v = -(px - cx) * sa + (py - cy) * ca; let c: RGB = [0.86, 0.88, 0.9];
    if (py > h * 0.8 + (px - w / 2) * 0.12) c = [0.55, 0.62, 0.7]; if (Math.abs(u) < h * 0.32 && Math.abs(v) < h * 0.14) c = [0.1, 0.16, 0.32]; const tx = px - w * 0.78, ty = py - h * 0.45; if (ty > -h * 0.3 && Math.abs(tx) < (ty + h * 0.3) * 0.45 && ty < h * 0.22) c = [0.95, 0.58, 0.18]; img[y * w + x] = c; } return img; }
type S = { a: ImageData; b: ImageData };
export default define<S>({ domain: "rendering", seed: 3, params: { size: "72 x 44 pixels", threshold: 0.1, angle: 0.55 }, illustrative: true, animated: false,
  alt: "Two magnified copies of the same tiny frame: a dark blue bar tilted at an angle over a pale background with a grey sloped floor and an orange triangle. Left, labelled aliased: every edge is a hard staircase of square pixels. Right, labelled after SMAA-style blending: the same staircases with in-between shades along each step, so the bar's long edges, the floor line and the triangle's sides read as smooth lines.",
  setup: () => { const RW = 72, RH = 44; const img = scene(RW, RH, 0.55); const L = new Float32Array(RW * RH); for (let i = 0; i < img.length; i++) L[i] = luma(img[i]); const out = blend(img, edges(L, RW, RH, 0.1), RW, RH);
    const toID = (p: RGB[]) => { const d = new ImageData(RW, RH); p.forEach((c, i) => { d.data[i * 4] = c[0] * 255; d.data[i * 4 + 1] = c[1] * 255; d.data[i * 4 + 2] = c[2] * 255; d.data[i * 4 + 3] = 255; }); return d; }; return { a: toID(img), b: toID(out) }; },
  draw(g, s) { backdrop(g, "rendering", false); const p = pal("rendering"); const { ctx } = g; const pw = 296, ph = Math.round(296 * 44 / 72);
    [s.a, s.b].forEach((im, i) => { const cv = new OffscreenCanvas(72, 44); cv.getContext("2d")!.putImageData(im, 0, 0); const x = 16 + i * (pw + 16), y = 64; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, x, y, pw, ph); ctx.strokeStyle = i ? p.glow : "rgba(255,255,255,0.18)"; ctx.strokeRect(x, y, pw, ph); tag(g, i ? "after SMAA-style blending" : "aliased", x + pw / 2, y + ph + 18, { size: 11, align: "center", color: i ? p.glow : undefined }); });
    vignette(g, 0.1); tag(g, "Morphological anti-aliasing: find edges, follow each run, blend with one neighbour", 16, 30, { maxW: 610, color: p.glow }); } });
