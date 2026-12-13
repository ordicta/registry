// Technique visuals: shared kit. Every card has content/cards/<domain>/<slug>.visual.ts that runs the card's
// technique (or an honest, labelled simplification of it) and draws the result. The same module renders the
// committed stills (scripts/visuals.ts, headless Chrome) and the live looping previews in the web app.
// Drawing happens in a fixed 640x360 logical space; pixel renderers get the real pixel size (pw x ph).
export { DOMAIN_COLORS } from "../../diagrams/src/palette.ts";
import { DOMAIN_COLORS } from "../../diagrams/src/palette.ts";

export const W = 640, H = 360;
export type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export interface G { ctx: Ctx; pw: number; ph: number; t: number; still: boolean; }
export interface Visual<S = any> {
  domain: string;
  seed: number;
  params: Record<string, number | string | boolean>;
  /** true when the generator is a simplified, illustrative implementation rather than production-grade */
  illustrative: boolean;
  animated: boolean;
  /** loop length in seconds for animated visuals */
  seconds?: number;
  /** loop phase (0..1) used for the stills */
  stillAt?: number;
  /** what the image actually shows */
  alt: string;
  setup(rand: () => number): S;
  draw(g: G, s: S): void;
}
export const define = <S>(v: Visual<S>) => v;

// ---------- random and noise ----------
export function rng(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function noise2(seed = 1) {
  const R = rng(seed); const p = new Uint8Array(512); const b = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } for (let i = 0; i < 512; i++) p[i] = b[i & 255];
  const gx = [1, -1, 1, -1, 1, -1, 0, 0], gy = [1, 1, -1, -1, 0, 0, 1, -1]; const F = 0.5 * (Math.sqrt(3) - 1), Gk = (3 - Math.sqrt(3)) / 6;
  // 2D simplex noise, range about [-1, 1]
  return (x: number, y: number) => {
    const s = (x + y) * F, i = Math.floor(x + s), j = Math.floor(y + s), t = (i + j) * Gk, x0 = x - i + t, y0 = y - j + t;
    const i1 = x0 > y0 ? 1 : 0, j1 = 1 - i1, x1 = x0 - i1 + Gk, y1 = y0 - j1 + Gk, x2 = x0 - 1 + 2 * Gk, y2 = y0 - 1 + 2 * Gk; const ii = i & 255, jj = j & 255;
    let n = 0; const c = (xx: number, yy: number, h: number) => { let q = 0.5 - xx * xx - yy * yy; if (q < 0) return 0; q *= q; const g = h & 7; return q * q * (gx[g] * xx + gy[g] * yy); };
    n += c(x0, y0, p[ii + p[jj]]); n += c(x1, y1, p[ii + i1 + p[jj + j1]]); n += c(x2, y2, p[ii + 1 + p[jj + 1]]); return 70 * n;
  };
}
export function fbm(n: (x: number, y: number) => number, oct = 5, lac = 2, gain = 0.5) { return (x: number, y: number) => { let a = 0.5, f = 1, s = 0; for (let i = 0; i < oct; i++) { s += a * n(x * f, y * f); f *= lac; a *= gain; } return s; }; }

// ---------- maths ----------
export type V3 = [number, number, number];
export const v3 = { add: (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s], dot: (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len: (a: V3) => Math.hypot(a[0], a[1], a[2]), norm: (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, lerp: (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] };
export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const ease = (t: number) => t * t * (3 - 2 * t);
/** phase for a loop that plays forward then holds: returns 0..1 over [0, 1-hold] and 1 after */
export const hold = (t: number, holdFrac = 0.2) => clamp(t / (1 - holdFrac));

// ---------- colour ----------
export type RGB = [number, number, number];
export function hex(h: string): RGB { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; }
export const css = (c: RGB, a = 1) => "rgba(" + Math.round(clamp(c[0]) * 255) + "," + Math.round(clamp(c[1]) * 255) + "," + Math.round(clamp(c[2]) * 255) + "," + a + ")";
export const lerpc = (a: RGB, b: RGB, t: number): RGB => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export function ramp(stops: [number, string][]) { const s = stops.map(([t, c]) => [t, hex(c)] as [number, RGB]); return (x: number): RGB => { x = clamp(x); for (let i = 1; i < s.length; i++) if (x <= s[i][0]) return lerpc(s[i - 1][1], s[i][1], (x - s[i - 1][0]) / (s[i][0] - s[i - 1][0] || 1)); return s[s.length - 1][1]; }; }
export const aces = (x: number) => clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14));
export const srgb = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
export const INK = "#eaf1f8", MUTED = "#8b9bb0", BG0 = "#06090e", BG1 = "#0d141e";
export const pal = (domain: string) => { const d = DOMAIN_COLORS[domain]; return { a: d.hue, b: d.alt, glow: d.glow, deep: d.deep, A: hex(d.hue), B: hex(d.alt), GL: hex(d.glow), D: hex(d.deep) }; };
export const terrainRamp = ramp([[0, "#1d3b2a"], [0.25, "#3f6a3a"], [0.45, "#8c8a55"], [0.62, "#9a7a5a"], [0.8, "#b9aea2"], [1, "#f4f6f8"]]);

// ---------- canvas helpers ----------
/** Backdrop shared by every visual: deep domain-tinted radial gradient with a faint grid. */
export function backdrop(g: G, domain: string, grid = true) {
  const { ctx } = g; const p = pal(domain);
  const gr = ctx.createRadialGradient(W * 0.5, H * 0.45, 20, W * 0.5, H * 0.5, W * 0.75); gr.addColorStop(0, css(lerpc(p.D, [0.08, 0.1, 0.14], 0.35))); gr.addColorStop(1, BG0);
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  if (grid) { ctx.strokeStyle = "rgba(255,255,255,0.035)"; ctx.lineWidth = 1; ctx.beginPath(); for (let x = 0; x <= W; x += 32) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); } for (let y = 0; y <= H; y += 32) { ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); } ctx.stroke(); }
}
export function vignette(g: G, k = 0.55) { const { ctx } = g; const gr = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.72); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0," + k + ")"); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); }
/** A small label pill. Text shrinks to fit maxW so nothing spills out of the frame. */
export function tag(g: G, s: string, x: number, y: number, o: { color?: string; size?: number; align?: "left" | "center" | "right"; maxW?: number; bg?: string } = {}) {
  const { ctx } = g; let size = o.size ?? 11; const maxW = Math.min(o.maxW ?? 280, W - 12);
  ctx.font = "600 " + size + "px ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"; let tw = ctx.measureText(s).width;
  while (tw > maxW - 14 && size > 7) { size -= 0.5; ctx.font = "600 " + size + "px ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"; tw = ctx.measureText(s).width; }
  const bw = tw + 14, bh = size + 9; let bx = o.align === "center" ? x - bw / 2 : o.align === "right" ? x - bw : x; bx = clamp(bx, 4, W - 4 - bw); const by = clamp(y - bh / 2, 4, H - 4 - bh);
  ctx.fillStyle = o.bg ?? "rgba(6,9,14,0.72)"; rrect(ctx, bx, by, bw, bh, bh / 2); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.10)"; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = o.color ?? INK; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(s, bx + 7, by + bh / 2 + 0.5); ctx.textBaseline = "alphabetic";
}
export function rrect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
export function glowLine(ctx: Ctx, pts: [number, number][], color: string, width = 2, glow = 8) { if (pts.length < 2) return; ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.shadowColor = color; ctx.shadowBlur = glow; ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]); ctx.stroke(); ctx.restore(); }
export function dot(ctx: Ctx, x: number, y: number, r: number, color: string, glow = 0) { ctx.save(); if (glow) { ctx.shadowColor = color; ctx.shadowBlur = glow; } ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }

/** Per-pixel renderer into a logical rect. Renders at the real pixel density (capped by maxScale) and draws scaled. */
const scratch = new Map<string, { c: OffscreenCanvas | HTMLCanvasElement; x: any }>();
function canvasOf(w: number, h: number) { const key = w + "x" + h; let s = scratch.get(key); if (!s) { const c = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), { width: w, height: h }); s = { c, x: (c as any).getContext("2d") }; scratch.set(key, s); } return s; }
export function pixels(g: G, rx: number, ry: number, rw: number, rh: number, fn: (u: number, v: number, out: RGB) => void, quality = 1) {
  const sx = g.pw / W, sy = g.ph / H; const pw = Math.max(2, Math.round(rw * sx * quality)), ph = Math.max(2, Math.round(rh * sy * quality));
  const s = canvasOf(pw, ph); const img = s.x.createImageData(pw, ph); const d = img.data; const out: RGB = [0, 0, 0];
  for (let y = 0; y < ph; y++) { const v = (y + 0.5) / ph; for (let x = 0; x < pw; x++) { const u = (x + 0.5) / pw; out[0] = out[1] = out[2] = 0; fn(u, v, out); const i = (y * pw + x) * 4; d[i] = clamp(out[0]) * 255; d[i + 1] = clamp(out[1]) * 255; d[i + 2] = clamp(out[2]) * 255; d[i + 3] = out[0] < 0 ? 0 : 255; } }
  s.x.putImageData(img, 0, 0); g.ctx.save(); g.ctx.imageSmoothingEnabled = true; (g.ctx as any).imageSmoothingQuality = "high"; g.ctx.drawImage(s.c as any, rx, ry, rw, rh); g.ctx.restore();
}
/** Draw a scalar field (e.g. a heightmap N x N) with hillshading and a colour ramp into a logical rect. */
export function shadeField(g: G, f: Float32Array, n: number, m: number, rx: number, ry: number, rw: number, rh: number, colour: (h: number, x: number, y: number) => RGB, relief = 4, light: V3 = [-0.6, -0.5, 0.62]) {
  const L = v3.norm(light); const at = (x: number, y: number) => f[clamp(Math.round(y), 0, m - 1) * n + clamp(Math.round(x), 0, n - 1)];
  const bil = (x: number, y: number) => { x = clamp(x, 0, n - 1.001); y = clamp(y, 0, m - 1.001); const ix = Math.floor(x), iy = Math.floor(y), tx = x - ix, ty = y - iy, i = iy * n + ix; return mix(mix(f[i], f[i + 1], tx), mix(f[i + n], f[i + n + 1], tx), ty); };
  pixels(g, rx, ry, rw, rh, (u, v, o) => { const x = u * (n - 1), y = v * (m - 1); const h = bil(x, y); const dx = (bil(x + 1, y) - bil(x - 1, y)) * relief * n / 64, dy = (bil(x, y + 1) - bil(x, y - 1)) * relief * n / 64; const nn = v3.norm([-dx, -dy, 1]); const sh = clamp(v3.dot(nn, L) * 0.85 + 0.25); const c = colour(h, x, y); o[0] = c[0] * sh; o[1] = c[1] * sh; o[2] = c[2] * sh; void at; });
}

// ---------- tiny 3D ----------
export interface Cam { eye: V3; fwd: V3; right: V3; up: V3; f: number; cx: number; cy: number; scale: number; }
export function camera(eye: V3, target: V3, fovDeg = 45, cx = W / 2, cy = H / 2, scale = H): Cam { const fwd = v3.norm(v3.sub(target, eye)); const right = v3.norm(v3.cross(fwd, [0, 1, 0])); const up = v3.cross(right, fwd); return { eye, fwd, right, up, f: 1 / Math.tan((fovDeg * Math.PI) / 360), cx, cy, scale }; }
export function project(c: Cam, p: V3): [number, number, number] { const d = v3.sub(p, c.eye); const z = v3.dot(d, c.fwd); const x = v3.dot(d, c.right), y = v3.dot(d, c.up); const k = (c.f * c.scale) / 2 / Math.max(z, 1e-3); return [c.cx + x * k, c.cy - y * k, z]; }
export function camRay(c: Cam, sx: number, sy: number): V3 { const x = ((sx - c.cx) * 2) / (c.f * c.scale), y = (-(sy - c.cy) * 2) / (c.f * c.scale); return v3.norm(v3.add(v3.add(c.fwd, v3.mul(c.right, x)), v3.mul(c.up, y))); }
export interface Tri { a: V3; b: V3; c: V3; col: RGB; alpha?: number; edge?: string; }
/** Painter's-algorithm triangle renderer with lambert + rim shading. Good for a few thousand triangles. */
export function drawTris(g: G, cam: Cam, tris: Tri[], o: { light?: V3; ambient?: number; wire?: string; wireWidth?: number; fog?: [number, number, RGB] } = {}) {
  const L = v3.norm(o.light ?? [-0.5, 0.8, 0.4]); const amb = o.ambient ?? 0.28; const { ctx } = g;
  const list = tris.map((t) => { const pa = project(cam, t.a), pb = project(cam, t.b), pc = project(cam, t.c); return { t, pa, pb, pc, z: (pa[2] + pb[2] + pc[2]) / 3 }; }).filter((q) => q.pa[2] > 0.05 && q.pb[2] > 0.05 && q.pc[2] > 0.05).sort((p, q) => q.z - p.z);
  ctx.lineJoin = "round";
  for (const q of list) { const n = v3.norm(v3.cross(v3.sub(q.t.b, q.t.a), v3.sub(q.t.c, q.t.a))); const toEye = v3.norm(v3.sub(cam.eye, q.t.a)); const nn = v3.dot(n, toEye) < 0 ? v3.mul(n, -1) : n; const dif = Math.max(0, v3.dot(nn, L)); let k = amb + (1 - amb) * dif; let col = q.t.col.map((x) => x * k) as RGB; if (o.fog) col = lerpc(col, o.fog[2], smooth(o.fog[0], o.fog[1], q.z));
    ctx.beginPath(); ctx.moveTo(q.pa[0], q.pa[1]); ctx.lineTo(q.pb[0], q.pb[1]); ctx.lineTo(q.pc[0], q.pc[1]); ctx.closePath(); ctx.fillStyle = css(col, q.t.alpha ?? 1); ctx.fill();
    const e = q.t.edge ?? o.wire; if (e) { ctx.strokeStyle = e; ctx.lineWidth = o.wireWidth ?? 0.6; ctx.stroke(); } else { ctx.strokeStyle = css(col, q.t.alpha ?? 1); ctx.lineWidth = 0.6; ctx.stroke(); } }
}
/** Axis-aligned box as 12 triangles. */
export function boxTris(min: V3, max: V3, col: RGB, edge?: string, alpha?: number): Tri[] { const [x0, y0, z0] = min, [x1, y1, z1] = max; const P: V3[] = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]; const F = [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]]; const out: Tri[] = []; for (const f of F) { out.push({ a: P[f[0]], b: P[f[1]], c: P[f[2]], col, edge, alpha }, { a: P[f[0]], b: P[f[2]], c: P[f[3]], col, edge, alpha }); } return out; }
/** Unit-sphere mesh (lat-long). */
export function sphereMesh(c: V3, r: number, seg = 18): [V3[], number[][]] { const vs: V3[] = []; const fs: number[][] = []; for (let i = 0; i <= seg; i++) { const th = (i / seg) * Math.PI; for (let j = 0; j <= seg * 2; j++) { const ph = (j / (seg * 2)) * Math.PI * 2; vs.push([c[0] + r * Math.sin(th) * Math.cos(ph), c[1] + r * Math.cos(th), c[2] + r * Math.sin(th) * Math.sin(ph)]); } } const row = seg * 2 + 1; for (let i = 0; i < seg; i++) for (let j = 0; j < seg * 2; j++) { const a = i * row + j, b = a + 1, cc = a + row, d = cc + 1; if (i > 0) fs.push([a, cc, b]); if (i < seg - 1) fs.push([b, cc, d]); } return [vs, fs]; }
/** ray vs sphere: returns t or -1 */
export function hitSphere(o: V3, d: V3, c: V3, r: number) { const oc = v3.sub(o, c); const b = v3.dot(oc, d), cc = v3.dot(oc, oc) - r * r, h = b * b - cc; if (h < 0) return -1; const t = -b - Math.sqrt(h); return t > 0 ? t : -1; }
