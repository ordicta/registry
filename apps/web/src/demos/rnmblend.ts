import { run, C, text, btn, slider, type Demo } from "./kit.ts";
// Reoriented normal mapping after Unity's BlendNormalRNM (CommonMaterial.hlsl) and Barré-Brisebois and Hill, Blending in Detail:
// t = base + (0,0,1), u = detail * (-1,-1,1), r = t * dot(t,u) / t.z - u. The left half blends by normalised average, the right half by RNM.
// Base: broad ridges; detail: fine bumps. A light circles overhead; the split line can be dragged.
type V = [number, number, number];
const nrm = (v: V): V => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
export function rnm(b: V, d: V): V { const t: V = [b[0], b[1], b[2] + 1]; const u: V = [-d[0], -d[1], d[2]]; const k = (t[0] * u[0] + t[1] * u[1] + t[2] * u[2]) / t[2]; return [t[0] * k - u[0], t[1] * k - u[1], t[2] * k - u[2]]; }
export default (el: HTMLElement, animated: boolean) => {
  const N = 300, RW = 160, RH = 96; let split = 0.5, strength = 1, mode = 0; let W = 1;
  const cv = document.createElement("canvas"); cv.width = RW; cv.height = RH; const cx = cv.getContext("2d")!; const img = cx.createImageData(RW, RH);
  const hB = (x: number, y: number) => 0.9 * Math.sin(x * 0.07 + Math.sin(y * 0.05) * 1.5) + 0.4 * Math.cos(y * 0.06);
  const hD = (x: number, y: number) => 0.18 * (Math.sin(x * 0.9) * Math.sin(y * 0.9) + 0.5 * Math.sin((x + y) * 1.7));
  const nFrom = (f: (x: number, y: number) => number, x: number, y: number, s: number): V => nrm([-(f(x + 0.5, y) - f(x - 0.5, y)) * s, -(f(x, y + 0.5) - f(x, y - 0.5)) * s, 1]);
  const B: V[] = [], Dn: V[] = []; for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { B.push(nFrom(hB, x, y, 1.6)); Dn.push(nFrom(hD, x, y, 1)); }
  const d: Demo = { frames: N, fps: 30, aspect: RH / RW, caption: "One surface lit by a light circling overhead. Left of the line the base normal (broad ridges) and the detail normal (fine bumps) are combined by normalising their average; right of the line by reoriented normal mapping, which rotates the detail onto the base. On the slopes of the ridges the averaged side loses detail and flattens the ridges, while the reoriented side keeps both. Drag to move the line; the slider scales the detail strength.",
    render(ctx, w, h, k) { W = w; const c = C(); const a = (k / N) * Math.PI * 2; const L = nrm([Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0.6]); const sx = Math.floor(split * RW);
      for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const i = y * RW + x; const b = B[i]; let dd = Dn[i]; if (strength !== 1) dd = nrm([dd[0] * strength, dd[1] * strength, dd[2]]);
        const n = mode === 1 ? b : mode === 2 ? dd : x < sx ? nrm([b[0] + dd[0], b[1] + dd[1], b[2] + dd[2]]) : rnm(b, dd);
        const diff = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]); const hv = nrm([L[0], L[1], L[2] + 1]); const sp = Math.pow(Math.max(0, n[0] * hv[0] + n[1] * hv[1] + n[2] * hv[2]), 40) * 0.5;
        const v = 0.08 + diff * 0.85; img.data[i * 4] = Math.min(255, (v * 0.85 + sp) * 255); img.data[i * 4 + 1] = Math.min(255, (v * 0.78 + sp) * 255); img.data[i * 4 + 2] = Math.min(255, (v * 0.68 + sp) * 255); img.data[i * 4 + 3] = 255; }
      cx.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, 0, 0, w, h);
      if (mode === 0) { const lx = split * w; ctx.strokeStyle = c.a2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, h); ctx.stroke(); ctx.lineWidth = 1;
        ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(4, 4, 92, 18); ctx.fillRect(w - 112, 4, 108, 18); text(ctx, "average", 10, 17, "#fff", 11); text(ctx, "reoriented (RNM)", w - 106, 17, "#fff", 11); }
      else { ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(4, 4, 110, 18); text(ctx, mode === 1 ? "base normal only" : "detail normal only", 10, 17, "#fff", 11); } },
    pointer(x, _y, kind) { if (kind === "up") return false; split = Math.max(0.05, Math.min(0.95, x / W)); return true; },
    extra(bar, refresh) { slider(bar, "Detail", 0, 2, 0.1, strength, (q) => { strength = q; refresh(); }); const labels = ["Show: compare", "Show: base", "Show: detail"]; const b = btn(bar, labels[0], () => { mode = (mode + 1) % 3; b.textContent = labels[mode]; refresh(); }); } };
  return run(el, d, animated);
};
