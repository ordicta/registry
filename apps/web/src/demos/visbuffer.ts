import { run, C, text, btn, type Demo } from "./kit.ts";
// Visibility buffer, rasterised in software at low resolution so the pixels are visible. Pass 1 (left to right sweep): every triangle of a spinning low-poly shape is rasterised with a depth test, and each pixel keeps only a packed id, (object << 7) | triangle. Pass 2 (second sweep): each pixel unpacks its id, loads that triangle's three corners, computes barycentric weights for the pixel centre, interpolates the corner normals and shades. A probe pixel shows its id and weights. The counter compares 4 bytes per pixel with a 24-byte g-buffer.
type V3 = [number, number, number];
export default (el: HTMLElement, animated: boolean) => {
  let showIds = false; const GW = 72, GH = 46;
  const t0 = (1 + Math.sqrt(5)) / 2; const base: V3[] = [[-1, t0, 0], [1, t0, 0], [-1, -t0, 0], [1, -t0, 0], [0, -1, t0], [0, 1, t0], [0, -1, -t0], [0, 1, -t0], [t0, 0, -1], [t0, 0, 1], [-t0, 0, -1], [-t0, 0, 1]].map((p) => { const m = Math.hypot(p[0], p[1], p[2]); return [p[0] / m, p[1] / m, p[2] / m] as V3; });
  const faces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const objs = [{ c: [-0.55, 0.05, 0] as V3, r: 0.62, sp: 1 }, { c: [0.55, -0.02, 0.35] as V3, r: 0.5, sp: -1.4 }];
  const ids = new Int32Array(GW * GH), depth = new Float32Array(GW * GH); const sx: number[][] = [];
  const d: Demo = { frames: 480, fps: 30, aspect: 0.82, caption: "Pass 1 writes only a triangle id per pixel with a depth test; pass 2 looks each triangle up, computes barycentric weights and shades the pixel", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const ph = k / 480, ang = ph * Math.PI * 2;
    const verts: { s: [number, number, number]; n: V3 }[][] = []; sx.length = 0;
    objs.forEach((o, oi) => { const a = ang * o.sp, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(0.5), sb = Math.sin(0.5); verts[oi] = base.map((p) => { let x = p[0] * ca + p[2] * sa, z = -p[0] * sa + p[2] * ca, y = p[1]; const y2 = y * cb - z * sb; z = y * sb + z * cb; y = y2; const P: V3 = [o.c[0] + x * o.r, o.c[1] + y * o.r, o.c[2] + z * o.r]; const persp = 2.6 / (2.6 + P[2]); return { s: [GW / 2 + P[0] * persp * 30, GH / 2 - P[1] * persp * 30, P[2]], n: [x, y, z] }; }); });
    ids.fill(-1); depth.fill(1e9);
    objs.forEach((_, oi) => faces.forEach((f, ti) => { const [a, b, cc] = f.map((i) => verts[oi][i].s); const area = (b[0] - a[0]) * (cc[1] - a[1]) - (b[1] - a[1]) * (cc[0] - a[0]); if (Math.abs(area) < 1e-9) return;
      const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], cc[0]))), x1 = Math.min(GW - 1, Math.ceil(Math.max(a[0], b[0], cc[0]))), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], cc[1]))), y1 = Math.min(GH - 1, Math.ceil(Math.max(a[1], b[1], cc[1])));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5; const w0 = ((b[0] - px) * (cc[1] - py) - (b[1] - py) * (cc[0] - px)) / area, w1 = ((cc[0] - px) * (a[1] - py) - (cc[1] - py) * (a[0] - px)) / area, w2 = 1 - w0 - w1; if (w0 < 0 || w1 < 0 || w2 < 0) continue; const z = w0 * a[2] + w1 * b[2] + w2 * cc[2]; const q = y * GW + x; if (z < depth[q]) { depth[q] = z; ids[q] = (oi << 7) | ti; } } }));
    const sweep1 = Math.min(1, ph / 0.4), sweep2 = Math.max(0, Math.min(1, (ph - 0.45) / 0.4)); const reduced = !animated || matchMedia("(prefers-reduced-motion: reduce)").matches; const s1 = reduced ? 1 : sweep1, s2 = reduced ? 1 : sweep2;
    const cell = Math.min(w / GW, (h - 64) / GH), ox = (w - cell * GW) / 2, oy = 24; const L: V3 = [-0.4, 0.6, -0.7];
    const pal = [c.a1, c.a3, c.a2]; const probe = { x: Math.floor(GW * 0.3), y: Math.floor(GH * 0.45) }; let probeInfo = "";
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const q = y * GW + x, id = ids[q]; if (x / GW > s1) continue; const X = ox + x * cell, Y = oy + y * cell;
      if (id < 0) { ctx.fillStyle = c.line; ctx.globalAlpha = 0.25; ctx.fillRect(X, Y, cell - 0.4, cell - 0.4); ctx.globalAlpha = 1; continue; }
      const oi = id >> 7, ti = id & 127; const shade = !showIds && x / GW <= s2;
      if (shade || (x === probe.x && y === probe.y)) { const f = faces[ti]; const [a, b, cc] = f.map((i) => verts[oi][i].s); const area = (b[0] - a[0]) * (cc[1] - a[1]) - (b[1] - a[1]) * (cc[0] - a[0]); const px = x + 0.5, py = y + 0.5; const w0 = ((b[0] - px) * (cc[1] - py) - (b[1] - py) * (cc[0] - px)) / area, w1 = ((cc[0] - px) * (a[1] - py) - (cc[1] - py) * (a[0] - px)) / area, w2 = 1 - w0 - w1;
        const n = [0, 1, 2].map((j) => w0 * verts[oi][f[0]].n[j] + w1 * verts[oi][f[1]].n[j] + w2 * verts[oi][f[2]].n[j]); const m = Math.hypot(n[0], n[1], n[2]) || 1; const lam = Math.max(0, (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / m);
        if (x === probe.x && y === probe.y) probeInfo = "id " + id + " = obj " + oi + ", tri " + ti + "; weights " + w0.toFixed(2) + " / " + w1.toFixed(2) + " / " + w2.toFixed(2);
        if (shade) { const v = Math.round(40 + 190 * lam); ctx.fillStyle = oi ? "rgb(" + v + "," + Math.round(v * 0.75) + "," + Math.round(v * 0.45) + ")" : "rgb(" + Math.round(v * 0.45) + "," + Math.round(v * 0.8) + "," + v + ")"; ctx.fillRect(X, Y, cell - 0.4, cell - 0.4); continue; } }
      ctx.fillStyle = pal[(ti * 7 + oi) % 3]; ctx.globalAlpha = 0.35 + ((ti * 37 + oi * 11) % 10) / 16; ctx.fillRect(X, Y, cell - 0.4, cell - 0.4); ctx.globalAlpha = 1; }
    ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.strokeRect(ox + probe.x * cell - 1, oy + probe.y * cell - 1, cell + 2, cell + 2);
    const stage = showIds ? "showing ids only" : s1 < 1 ? "pass 1: write ids with depth test" : s2 < 1 ? "pass 2: look up triangle, shade" : "done";
    text(ctx, stage, 8, 16, c.ink, 12); text(ctx, probeInfo ? "probe: " + probeInfo : "probe: background", 8, h - 26, c.mut, 11);
    text(ctx, "1080p: 4 B/px = 8.3 MB vs 24 B/px g-buffer = 49.8 MB", 8, h - 9, c.mut, 11); },
    extra(bar, refresh) { const b = btn(bar, "Show ids", () => { showIds = !showIds; b.textContent = showIds ? "Show shaded" : "Show ids"; refresh(); }); } };
  return run(el, d, animated);
};
