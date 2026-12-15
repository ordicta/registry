import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// FLIP fluid after Ten Minute Physics tutorial 18 (matthias-research/pages, MIT), the same simulator as the card's demo, run for a fixed
// number of steps from a dam break and drawn with particles coloured by speed.
const FLUID = 0, AIR = 1, SOLID = 2;
class Flip {
  nx: number; ny: number; h: number; inv: number; u: Float32Array; v: Float32Array; du: Float32Array; dv: Float32Array; pu: Float32Array; pv: Float32Array; s: Float32Array; type: Int32Array; dens: Float32Array; rest = 0;
  np = 0; pos: Float32Array; vel: Float32Array; r: number; pInv: number; pnx: number; pny: number; cnt: Int32Array; first: Int32Array; ids: Int32Array;
  constructor(w: number, hgt: number, h: number, r: number, max: number) {
    this.nx = Math.floor(w / h) + 1; this.ny = Math.floor(hgt / h) + 1; this.h = Math.max(w / this.nx, hgt / this.ny); this.inv = 1 / this.h; const n = this.nx * this.ny;
    this.u = new Float32Array(n); this.v = new Float32Array(n); this.du = new Float32Array(n); this.dv = new Float32Array(n); this.pu = new Float32Array(n); this.pv = new Float32Array(n); this.s = new Float32Array(n); this.type = new Int32Array(n); this.dens = new Float32Array(n);
    this.pos = new Float32Array(2 * max); this.vel = new Float32Array(2 * max); this.r = r; this.pInv = 1 / (2.2 * r); this.pnx = Math.floor(w * this.pInv) + 1; this.pny = Math.floor(hgt * this.pInv) + 1;
    this.cnt = new Int32Array(this.pnx * this.pny); this.first = new Int32Array(this.pnx * this.pny + 1); this.ids = new Int32Array(max);
    for (let i = 0; i < this.nx; i++) for (let j = 0; j < this.ny; j++) this.s[i * this.ny + j] = i === 0 || i === this.nx - 1 || j === 0 ? 0 : 1;
  }
  integrate(dt: number, g: number) { for (let i = 0; i < this.np; i++) { this.vel[2 * i + 1] += dt * g; this.pos[2 * i] += this.vel[2 * i] * dt; this.pos[2 * i + 1] += this.vel[2 * i + 1] * dt; } }
  separate(iters: number) {
    const { pnx, pny, pInv, cnt, first, ids } = this; cnt.fill(0); const cell = (i: number) => Math.min(Math.max(Math.floor(this.pos[2 * i] * pInv), 0), pnx - 1) * pny + Math.min(Math.max(Math.floor(this.pos[2 * i + 1] * pInv), 0), pny - 1);
    for (let i = 0; i < this.np; i++) cnt[cell(i)]++; let f = 0; for (let i = 0; i < pnx * pny; i++) { f += cnt[i]; first[i] = f; } first[pnx * pny] = f;
    for (let i = 0; i < this.np; i++) { const c = cell(i); first[c]--; ids[first[c]] = i; }
    const md = 2 * this.r, md2 = md * md;
    for (let it = 0; it < iters; it++) for (let i = 0; i < this.np; i++) {
      const px = this.pos[2 * i], py = this.pos[2 * i + 1]; const xi = Math.floor(px * pInv), yi = Math.floor(py * pInv);
      for (let x = Math.max(xi - 1, 0); x <= Math.min(xi + 1, pnx - 1); x++) for (let y = Math.max(yi - 1, 0); y <= Math.min(yi + 1, pny - 1); y++) { const c = x * pny + y;
        for (let k = first[c]; k < first[c + 1]; k++) { const id = ids[k]; if (id === i) continue; let dx = this.pos[2 * id] - px, dy = this.pos[2 * id + 1] - py; const d2 = dx * dx + dy * dy; if (d2 > md2 || d2 === 0) continue; const d = Math.sqrt(d2), s = (0.5 * (md - d)) / d; dx *= s; dy *= s; this.pos[2 * i] -= dx; this.pos[2 * i + 1] -= dy; this.pos[2 * id] += dx; this.pos[2 * id + 1] += dy; } }
    }
  }
  collide(ox: number, oy: number, or: number, ovx: number, ovy: number) {
    const h = this.h, r = this.r, minX = h + r, maxX = (this.nx - 1) * h - r, minY = h + r, maxY = (this.ny - 1) * h - r;
    for (let i = 0; i < this.np; i++) { let x = this.pos[2 * i], y = this.pos[2 * i + 1]; const dx = x - ox, dy = y - oy, d2 = dx * dx + dy * dy, m = or + r;
      if (or > 0 && d2 < m * m) { const d = Math.sqrt(d2) || 1e-6; x = ox + (dx / d) * m; y = oy + (dy / d) * m; this.vel[2 * i] = ovx; this.vel[2 * i + 1] = ovy; }
      if (x < minX) { x = minX; this.vel[2 * i] = 0; } if (x > maxX) { x = maxX; this.vel[2 * i] = 0; } if (y < minY) { y = minY; this.vel[2 * i + 1] = 0; } if (y > maxY) { y = maxY; this.vel[2 * i + 1] = 0; }
      this.pos[2 * i] = x; this.pos[2 * i + 1] = y; }
  }
  transfer(toGrid: boolean, ratio = 0.9) {
    const n = this.ny, h = this.h, h1 = this.inv, h2 = 0.5 * h;
    if (toGrid) { this.pu.set(this.u); this.pv.set(this.v); this.du.fill(0); this.dv.fill(0); this.u.fill(0); this.v.fill(0);
      for (let i = 0; i < this.type.length; i++) this.type[i] = this.s[i] === 0 ? SOLID : AIR;
      for (let i = 0; i < this.np; i++) { const xi = Math.min(Math.max(Math.floor(this.pos[2 * i] * h1), 0), this.nx - 1), yi = Math.min(Math.max(Math.floor(this.pos[2 * i + 1] * h1), 0), this.ny - 1); const c = xi * n + yi; if (this.type[c] === AIR) this.type[c] = FLUID; } }
    for (let comp = 0; comp < 2; comp++) { const dx = comp === 0 ? 0 : h2, dy = comp === 0 ? h2 : 0; const f = comp === 0 ? this.u : this.v, pf = comp === 0 ? this.pu : this.pv, d = comp === 0 ? this.du : this.dv;
      for (let i = 0; i < this.np; i++) { const x = Math.min(Math.max(this.pos[2 * i], h), (this.nx - 1) * h), y = Math.min(Math.max(this.pos[2 * i + 1], h), (this.ny - 1) * h);
        const x0 = Math.min(Math.floor((x - dx) * h1), this.nx - 2), tx = (x - dx - x0 * h) * h1, x1 = Math.min(x0 + 1, this.nx - 2); const y0 = Math.min(Math.floor((y - dy) * h1), this.ny - 2), ty = (y - dy - y0 * h) * h1, y1 = Math.min(y0 + 1, this.ny - 2);
        const sx = 1 - tx, sy = 1 - ty, w0 = sx * sy, w1 = tx * sy, w2 = tx * ty, w3 = sx * ty, n0 = x0 * n + y0, n1 = x1 * n + y0, n2 = x1 * n + y1, n3 = x0 * n + y1;
        if (toGrid) { const pv = this.vel[2 * i + comp]; f[n0] += pv * w0; d[n0] += w0; f[n1] += pv * w1; d[n1] += w1; f[n2] += pv * w2; d[n2] += w2; f[n3] += pv * w3; d[n3] += w3; }
        else { const off = comp === 0 ? n : 1; const ok = (c: number) => (this.type[c] !== AIR || this.type[c - off] !== AIR ? 1 : 0); const v0 = ok(n0), v1 = ok(n1), v2 = ok(n2), v3 = ok(n3); const ws = v0 * w0 + v1 * w1 + v2 * w2 + v3 * w3;
          if (ws > 0) { const pic = (v0 * w0 * f[n0] + v1 * w1 * f[n1] + v2 * w2 * f[n2] + v3 * w3 * f[n3]) / ws; const corr = (v0 * w0 * (f[n0] - pf[n0]) + v1 * w1 * (f[n1] - pf[n1]) + v2 * w2 * (f[n2] - pf[n2]) + v3 * w3 * (f[n3] - pf[n3])) / ws; this.vel[2 * i + comp] = (1 - ratio) * pic + ratio * (this.vel[2 * i + comp] + corr); } } }
      if (toGrid) { for (let i = 0; i < f.length; i++) if (d[i] > 0) f[i] /= d[i];
        for (let i = 0; i < this.nx; i++) for (let j = 0; j < this.ny; j++) { const sol = this.type[i * n + j] === SOLID; if (sol || (i > 0 && this.type[(i - 1) * n + j] === SOLID)) this.u[i * n + j] = this.pu[i * n + j]; if (sol || (j > 0 && this.type[i * n + j - 1] === SOLID)) this.v[i * n + j] = this.pv[i * n + j]; } } }
  }
  density() { const n = this.ny, h = this.h, h1 = this.inv, h2 = 0.5 * h, d = this.dens; d.fill(0);
    for (let i = 0; i < this.np; i++) { const x = Math.min(Math.max(this.pos[2 * i], h), (this.nx - 1) * h), y = Math.min(Math.max(this.pos[2 * i + 1], h), (this.ny - 1) * h); const x0 = Math.floor((x - h2) * h1), tx = (x - h2 - x0 * h) * h1, x1 = Math.min(x0 + 1, this.nx - 2); const y0 = Math.floor((y - h2) * h1), ty = (y - h2 - y0 * h) * h1, y1 = Math.min(y0 + 1, this.ny - 2); const sx = 1 - tx, sy = 1 - ty;
      d[x0 * n + y0] += sx * sy; d[x1 * n + y0] += tx * sy; d[x1 * n + y1] += tx * ty; d[x0 * n + y1] += sx * ty; }
    if (this.rest === 0) { let sum = 0, c = 0; for (let i = 0; i < d.length; i++) if (this.type[i] === FLUID) { sum += d[i]; c++; } if (c > 0) this.rest = sum / c; }
  }
  pressure(iters: number, over: number, drift: boolean) { const n = this.ny; this.pu.set(this.u); this.pv.set(this.v);
    for (let it = 0; it < iters; it++) for (let i = 1; i < this.nx - 1; i++) for (let j = 1; j < this.ny - 1; j++) { const c = i * n + j; if (this.type[c] !== FLUID) continue;
      const l = (i - 1) * n + j, r = (i + 1) * n + j, b = c - 1, t = c + 1; const sx0 = this.s[l], sx1 = this.s[r], sy0 = this.s[b], sy1 = this.s[t], s = sx0 + sx1 + sy0 + sy1; if (s === 0) continue;
      let div = this.u[r] - this.u[c] + this.v[t] - this.v[c]; if (drift && this.rest > 0) { const comp = this.dens[c] - this.rest; if (comp > 0) div -= comp; }
      const p = (-div / s) * over; this.u[c] -= sx0 * p; this.u[r] += sx1 * p; this.v[c] -= sy0 * p; this.v[t] += sy1 * p; }
  }
}
function damBreak(res: number) { const W = 1.6, Hh = 1, h = Hh / res, r = 0.3 * h, dx = 2 * r, dy = (Math.sqrt(3) / 2) * dx; const nX = Math.floor((0.42 * W - 2 * h - 2 * r) / dx), nY = Math.floor((0.7 * Hh - 2 * h - 2 * r) / dy);
  const f = new Flip(W, Hh, h, r, nX * nY); f.np = nX * nY; let p = 0; for (let i = 0; i < nX; i++) for (let j = 0; j < nY; j++) { f.pos[p++] = h + r + dx * i + (j % 2 === 0 ? 0 : r); f.pos[p++] = h + r + dy * j; } return f; }
type S = { f: Flip };
export default define<S>({ domain: "physics", seed: 4, params: { cells_high: 32, steps: 52, flip_ratio: 0.9, pressure_iterations: 30, over_relaxation: 1.9 }, illustrative: true, animated: false,
  alt: "A wide tank seen from the side, grey walls left, right and below. A block of water released from the left has collapsed into a wave of small dots rushing right along the floor, its front curling up near the right wall. Dots are dark blue where the water is slow, light blue where faster and white in the fast front of the wave.",
  setup: () => { const f = damBreak(32); for (let i = 0; i < 52; i++) { f.integrate(1 / 60, -9.81); f.separate(2); f.collide(0, 0, 0, 0, 0); f.transfer(true); f.density(); f.pressure(30, 1.9, true); f.transfer(false, 0.9); } return { f }; },
  draw(g, s) { backdrop(g, "physics", false); const p = pal("physics"); const { ctx } = g; const f = s.f; const sc = 330, ox = (640 - 1.6 * sc) / 2, base = 352; const X = (x: number) => ox + x * sc, Y = (y: number) => base - y * sc;
    ctx.fillStyle = "rgba(160,175,195,0.35)"; ctx.fillRect(X(0), Y(f.ny * f.h), f.h * sc, f.ny * f.h * sc); ctx.fillRect(X((f.nx - 1) * f.h), Y(f.ny * f.h), f.h * sc, f.ny * f.h * sc); ctx.fillRect(X(0), Y(f.h), f.nx * f.h * sc, f.h * sc);
    const pr = Math.max(1.5, f.r * sc * 1.3); for (let i = 0; i < f.np; i++) { const sp = Math.min(1, Math.hypot(f.vel[2 * i], f.vel[2 * i + 1]) / 2.5); ctx.fillStyle = sp > 0.55 ? "#eaf6ff" : sp > 0.25 ? "#5cc8ff" : "#2f7fd0"; ctx.fillRect(X(f.pos[2 * i]) - pr / 2, Y(f.pos[2 * i + 1]) - pr / 2, pr, pr); }
    vignette(g, 0.1); tag(g, "FLIP dam break: particles carry velocity, a grid keeps the water from compressing", 16, 26, { maxW: 610, color: p.glow }); tag(g, f.np + " particles, 90 percent FLIP, 10 percent PIC", 16, 44, { size: 11 }); } });
