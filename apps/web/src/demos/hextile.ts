import { run, C, text, slider, rng, type Demo } from "./kit.ts";
// Hex-tiling after Mikkelsen's hextiling.h (hextile-demo, MIT): the uv is scaled by 2 sqrt 3 and skewed into a triangle
// grid; the three corners are hex centres with barycentric weights. Each centre rotates the uv about itself by an angle
// from its integer id (times the rotation strength) and adds a hash offset; the three samples are weighted by
// lerp(1, luminance, 0.6) x w^7, normalised and blended. A small pebble texture is generated once and sampled bilinearly.
// Left half: plain tiling. Right half: hex-tiling. The view slowly zooms out so more repeats come into view.
const TS = 64;
function makeTex() { const r = rng(7), t = new Float32Array(TS * TS * 3); for (let i = 0; i < TS * TS; i++) { const n = 0.32 + 0.06 * r(); t[i * 3] = n * 0.95; t[i * 3 + 1] = n * 0.85; t[i * 3 + 2] = n * 0.7; }
  for (let k = 0; k < 26; k++) { const cx = r() * TS, cy = r() * TS, rad = 2.5 + r() * 6, b = 0.45 + r() * 0.45, tint = r();
    for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const d = Math.hypot(x, y) / rad; if (d > 1) continue; const px = ((Math.floor(cx + x) % TS) + TS) % TS, py = ((Math.floor(cy + y) % TS) + TS) % TS, o = (py * TS + px) * 3, sh = b * (1 - 0.5 * d * d) * (1 - 0.35 * Math.max(0, (x + y) / (rad * 1.4)));
      t[o] = sh * (0.9 + 0.2 * tint); t[o + 1] = sh * 0.82; t[o + 2] = sh * (0.75 - 0.15 * tint); } }
  return t; }
const fr = (x: number) => x - Math.floor(x);
function sample(t: Float32Array, u: number, v: number, out: number[]) { const x = fr(u) * TS - 0.5, y = fr(v) * TS - 0.5, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  out[0] = out[1] = out[2] = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const w = (i ? fx : 1 - fx) * (j ? fy : 1 - fy), px = (x0 + i + TS) % TS, py = (y0 + j + TS) % TS, o = (py * TS + px) * 3; out[0] += t[o] * w; out[1] += t[o + 1] * w; out[2] += t[o + 2] * w; } }
const S3 = 2 * Math.sqrt(3);
export function triangleGrid(u: number, v: number) { const su = u * S3, sv = v * S3; const kx = su - 0.57735027 * sv, ky = 1.15470054 * sv; const bx = Math.floor(kx), by = Math.floor(ky); const tx = kx - bx, ty = ky - by, tz = 1 - tx - ty;
  const s = -tz >= 0 ? 1 : 0, s2 = 2 * s - 1; return { w: [-tz * s2, s - ty * s2, s - tx * s2], v: [[bx + s, by + s], [bx + s, by + 1 - s], [bx + 1 - s, by + s]] }; }
export function hexAngle(x: number, y: number) { let a = Math.abs(x * y) + Math.abs(x + y) + Math.PI; a = a % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; if (a > Math.PI) a -= 2 * Math.PI; return a; }
const hash = (x: number, y: number) => [fr(Math.sin(127.1 * x + 311.7 * y) * 43758.5453), fr(Math.sin(269.5 * x + 183.3 * y) * 43758.5453)];
export default (el: HTMLElement, animated: boolean) => {
  const F = 480, RW = 200, RH = 124; let rot = 1, showW = 0; const tex = makeTex();
  const off = document.createElement("canvas"); off.width = RW; off.height = RH; const octx = off.getContext("2d")!; const img = octx.createImageData(RW, RH); const s = [0, 0, 0], cs = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const d: Demo = { frames: F, fps: 30, aspect: 0.72, caption: "A pebble texture covering a floor. The left half repeats it plainly, so the grid of copies is easy to spot as the view zooms out. The right half uses hex-tiling: every pixel blends three shifted and rotated copies from the nearest hexagons with sharp, brightness-aware weights, and the repetition disappears. The weights button tints each hexagon's share", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const t01 = k / F, rate = 1.6 + 4.4 * (0.5 - 0.5 * Math.cos(t01 * Math.PI * 2)), panU = t01 * 0.7, panV = t01 * 0.25; const D = img.data;
      for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const u = (x / RW) * rate * (RW / RH) * 0.5 + panU, v = (y / RH) * rate * 0.5 + panV; const o = (y * RW + x) * 4; let r = 0, g = 0, b = 0;
        if (x < RW / 2) { sample(tex, u, v, s); r = s[0]; g = s[1]; b = s[2]; }
        else { const tg = triangleGrid(u, v); const W = [0, 0, 0]; let sum = 0;
          for (let i = 0; i < 3; i++) { const vx = tg.v[i][0], vy = tg.v[i][1]; const cu = (vx + 0.5 * vy) / S3, cv = (vy / 1.15470054) / S3; const a = hexAngle(vx, vy) * rot, ca = Math.cos(a), sa = Math.sin(a); const du = u - cu, dv = v - cv; const hh = hash(vx, vy);
            sample(tex, du * ca + dv * sa + cu + hh[0], -du * sa + dv * ca + cv + hh[1], cs[i]); const lum = 0.299 * cs[i][0] + 0.587 * cs[i][1] + 0.114 * cs[i][2]; W[i] = (1 + (lum - 1) * 0.6) * Math.pow(Math.max(0, tg.w[i]), 7); sum += W[i]; }
          for (let i = 0; i < 3; i++) { const wi = W[i] / (sum || 1); r += wi * cs[i][0]; g += wi * cs[i][1]; b += wi * cs[i][2]; if (showW) { const id = ((tg.v[i][0] - tg.v[i][1]) % 3 + 3) % 3; r += wi * (id === 0 ? 0.35 : 0); g += wi * (id === 1 ? 0.3 : 0); b += wi * (id === 2 ? 0.45 : 0); } } }
        D[o] = Math.min(255, r * 300); D[o + 1] = Math.min(255, g * 300); D[o + 2] = Math.min(255, b * 300); D[o + 3] = 255; }
      octx.putImageData(img, 0, 0); const sw = w - 16, sh = Math.min(h - 40, sw * (RH / RW)); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 8, 22, sw, sh);
      ctx.fillStyle = c.line; ctx.fillRect(8 + sw / 2 - 1, 22, 2, sh);
      text(ctx, "plain tiling", 12, 16, c.mut, 11); text(ctx, "hex-tiling (3 samples, w^7 x luminance)", 8 + sw / 2 + 6, 16, c.mut, 11);
      text(ctx, "about " + rate.toFixed(1) + " repeats across each half's height; rotation " + rot.toFixed(2), 8, 22 + sh + 16, c.mut, 10);
    }, extra(bar, refresh) { slider(bar, "rotation", 0, 1, 0.05, rot, (v) => { rot = v; refresh(); }); const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = "Weights"; b.setAttribute("aria-pressed", "false"); b.onclick = () => { showW = 1 - showW; b.setAttribute("aria-pressed", String(!!showW)); refresh(); }; bar.append(b); } };
  return run(el, d, animated);
};
