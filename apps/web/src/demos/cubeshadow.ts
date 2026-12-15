import { run, C, text, slider, type Demo } from "./kit.ts";
// Point light cube shadows in the way three.js does them (WebGLShadowMap.js and shadowmap_pars_fragment.glsl.js, MIT), cut
// down to a 2D slice: four 90-degree faces (+X, -X, +Z, -Z) around the light. Each face stores, per texel, the depth along
// the face's own axis of the nearest box. A cell is lit if its own axis depth max(|dx|, |dz|) is not beyond the stored
// depth for its direction plus a bias. The light orbits; drag to move it. Face resolution and bias are adjustable.
type Box = [number, number, number, number];
const BOXES: Box[] = [[0.28, 0.3, 0.36, 0.42], [0.6, 0.22, 0.72, 0.28], [0.62, 0.62, 0.7, 0.8], [0.2, 0.7, 0.34, 0.76], [0.45, 0.5, 0.5, 0.55]];
const FACES: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function hit(ox: number, oz: number, dx: number, dz: number) { let best = 1e9; for (const [x0, z0, x1, z1] of BOXES) { let t0 = -1e9, t1 = 1e9; for (const [o, d, a, b] of [[ox, dx, x0, x1], [oz, dz, z0, z1]] as const) { if (Math.abs(d) < 1e-9) { if (o < a || o > b) { t0 = 1e9; break; } } else { let ta = (a - o) / d, tb = (b - o) / d; if (ta > tb) [ta, tb] = [tb, ta]; t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); } } if (t0 <= t1 && t0 > 0) best = Math.min(best, t0); } return best; }
// Render the four faces: direction for texel j is axis + tangent x u with u in (-1, 1), so t is already the axis depth.
export function shadowMap(lx: number, lz: number, res: number) { return FACES.map(([ax, az]) => { const m = new Float32Array(res); for (let j = 0; j < res; j++) { const u = -1 + (2 * j + 1) / res; m[j] = hit(lx, lz, ax + (az ? u : 0), az + (ax ? u : 0)); } return m; }); }
export function lookup(maps: Float32Array[], lx: number, lz: number, px: number, pz: number, bias: number) { const vx = px - lx, vz = pz - lz, z = Math.max(Math.abs(vx), Math.abs(vz)); if (z < 1e-6) return { lit: true, face: 0 };
  const face = Math.abs(vx) >= Math.abs(vz) ? (vx > 0 ? 0 : 1) : vz > 0 ? 2 : 3; const u = face < 2 ? vz / z : vx / z; const res = maps[face].length; const j = Math.min(res - 1, Math.max(0, Math.floor(((u + 1) / 2) * res)));
  return { lit: z <= maps[face][j] + bias, face }; }
export default (el: HTMLElement, animated: boolean) => {
  let res = 32, bias = 0.004, drag: [number, number] | null = null; const N = 360, GW = 120, GH = 80; const cv = document.createElement("canvas"); cv.width = GW; cv.height = GH; const cx = cv.getContext("2d")!; const img = cx.createImageData(GW, GH); let geo = { ox: 0, oy: 0, s: 1, sh: 1 };
  const lightAt = (k: number): [number, number] => drag ?? [0.5 + 0.2 * Math.cos((k / N) * Math.PI * 2), 0.5 + 0.18 * Math.sin((k / N) * Math.PI * 4)];
  const tint = [[90, 170, 255], [90, 170, 255], [170, 130, 255], [170, 130, 255]];
  const d: Demo = { frames: N, fps: 30, aspect: 0.72, caption: "A point light's cube shadow map, shown as a top-down 2D slice with four of the six faces. The light renders the nearest box depth along each face's own axis into that face's texels. Every floor cell then finds its face from the largest axis of the vector from the light, computes its own depth along that axis, and is lit only if it is not further than the stored depth plus a small bias. Blue and purple tints show which face each cell used. Fewer texels per face give blockier shadow edges; too little bias makes boxes shadow their own faces. The light orbits on its own; drag to place it.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const [lx, lz] = lightAt(k); const maps = shadowMap(lx, lz, res);
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const px = (x + 0.5) / GW, pz = (y + 0.5) / GH; const i = (y * GW + x) * 4; const r = lookup(maps, lx, lz, px, pz, bias); const dist = Math.hypot(px - lx, pz - lz); const fall = 1 / (1 + 18 * dist * dist); const tt = tint[r.face];
        const L = r.lit ? fall : 0; img.data[i] = 14 + L * (150 + tt[0] * 0.35); img.data[i + 1] = 18 + L * (140 + tt[1] * 0.25); img.data[i + 2] = 26 + L * (90 + tt[2] * 0.4); img.data[i + 3] = 255; }
      cx.putImageData(img, 0, 0); const top = 20, ah = h - top - 26, s = Math.min(w - 16, ah * (GW / GH)), sh = s * (GH / GW), ox = (w - s) / 2; geo = { ox, oy: top, s, sh }; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, ox, top, s, sh);
      ctx.fillStyle = c.line; for (const [x0, z0, x1, z1] of BOXES) ctx.fillRect(ox + x0 * s, top + z0 * sh, (x1 - x0) * s, (z1 - z0) * sh);
      const X = (v: number) => ox + v * s, Y = (v: number) => top + v * sh; ctx.save(); ctx.beginPath(); ctx.rect(ox, top, s, sh); ctx.clip(); ctx.strokeStyle = c.mut; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(lx - 2), Y(lz - 2)); ctx.lineTo(X(lx + 2), Y(lz + 2)); ctx.moveTo(X(lx - 2), Y(lz + 2)); ctx.lineTo(X(lx + 2), Y(lz - 2)); ctx.stroke(); ctx.restore(); ctx.setLineDash([]);
      ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(ox + lx * s, top + lz * sh, 6, 0, Math.PI * 2); ctx.fill();
      text(ctx, "4 faces x " + res + " texels, bias " + bias.toFixed(3), 8, 14, c.mut, 11); text(ctx, "dashed: face borders (|dx| = |dz|)", 8, h - 8, c.mut, 10); },
    pointer(x, y, kind) { if (kind === "up") return false; const px = (x - geo.ox) / geo.s, pz = (y - geo.oy) / geo.sh; if (px < 0 || pz < 0 || px > 1 || pz > 1) return false; drag = [px, pz]; return true; },
    extra(bar, refresh) { slider(bar, "texels per face", 4, 128, 4, res, (v) => { res = v; refresh(); }); slider(bar, "bias", 0, 0.03, 0.001, bias, (v) => { bias = v; refresh(); }); } };
  return run(el, d, animated);
};
