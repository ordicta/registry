import { run, C, text, btn, slider, type Demo } from "./kit.ts";
// Generalised winding numbers after libigl (include/igl/winding_number.cpp and signed_angle.cpp, MPL-2.0): for each query point, sum over the
// edges -atan2(cross, dot) / 2pi of the unit vectors from both edge ends to the point. A closed anticlockwise outline gives 1 inside and 0
// outside; here edges drop out over time to open gaps, and the field stays smooth. The ray-crossing parity test is shown for comparison.
type P = [number, number];
export function windingAt(V: P[], E: [number, number][], p: P): number { let w = 0; for (const [i, j] of E) { let ax = p[0] - V[i][0], ay = p[1] - V[i][1], bx = p[0] - V[j][0], by = p[1] - V[j][1]; const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by); if (la) { ax /= la; ay /= la; } if (lb) { bx /= lb; by /= lb; } w -= Math.atan2(bx * ay - by * ax, bx * ax + by * ay); } return w / (2 * Math.PI); }
function parityAt(V: P[], E: [number, number][], p: P): number { let c = 0; for (const [i, j] of E) { const a = V[i], b = V[j]; if ((a[1] > p[1]) !== (b[1] > p[1])) { const x = a[0] + ((p[1] - a[1]) / (b[1] - a[1])) * (b[0] - a[0]); if (x > p[0]) c++; } } return c & 1; }
export default (el: HTMLElement, animated: boolean) => {
  const N = 480, NV = 28, GW = 96, GH = 60; let mode = 0, thr = 0.5, q: P | null = null, W = 1, H = 1;
  const V: P[] = []; for (let i = 0; i < NV; i++) { const a = (i / NV) * Math.PI * 2; const r = 0.34 + 0.07 * Math.sin(3 * a) + 0.04 * Math.cos(5 * a + 1); V.push([0.5 + r * Math.cos(a), 0.5 + r * Math.sin(a)]); }
  const order = [3, 17, 10, 24, 6, 20, 13, 0]; // edges removed one after another
  const cv = document.createElement("canvas"); cv.width = GW; cv.height = GH; const cx = cv.getContext("2d")!; const img = cx.createImageData(GW, GH);
  const edgesAt = (k: number) => { const gone = Math.min(order.length, Math.floor((k / N) * (order.length + 2))); const off = new Set(order.slice(0, gone)); const E: [number, number][] = []; for (let i = 0; i < NV; i++) if (!off.has(i)) E.push([i, (i + 1) % NV]); return { E, gone }; };
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "A closed outline, drawn anticlockwise, loses one edge after another. Each pixel shows its generalised winding number: the signed angles of all remaining edges seen from that pixel, added up and divided by a full turn. The white contour is the 0.5 threshold. With the outline closed the value is 1 inside and 0 outside; as gaps open it falls smoothly near them, and the threshold still recovers a sensible shape. Switch to ray parity to see the classic crossing test break as soon as one edge is missing. Drag to probe a point.",
    render(ctx, w, h, k) { W = w; H = h; const c = C(); const { E, gone } = edgesAt(k); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const p: P = [(x + 0.5) / GW, 1 - (y + 0.5) / GH]; const v = mode === 0 ? windingAt(V, E, p) : parityAt(V, E, p); const t = Math.max(0, Math.min(1, v)); const inside = v > thr; const o = (y * GW + x) * 4;
        img.data[o] = 18 + t * 40 + (inside ? 30 : 0); img.data[o + 1] = 30 + t * 120 + (inside ? 30 : 0); img.data[o + 2] = 48 + t * 180; img.data[o + 3] = 255; }
      cx.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, 0, 0, w, h);
      // threshold contour by marching the coarse grid
      ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 1.4; ctx.beginPath(); const val = (x: number, y: number) => { const p: P = [(x + 0.5) / GW, 1 - (y + 0.5) / GH]; return (mode === 0 ? windingAt(V, E, p) : parityAt(V, E, p)) - thr; };
      const S = 4; for (let y = 0; y < GH - S; y += S) for (let x = 0; x < GW - S; x += S) { const a = val(x, y), b = val(x + S, y); const dd = val(x, y + S); const px = (xx: number) => ((xx + 0.5) / GW) * w, py = (yy: number) => ((yy + 0.5) / GH) * h;
        if ((a > 0) !== (b > 0)) { const t = a / (a - b); const X = px(x + t * S); ctx.moveTo(X, py(y) - 1.5); ctx.lineTo(X, py(y) + 1.5); } if ((a > 0) !== (dd > 0)) { const t = a / (a - dd); const Y = py(y + t * S); ctx.moveTo(px(x) - 1.5, Y); ctx.lineTo(px(x) + 1.5, Y); } }
      ctx.stroke(); ctx.lineWidth = 1;
      const toPx = (p: P): P => [p[0] * w, (1 - p[1]) * h];
      ctx.strokeStyle = c.a2; ctx.lineWidth = 2.2; for (const [i, j] of E) { const a = toPx(V[i]), b = toPx(V[j]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ang = Math.atan2(b[1] - a[1], b[0] - a[0]); ctx.beginPath(); ctx.moveTo(mx + Math.cos(ang) * 4, my + Math.sin(ang) * 4); ctx.lineTo(mx + Math.cos(ang + 2.5) * 4, my + Math.sin(ang + 2.5) * 4); ctx.lineTo(mx + Math.cos(ang - 2.5) * 4, my + Math.sin(ang - 2.5) * 4); ctx.closePath(); ctx.fillStyle = c.a2; ctx.fill(); }
      ctx.lineWidth = 1;
      const probe: P = q ?? [0.5 + 0.38 * Math.cos((k / N) * Math.PI * 4), 0.5 + 0.2 * Math.sin((k / N) * Math.PI * 6)]; const pp = toPx(probe); const wv = windingAt(V, E, probe);
      ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(pp[0], pp[1], 4, 0, Math.PI * 2); ctx.fill();
      text(ctx, (mode === 0 ? "winding number" : "ray parity") + ", edges missing: " + gone, 8, 16, c.ink, 11); text(ctx, "probe: w = " + wv.toFixed(3) + (wv > thr ? " (inside)" : " (outside)") + ", parity " + parityAt(V, E, probe), 8, 31, c.mut, 11); },
    pointer(x, y, kind) { if (kind === "up") return false; q = [x / W, 1 - y / H]; return true; },
    extra(bar, refresh) { const b = btn(bar, "Show: winding", () => { mode = 1 - mode; b.textContent = "Show: " + (mode === 0 ? "winding" : "ray parity"); refresh(); }); slider(bar, "Threshold", 0.2, 0.8, 0.05, thr, (v) => { thr = v; refresh(); }); btn(bar, "Moving probe", () => { q = null; refresh(); }); } };
  return run(el, d, animated);
};
