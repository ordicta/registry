import { define, backdrop, tag, vignette, pal, pixels, type RGB } from "../../../packages/visuals/src/kit.ts";
// Hashed alpha testing (Wyman and McGuire 2017) as in three.js alphahash_pars_fragment: a leafy cut-out texture with a
// real mip chain (2 x 2 alpha averages) drawn at five sizes. Top row: fixed alpha test at 0.5. Bottom row: keep a pixel
// if alpha >= the hashed threshold from three.js's sine hash, grid scale 1 / (0.05 x pixel size), two power-of-two
// scales blended and corrected to a uniform spread. Run in float64, so the speckle differs from a GPU's.
const T = 256; const mips: Float32Array[] = [];
{ let a = new Float32Array(T * T); const leaves: [number, number, number, number][] = []; let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 70; i++) leaves.push([r(), r(), 0.03 + 0.05 * r(), r() * Math.PI]);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const u = (x + 0.5) / T, v = (y + 0.5) / T; let on = 0; for (const [cx, cy, sz, an] of leaves) { const dx = u - cx, dy = v - cy, c = Math.cos(an), s2 = Math.sin(an); const lx = (dx * c + dy * s2) / sz, ly = (-dx * s2 + dy * c) / (sz * 0.35); if (lx * lx + ly * ly < 1) { on = 1; break; } } a[y * T + x] = on; }
  mips.push(a); let n = T; while (n > 1) { const m = n / 2, b = new Float32Array(m * m); for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) b[y * m + x] = (a[2 * y * n + 2 * x] + a[2 * y * n + 2 * x + 1] + a[(2 * y + 1) * n + 2 * x] + a[(2 * y + 1) * n + 2 * x + 1]) / 4; mips.push(b); a = b; n = m; } }
const fract = (x: number) => x - Math.floor(x);
const h2 = (x: number, y: number) => fract(1e4 * Math.sin(17 * x + 0.1 * y) * (0.1 + Math.abs(Math.sin(13 * y + x)))), h3 = (x: number, y: number, z: number) => h2(h2(x, y), z);
function thr(px: number, py: number, pz: number, d: number) { const ps = 1 / (0.05 * d), l = Math.log2(ps), s0 = Math.pow(2, Math.floor(l)), s1 = Math.pow(2, Math.ceil(l)); const f = fract(l);
  const x = (1 - f) * h3(Math.floor(s0 * px), Math.floor(s0 * py), Math.floor(s0 * pz)) + f * h3(Math.floor(s1 * px), Math.floor(s1 * py), Math.floor(s1 * pz)); const a = Math.min(f, 1 - f);
  const t = x < 1 - a ? (x < a ? (x * x) / (2 * a * (1 - a)) : (x - 0.5 * a) / (1 - a)) : 1 - ((1 - x) * (1 - x)) / (2 * a * (1 - a)); return Math.min(1, Math.max(1e-6, Number.isFinite(t) ? t : x)); }
const SIZES = [96, 40, 20, 10, 5];
type S = { keep: Uint8Array[][]; pct: number[][] };
export default define<S>({ domain: "rendering", seed: 33, params: { texture: 256, card_pixels: SIZES.join(","), scale: 0.05 }, illustrative: false, animated: false,
  alt: "Two rows of five square tiles showing the same leafy cut-out card rendered at 96, 40, 20, 10 and 5 pixels across, each tile blown up so its pixels are visible. In the top row, with a fixed alpha test at 0.5, the leaves are crisp at 96 pixels, thin out at 40 and 20 pixels, almost vanish at 10 and vanish completely at 5. In the bottom row, with hashed alpha testing, the large card looks almost the same and the small cards keep a coarse scatter of leaf pixels close to the texture's true leaf coverage instead of disappearing. Each tile is labelled with the share of its pixels kept.",
  setup: () => { const keep: Uint8Array[][] = [[], []], pct: number[][] = [[], []];
    for (const S of SIZES) { const lev = Math.max(0, Math.min(mips.length - 1, Math.round(Math.log2(T / S)))), n = T >> lev;
      for (let row = 0; row < 2; row++) { const k = new Uint8Array(S * S); let c = 0; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = (x + 0.5) / S, v = (y + 0.5) / S; const a = mips[lev][Math.min(n - 1, Math.floor(v * n)) * n + Math.min(n - 1, Math.floor(u * n))];
          const on = row === 0 ? a >= 0.5 : a >= thr(u * 2, v * 2, 0.4, 2 / S); k[y * S + x] = on ? 1 : 0; c += on ? 1 : 0; } keep[row].push(k); pct[row].push(Math.round((100 * c) / (S * S))); } }
    return { keep, pct }; },
  draw(g, s) { backdrop(g, "rendering", false); const p = pal("rendering"); const ctx = g.ctx; const box = 96, gap = 20, x0 = (640 - (5 * box + 4 * gap)) / 2; const cover = Math.round(mips[mips.length - 1][0] * 100);
    SIZES.forEach((S, i) => { for (let row = 0; row < 2; row++) { const bx = x0 + i * (box + gap), by = row ? 206 : 60, c = box / S; ctx.fillStyle = "#151b24"; ctx.fillRect(bx, by, box, box); ctx.fillStyle = "#5ac773";
        const k = s.keep[row][i]; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (k[y * S + x]) ctx.fillRect(bx + x * c, by + y * c, c + 0.4, c + 0.4);
        tag(g, S + " px: " + s.pct[row][i] + "% kept", bx + box / 2, by + box + 11, { align: "center", size: 8.5, maxW: 112 }); } });
    tag(g, "fixed threshold 0.5", x0, 50, { size: 10, color: p.glow }); tag(g, "hashed threshold (leaves cover " + cover + "% of the texture)", x0, 194, { size: 10, color: p.glow, maxW: 400 });
    vignette(g, 0.2); tag(g, "A leafy cut-out rendered at shrinking sizes, pixels enlarged: fixed against hashed alpha test", 16, 22, { maxW: 610, color: p.glow }); } });
