import { run, C, text, type Demo } from "./kit.ts";
// Oklab, as in color.js (MIT) src/spaces/oklab.js and srgb.js: sRGB -> linear (piecewise curve) -> XYZ D65 -> LMS
// (matrix) -> cube root -> Lab (matrix), and back. The linear sRGB <-> XYZ matrices are copied from color.js's
// srgb-linear.js. Three strips blend the same two colours in sRGB, linear RGB and Oklab; the bottom pair sweeps hue
// in HSV and in OkLCh at constant lightness and chroma, with Oklab lightness plotted underneath.
type T = [number, number, number];
const mul = (m: number[][], v: T): T => [m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2], m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2], m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2]];
const XYZtoLMS = [[0.819022437996703, 0.3619062600528904, -0.1288737815209879], [0.0329836539323885, 0.9292868615863434, 0.0361446663506424], [0.0481771893596242, 0.2642395317527308, 0.6335478284694309]];
const LMStoXYZ = [[1.2268798758459243, -0.5578149944602171, 0.2813910456659647], [-0.0405757452148008, 1.112286803280317, -0.0717110580655164], [-0.0763729366746601, -0.4214933324022432, 1.5869240198367816]];
const LMStoLab = [[0.210454268309314, 0.7936177747023054, -0.0040720430116193], [1.9779985324311684, -2.42859224204858, 0.450593709617411], [0.0259040424655478, 0.7827717124575296, -0.8086757549230774]];
const LabtoLMS = [[1, 0.3963377773761749, 0.2158037573099136], [1, -0.1055613458156586, -0.0638541728258133], [1, -0.0894841775298119, -1.2914855480194092]];
const RGBtoXYZ = [[0.41239079926595934, 0.357584339383878, 0.1804807884018343], [0.21263900587151027, 0.715168678767756, 0.07219231536073371], [0.01933081871559182, 0.11919477979462598, 0.9505321522496607]];
const XYZtoRGB = [[3.2409699419045226, -1.537383177570094, -0.4986107602930034], [-0.9692436362808796, 1.8759675015077202, 0.04155505740717559], [0.05563007969699366, -0.20397695888897652, 1.0569715142428786]];
export const toLin = (c: number) => { const a = Math.abs(c); return a <= 0.04045 ? c / 12.92 : Math.sign(c) * ((a + 0.055) / 1.055) ** 2.4; };
export const toGam = (c: number) => { const a = Math.abs(c); return a > 0.0031308 ? Math.sign(c) * (1.055 * a ** (1 / 2.4) - 0.055) : 12.92 * c; };
export function srgbToOklab(c: T): T { const l = mul(XYZtoLMS, mul(RGBtoXYZ, c.map(toLin) as T)).map(Math.cbrt) as T; return mul(LMStoLab, l); }
export function oklabToSrgb(c: T): T { const l = mul(LabtoLMS, c).map((x) => x * x * x) as T; return mul(XYZtoRGB, mul(LMStoXYZ, l)).map(toGam) as T; }
const hsv = (h: number): T => { const f = (n: number) => { const k = (n + h / 60) % 6; return 1 - Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5), f(3), f(1)]; };
const css = (c: T) => "rgb(" + c.map((x) => Math.round(Math.max(0, Math.min(1, x)) * 255)).join(",") + ")";
export default (el: HTMLElement, animated: boolean) => {
  const F = 480;
  const d: Demo = { frames: F, fps: 30, aspect: 0.9, caption: "The same two colours blended three ways: in sRGB, in linear light and in Oklab. Oklab keeps the hue and spaces lightness evenly. Below, a hue sweep in HSV changes brightness wildly while OkLCh at fixed lightness and chroma stays level", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const ph = k / F; const hue = ph * 360;
      const A = hsv(hue), B: T = [1, 1, 1]; const x0 = 10, sw = w - 20, n = Math.max(24, Math.floor(sw / 3)), cw = sw / n;
      text(ctx, "blend from a saturated colour (hue " + Math.round(hue) + ") to white", 10, 18, c.ink, 12);
      const strip = (y: number, label: string, f: (t: number) => T) => { text(ctx, label, 10, y - 4, c.mut, 10); for (let i = 0; i < n; i++) { ctx.fillStyle = css(f(i / (n - 1))); ctx.fillRect(x0 + i * cw, y, cw + 0.6, 22); } };
      strip(42, "sRGB values mixed directly", (t) => A.map((a, i) => a + (B[i] - a) * t) as T);
      strip(84, "linear light mixed", (t) => A.map((a, i) => toGam(toLin(a) + (toLin(B[i]) - toLin(a)) * t)) as T);
      const oa = srgbToOklab(A), ob = srgbToOklab(B); strip(126, "Oklab mixed", (t) => oklabToSrgb(oa.map((a, i) => a + (ob[i] - a) * t) as T));
      text(ctx, "hue sweep: HSV (top) vs OkLCh, L 0.72, C 0.12 (bottom)", 10, 170, c.ink, 11);
      const L = 0.72, Cc = 0.12; const lk: number[] = [], lo: number[] = [];
      for (let i = 0; i < n; i++) { const hh = (i / (n - 1)) * 360; const a = hsv(hh); ctx.fillStyle = css(a); ctx.fillRect(x0 + i * cw, 180, cw + 0.6, 20); lk.push(srgbToOklab(a)[0]);
        const r = (hh * Math.PI) / 180, b = oklabToSrgb([L, Cc * Math.cos(r), Cc * Math.sin(r)]); ctx.fillStyle = css(b); ctx.fillRect(x0 + i * cw, 202, cw + 0.6, 20); lo.push(srgbToOklab(b.map((v) => Math.max(0, Math.min(1, v))) as T)[0]); }
      const gy = 236, gh = h - gy - 26; ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(x0, gy, sw, gh);
      const curve = (v: number[], col: string) => { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); v.forEach((l, i) => { const x = x0 + i * cw, y = gy + gh - ((l - 0.3) / 0.7) * gh; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); };
      curve(lk, c.a2); curve(lo, c.a1); const mx = x0 + (hue / 360) * sw; ctx.fillStyle = c.mut; ctx.fillRect(mx, gy, 1, gh);
      text(ctx, "Oklab lightness L of each sweep: orange HSV, blue OkLCh", 10, h - 8, c.mut, 10);
    } };
  return run(el, d, animated);
};
