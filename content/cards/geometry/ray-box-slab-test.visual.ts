import { define, backdrop, tag, vignette, pal, camera, project, boxTris, drawTris, hex, type V3 } from "../../../packages/visuals/src/kit.ts";
// Slab test following three.js Ray.intersectBox (MIT), ported: 14 axis-aligned boxes of random size float in a room; a
// fan of 40 rays leaves a point on the left. Each ray is tested against every box with the slab test (1 / direction per
// axis, near and far plane by its sign, latest entry and earliest exit, NaN ignored, tmax < 0 rejected). The part of each
// ray inside a box (entry to exit) is drawn bright, the first entry point as a dot; misses stay faint.
type Box = { mn: V3; mx: V3 };
export function slab(o: V3, d: V3, mn: V3, mx: V3) { let tmin = -Infinity, tmax = Infinity; for (let a = 0; a < 3; a++) { const inv = 1 / d[a]; let t0: number, t1: number; if (inv >= 0) { t0 = (mn[a] - o[a]) * inv; t1 = (mx[a] - o[a]) * inv; } else { t0 = (mx[a] - o[a]) * inv; t1 = (mn[a] - o[a]) * inv; }
    if (a > 0 && (tmin > t1 || t0 > tmax)) return null; if (a === 0 || t0 > tmin || isNaN(tmin)) tmin = t0; if (a === 0 || t1 < tmax || isNaN(tmax)) tmax = t1; } if (tmax < 0) return null; return [tmin, tmax] as [number, number]; }
type S = { boxes: Box[]; rays: { d: V3; hits: [number, number, number][] }[]; tests: number; hitsN: number };
const O: V3 = [-5.5, 1.2, 0.2];
export default define<S>({ domain: "geometry", seed: 9, params: { boxes: 14, rays: 40 }, illustrative: false, animated: false,
  alt: "A perspective view into a dark space holding fourteen translucent boxes of different sizes. A fan of forty thin rays leaves a bright point on the left and spreads to the right. Where a ray passes through a box, that stretch from entry to exit is drawn thick and orange with a dot at the entry; rays that miss every box stay faint. A label gives how many ray-box tests were run and how many hit.",
  setup: (rand) => { const boxes: Box[] = []; for (let i = 0; i < 14; i++) { const c: V3 = [-1.5 + rand() * 7, 0.2 + rand() * 2.6, -2.5 + rand() * 5]; const h: V3 = [0.25 + rand() * 0.6, 0.2 + rand() * 0.5, 0.25 + rand() * 0.6]; boxes.push({ mn: [c[0] - h[0], c[1] - h[1], c[2] - h[2]], mx: [c[0] + h[0], c[1] + h[1], c[2] + h[2]] }); }
    const rays: S["rays"] = []; let tests = 0, hitsN = 0; for (let i = 0; i < 40; i++) { const a = -0.55 + (i / 39) * 1.1, e = Math.sin(i * 2.399) * 0.18; const d: V3 = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)]; const hits: [number, number, number][] = [];
      boxes.forEach((b, k) => { tests++; const r = slab(O, d, b.mn, b.mx); if (r) { hitsN++; hits.push([Math.max(0, r[0]), r[1], k]); } }); rays.push({ d, hits }); }
    return { boxes, rays, tests, hitsN }; },
  draw(g, s) { backdrop(g, "geometry", true); const p = pal("geometry"); const { ctx } = g; const cam = camera([-2, 6.5, -9.5], [1.2, 0.9, 0], 52);
    const tris = s.boxes.flatMap((b) => boxTris(b.mn, b.mx, hex(p.a), "rgba(180,220,255,0.35)", 0.18)); drawTris(g, cam, tris, { ambient: 0.45 });
    const P = (v: V3) => project(cam, v); const o = P(O);
    for (const r of s.rays) { const end = P([O[0] + r.d[0] * 13, O[1] + r.d[1] * 13, O[2] + r.d[2] * 13]); ctx.strokeStyle = r.hits.length ? "rgba(234,241,248,0.45)" : "rgba(234,241,248,0.16)"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(end[0], end[1]); ctx.stroke();
      for (const [t0, t1] of r.hits) { const a = P([O[0] + r.d[0] * t0, O[1] + r.d[1] * t0, O[2] + r.d[2] * t0]), b = P([O[0] + r.d[0] * t1, O[1] + r.d[1] * t1, O[2] + r.d[2] * t1]); ctx.strokeStyle = "#ffb454"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.fillStyle = "#ffe0b0"; ctx.beginPath(); ctx.arc(a[0], a[1], 2.2, 0, 7); ctx.fill(); } }
    ctx.fillStyle = "#ffffff"; ctx.shadowColor = p.glow; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(o[0], o[1], 5, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    tag(g, s.tests + " ray-box slab tests, " + s.hitsN + " hits; orange = inside the box, from entry (dot) to exit", 320, 344, { align: "center", size: 10, maxW: 600 });
    vignette(g, 0.18); tag(g, "Slab test: latest entry vs earliest exit across the x, y and z slabs", 16, 16, { maxW: 600, color: p.glow }); } });
