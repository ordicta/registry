import { define, backdrop, tag, vignette, pixels, pal, type RGB } from "../../../packages/visuals/src/kit.ts";
// Oklab conversions as in color.js (matrices from oklab.js and srgb-linear.js, transfer curve from srgb.js), run per
// pixel. Top: six colours each blended to white in sRGB (upper half of each band) and in Oklab (lower half) - the sRGB
// blends drift in hue (blue towards purple) while the Oklab ones keep it. Bottom: hue sweep in HSV and in OkLCh at
// L 0.72, C 0.12, with Oklab lightness of the HSV sweep traced over it. Out-of-gamut channels are clamped to 0..1.
type T = [number, number, number];
const mul = (m: number[][], v: T): T => [m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2], m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2], m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2]];
const X2L = [[0.819022437996703, 0.3619062600528904, -0.1288737815209879], [0.0329836539323885, 0.9292868615863434, 0.0361446663506424], [0.0481771893596242, 0.2642395317527308, 0.6335478284694309]];
const L2X = [[1.2268798758459243, -0.5578149944602171, 0.2813910456659647], [-0.0405757452148008, 1.112286803280317, -0.0717110580655164], [-0.0763729366746601, -0.4214933324022432, 1.5869240198367816]];
const L2A = [[0.210454268309314, 0.7936177747023054, -0.0040720430116193], [1.9779985324311684, -2.42859224204858, 0.450593709617411], [0.0259040424655478, 0.7827717124575296, -0.8086757549230774]];
const A2L = [[1, 0.3963377773761749, 0.2158037573099136], [1, -0.1055613458156586, -0.0638541728258133], [1, -0.0894841775298119, -1.2914855480194092]];
const R2X = [[0.41239079926595934, 0.357584339383878, 0.1804807884018343], [0.21263900587151027, 0.715168678767756, 0.07219231536073371], [0.01933081871559182, 0.11919477979462598, 0.9505321522496607]];
const X2R = [[3.2409699419045226, -1.537383177570094, -0.4986107602930034], [-0.9692436362808796, 1.8759675015077202, 0.04155505740717559], [0.05563007969699366, -0.20397695888897652, 1.0569715142428786]];
const lin = (c: number) => (Math.abs(c) <= 0.04045 ? c / 12.92 : Math.sign(c) * ((Math.abs(c) + 0.055) / 1.055) ** 2.4);
const gam = (c: number) => (Math.abs(c) > 0.0031308 ? Math.sign(c) * (1.055 * Math.abs(c) ** (1 / 2.4) - 0.055) : 12.92 * c);
const toOk = (c: T): T => mul(L2A, mul(X2L, mul(R2X, c.map(lin) as T)).map(Math.cbrt) as T);
const fromOk = (c: T): T => mul(X2R, mul(L2X, mul(A2L, c).map((x) => x * x * x) as T)).map(gam) as T;
const hsv = (h: number): T => { const f = (n: number) => { const k = (n + h / 60) % 6; return 1 - Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5), f(3), f(1)]; };
const BASE: T[] = [[0, 0, 1], [1, 0, 0], [0, 0.8, 0.3], [1, 0.85, 0], [0.6, 0, 1], [0, 0.75, 1]];
interface S { sweepL: number[] }
export default define<S>({ domain: "rendering", seed: 9, params: { colours: 6, L: 0.72, C: 0.12 }, illustrative: false, animated: false,
  alt: "Six horizontal bands, each blending a saturated colour (blue, red, green, yellow, violet, cyan) to white. In each band the upper half is mixed in sRGB and the lower half in Oklab; the sRGB blue drifts towards purple and lavender while the Oklab blue stays blue, and the Oklab halves brighten more evenly. Below, two rainbow strips: an HSV hue sweep with bright yellow and cyan patches and dark blue, and an OkLCh sweep at fixed lightness and chroma whose colours all look equally bright, with a white line tracing the uneven lightness of the HSV strip.",
  setup: () => { const sweepL: number[] = []; for (let i = 0; i <= 120; i++) sweepL.push(toOk(hsv((i / 120) * 360))[0]); return { sweepL }; },
  draw(g, s) { backdrop(g, "rendering", false); const { ctx } = g; const p = pal("rendering"); const x0 = 24, w = 592, y0 = 46, bh = 28, gap = 6;
    const oks = BASE.map(toOk), wOk = toOk([1, 1, 1]);
    pixels(g, x0, y0, w, BASE.length * (bh + gap) - gap, (u, v, out) => { const band = Math.min(BASE.length - 1, Math.floor((v * (BASE.length * (bh + gap) - gap)) / (bh + gap))); const inBand = ((v * (BASE.length * (bh + gap) - gap)) % (bh + gap)) / bh; if (inBand > 1) { out[0] = -1; return; }
      let c: T; if (inBand < 0.5) c = BASE[band].map((a) => a + (1 - a) * u) as T; else { const a = oks[band]; c = fromOk([a[0] + (wOk[0] - a[0]) * u, a[1] + (wOk[1] - a[1]) * u, a[2] + (wOk[2] - a[2]) * u]); } out[0] = Math.max(0, c[0]); out[1] = Math.max(0, c[1]); out[2] = Math.max(0, c[2]); }, 0.7);
    const sy = y0 + BASE.length * (bh + gap) + 14;
    pixels(g, x0, sy, w, 52, (u, v, out) => { const h = u * 360; let c: T; if (v < 0.5) c = hsv(h); else { const r = (h * Math.PI) / 180; c = fromOk([0.72, 0.12 * Math.cos(r), 0.12 * Math.sin(r)]); } out[0] = Math.max(0, c[0]); out[1] = Math.max(0, c[1]); out[2] = Math.max(0, c[2]); }, 0.7);
    ctx.save(); ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 1.6; ctx.beginPath(); s.sweepL.forEach((l, i) => { const x = x0 + (i / 120) * w, y = sy + 26 - (l - 0.6) * 60; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.restore();
    vignette(g, 0.2); tag(g, "Blends to white: top half of each band in sRGB, bottom half in Oklab", 16, 24, { maxW: 600, color: p.glow });
    tag(g, "hue sweeps: HSV (top, white line = its Oklab lightness) and OkLCh at L 0.72, C 0.12 (bottom)", 320, 346, { align: "center", size: 10, maxW: 600 }); } });
