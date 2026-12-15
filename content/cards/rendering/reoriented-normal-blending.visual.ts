import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Reoriented normal mapping (Unity CommonMaterial.hlsl BlendNormalRNM; Barré-Brisebois and Hill, Blending in Detail). A stone-like base normal
// (large rounded tiles) and a fine grain detail normal are combined three ways and lit by the same low light: normalised average (left),
// Unity's cheaper slope blend (middle) and RNM (right). Each panel is shaded per pixel with Lambert plus a small Blinn-Phong highlight.
type S = { imgs: ImageData[] };
type V = [number, number, number];
const PW = 196, PH = 250;
const nrm = (v: V): V => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const rnm = (b: V, d: V): V => { const t: V = [b[0], b[1], b[2] + 1]; const u: V = [-d[0], -d[1], d[2]]; const k = (t[0] * u[0] + t[1] * u[1] + t[2] * u[2]) / t[2]; return [t[0] * k - u[0], t[1] * k - u[1], t[2] * k - u[2]]; };
const slope = (b: V, d: V): V => nrm([b[0] * d[2] + d[0] * b[2], b[1] * d[2] + d[1] * b[2], b[2] * d[2]]);
const avg = (b: V, d: V): V => nrm([b[0] + d[0], b[1] + d[1], b[2] + d[2]]);
export default define<S>({ domain: "rendering", seed: 6, params: { panels: "average, slope blend, RNM", light: "low, from the upper left" }, illustrative: true, animated: false,
  alt: "Three square-ish panels of the same stone surface made of large rounded tiles with a fine grainy texture, lit from the upper left by a low light. Left, labelled average: the tiles look softer and the grain is faint on their sloped edges. Middle, labelled slope blend: close to the right panel but slightly flatter on steep edges. Right, labelled reoriented: the tiles keep their full rounded shape and the grain stays crisp all the way over the edges.",
  setup: () => { const hB = (x: number, y: number) => { const cx = ((x % 64) + 64) % 64 - 32, cy = ((y % 64) + 64) % 64 - 32; const r = Math.max(Math.abs(cx), Math.abs(cy)) / 32; return Math.cos(Math.min(1, r) * Math.PI * 0.5) * 6; };
    const hD = (x: number, y: number) => 0.55 * (Math.sin(x * 1.3 + Math.sin(y * 0.7) * 2) * Math.sin(y * 1.1 + Math.cos(x * 0.5)) + 0.6 * Math.sin((x - y) * 2.1));
    const nB = (x: number, y: number): V => nrm([-(hB(x + 1, y) - hB(x - 1, y)) * 0.9, -(hB(x, y + 1) - hB(x, y - 1)) * 0.9, 1]); const nD = (x: number, y: number): V => nrm([-(hD(x + 0.5, y) - hD(x - 0.5, y)) * 0.8, -(hD(x, y + 0.5) - hD(x, y - 0.5)) * 0.8, 1]);
    const L = nrm([-0.75, -0.5, 0.45]); const Hh = nrm([L[0], L[1], L[2] + 1]);
    const imgs = [avg, slope, rnm].map((f) => { const im = new ImageData(PW, PH); for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const n = f(nB(x, y), nD(x, y)); const df = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]); const sp = Math.pow(Math.max(0, n[0] * Hh[0] + n[1] * Hh[1] + n[2] * Hh[2]), 30) * 0.35; const v = 0.06 + df * 0.9; const i = (y * PW + x) * 4; im.data[i] = Math.min(255, (v * 0.86 + sp) * 255); im.data[i + 1] = Math.min(255, (v * 0.8 + sp) * 255); im.data[i + 2] = Math.min(255, (v * 0.72 + sp) * 255); im.data[i + 3] = 255; } return im; });
    return { imgs }; },
  draw(g, s) { backdrop(g, "rendering", false); const p = pal("rendering"); const { ctx } = g; const labels = ["average", "slope blend", "reoriented (RNM)"];
    s.imgs.forEach((im, i) => { const x = 18 + i * (PW + 14), y = 40; const cv = new OffscreenCanvas(PW, PH); cv.getContext("2d")!.putImageData(im, 0, 0); ctx.drawImage(cv, x, y); ctx.strokeStyle = i === 2 ? p.glow : "rgba(255,255,255,0.15)"; ctx.strokeRect(x, y, PW, PH); tag(g, labels[i], x + PW / 2, y + PH + 16, { size: 10, align: "center", color: i === 2 ? p.glow : undefined }); });
    vignette(g, 0.1); tag(g, "Layering a detail normal map on a base normal map, three ways", 16, 18, { maxW: 610, color: p.glow }); } });
