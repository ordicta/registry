import { run, C, text, slider, type Demo } from "./kit.ts";
// Screen-space subsurface scattering shaped like Godot's subsurface_scattering.glsl (MIT): two 1D passes (horizontal into
// an intermediate image, then vertical), 25 samples at offsets 3 (i/12)^2 on both sides, per-channel weights so red spreads
// furthest, the walk stops at pixels without scattering, and the sum is divided by the weights used. The weights here are
// an illustrative falloff per channel, not Godot's measured table. A lit sphere with a hard cast-shadow edge on a flat
// background (no scattering); the animation reveals the horizontal pass, then the vertical pass, row by row.
const GW = 120, GH = 72;
function scene() { const col = new Float32Array(GW * GH * 3), str = new Float32Array(GW * GH);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x, dx = (x - 60) / 30, dy = (y - 36) / 30, r2 = dx * dx + dy * dy;
    if (r2 < 1) { const nz = Math.sqrt(1 - r2), lam = Math.max(0, -0.55 * dx - 0.45 * dy + 0.7 * nz); const shad = x > 52 + (y - 20) * 0.35 ? 0.08 : 1; const l = lam * shad + 0.04;
      col[i * 3] = 0.95 * l; col[i * 3 + 1] = 0.62 * l; col[i * 3 + 2] = 0.5 * l; str[i] = 1; } else { col[i * 3] = 0.08; col[i * 3 + 1] = 0.1; col[i * 3 + 2] = 0.13; } }
  return { col, str }; }
const RC = [1.0, 0.42, 0.22]; // illustrative falloff (in kernel offset units) for red, green, blue
const KER = Array.from({ length: 13 }, (_, i) => { const o = 3 * (i / 12) ** 2, o2 = 3 * ((i + 0.5) / 12) ** 2, o1 = i ? 3 * ((i - 0.5) / 12) ** 2 : 0; return { o, w: RC.map((r) => Math.exp(-o / r) * (o2 - o1)) }; });
function pass(src: Float32Array, str: Float32Array, step: number, vert: boolean) { const out = src.slice();
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x; if (!str[i]) continue; const acc = [0, 1, 2].map((ch) => src[i * 3 + ch] * KER[0].w[ch]), div = [...KER[0].w];
    for (const sg of [1, -1]) for (let k = 1; k < KER.length; k++) { const off = Math.round(sg * KER[k].o * step), sx = vert ? x : x + off, sy = vert ? y + off : y; if (sx < 0 || sy < 0 || sx >= GW || sy >= GH) break; const j = sy * GW + sx; if (!str[j]) break;
      for (let ch = 0; ch < 3; ch++) { acc[ch] += src[j * 3 + ch] * KER[k].w[ch]; div[ch] += KER[k].w[ch]; } }
    for (let ch = 0; ch < 3; ch++) out[i * 3 + ch] = acc[ch] / div[ch]; }
  return out; }
export default (el: HTMLElement, animated: boolean) => {
  const S = scene(); let width = 4; let H1 = S.col, H2 = S.col; const build = () => { H1 = pass(S.col, S.str, width, false); H2 = pass(H1, S.str, width, true); }; build();
  const N = 2 * GH + 40; const cv = document.createElement("canvas"); cv.width = GW; cv.height = GH; const cx = cv.getContext("2d")!; const img = cx.createImageData(GW, GH);
  const g = (v: number) => Math.round(255 * Math.pow(Math.min(1, v), 1 / 2.2));
  const d: Demo = { frames: N, fps: 30, aspect: 0.72, caption: "Screen-space subsurface scattering on a lit sphere with a hard shadow edge. The blur runs only on pixels marked as scattering (the sphere), never pulls in the background, and uses wider weights for red than for green and blue, so the shadow edge turns soft and reddish. The animation applies the horizontal pass row by row, then the vertical pass. Left half of the image: before; right half: after. The slider sets the blur width in pixels per kernel unit.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const r1 = Math.min(GH, k), r2 = Math.max(0, Math.min(GH, k - GH));
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x; const src = x < GW / 2 ? S.col : y < r2 ? H2 : y < r1 ? H1 : S.col; img.data[i * 4] = g(src[i * 3]); img.data[i * 4 + 1] = g(src[i * 3 + 1]); img.data[i * 4 + 2] = g(src[i * 3 + 2]); img.data[i * 4 + 3] = 255; }
      cx.putImageData(img, 0, 0); const iw = Math.min(w - 16, (h - 36) * (GW / GH)), ih = iw * (GH / GW), ox = (w - iw) / 2; ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, ox, 22, iw, ih);
      ctx.strokeStyle = c.ink; ctx.beginPath(); ctx.moveTo(ox + iw / 2, 22); ctx.lineTo(ox + iw / 2, 22 + ih); ctx.stroke();
      text(ctx, "before", ox + 4, 16, c.mut, 11); text(ctx, k < GH ? "horizontal pass" : k < 2 * GH ? "vertical pass" : "both passes", ox + iw - 4, 16, c.ink, 11, "right"); },
    extra(bar, refresh) { slider(bar, "blur width", 1, 8, 0.5, width, (v) => { width = v; build(); refresh(); }); } };
  return run(el, d, animated);
};
