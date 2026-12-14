import { define, backdrop, tag, vignette, rrect, noise2 } from "../../../packages/visuals/src/kit.ts";
// Palette compression run for real on one generated 16 x 16 x 16 chunk section (terrain with stone, dirt, grass,
// sand, water, ores and air) using prismarine-chunk's rules: a local palette of block ids, entries at least 4 bits
// wide, growing to the bits the palette needs, and packed into 64-bit words without straddling. Left: the top-down
// view of the section's highest solid blocks. Middle: the palette. Right: the first two 64-bit words as bits.
const NAMES = ["air", "stone", "dirt", "grass", "sand", "water", "coal ore", "iron ore", "gravel", "granite", "clay", "copper ore", "deepslate", "moss", "snow", "ice", "lapis ore", "gold ore"];
const COL = ["#1a2230", "#7d8288", "#7a5534", "#5fa83a", "#e0d38f", "#3d76d1", "#2b2b2b", "#d8a77d", "#8f8780", "#9a6a5b", "#9aa3b8", "#c3714a", "#4a4d55", "#4e7a2e", "#eef4f8", "#a8d0f0", "#2a4fb0", "#f2cf3a"];
interface S { ids: Uint8Array; palette: number[]; bits: number; words: number[][]; top: number[]; w0: number }
export default define<S>({ domain: "voxels", seed: 4, params: { section: "16x16x16", minBits: 4, maxBits: 8 }, illustrative: true, animated: false,
  alt: "Left, a top-down 16 by 16 grid of coloured squares showing the highest block in each column of a chunk section: green grass and moss, brown dirt, yellow sand and blue water. Middle, the section's palette: a short numbered list of block types with colour swatches, ending with the bit width it needs. Right, two 64-bit storage words from the layer near the surface, drawn as rows of small bit cells in groups of four, one group per block, coloured by that block's type and bright where the bit is 1. At four bits per block, sixteen blocks fill each word exactly.",
  setup: () => { const n = noise2(4); const ids = new Uint8Array(4096); const pal: number[] = [0]; const idx = new Map<number, number>([[0, 0]]); const data = new Uint16Array(4096); let bits = 0;
    const bump = (v: number) => { let i = idx.get(v); if (i === undefined) { i = pal.length; pal.push(v); idx.set(v, i); const nb = 32 - Math.clz32(i); bits = Math.max(4, bits, nb); } return i; };
    for (let y = 0; y < 16; y++) for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) { const hgt = 8 + 4 * n(x * 0.12, z * 0.12) + 2 * n(x * 0.3 + 9, z * 0.3); const o = n(x * 0.5 + 40, y * 0.5 + z * 0.37);
      let v = 0; if (y < hgt - 3) v = y < 3 ? 12 : o > 0.55 ? 6 : o < -0.6 ? 7 : y < 5 && o > 0.35 ? 17 : 1; else if (y < hgt - 1) v = hgt < 8.5 ? 4 : 2; else if (y < hgt) v = hgt < 8.5 ? 4 : n(x * 0.4, z * 0.4 + 3) > 0.4 ? 13 : 3; else if (y < 8) v = 5;
      const i = (y * 16 + z) * 16 + x; ids[i] = v; if (v) data[i] = bump(v); }
    const per = Math.floor(64 / bits); const w0 = Math.floor((9 * 256 + 5 * 16) / per); const words: number[][] = []; for (let w = 0; w < 2; w++) { const row: number[] = []; for (let e = 0; e < per; e++) row.push(data[(w0 + w) * per + e]); words.push(row); }
    const top: number[] = []; for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) { let v = 0; for (let y = 15; y >= 0; y--) { const q = ids[(y * 16 + z) * 16 + x]; if (q) { v = q; break; } } top.push(v); }
    return { ids, palette: pal, bits, words, top, w0 }; },
  draw(g, s) { backdrop(g, "voxels"); const { ctx } = g; const cs = 13, gx = 20, gy = 64;
    s.top.forEach((v, i) => { ctx.fillStyle = COL[v]; ctx.fillRect(gx + (i % 16) * cs, gy + Math.floor(i / 16) * cs, cs - 1, cs - 1); });
    const px = 246; s.palette.forEach((v, i) => { const y = 62 + i * 19; rrect(ctx, px, y, 14, 14, 3); ctx.fillStyle = COL[v]; ctx.fill(); tag(g, i + "  " + NAMES[v], px + 20, y + 11, { size: 10, maxW: 120 }); });
    tag(g, s.palette.length + " types: " + s.bits + " bits each", px, 62 + s.palette.length * 19 + 14, { size: 10, maxW: 140 });
    const wx = 400, bw = 3.4, per = Math.floor(64 / s.bits);
    s.words.forEach((row, w) => { const y = 92 + w * 86; tag(g, "64-bit word " + (s.w0 + w) + ": " + per + " entries", wx, y - 10, { size: 10, maxW: 220 });
      for (let b = 0; b < 64; b++) { const e = Math.floor(b / s.bits), used = e < per; const val = used ? row[e] : 0; const bit = used ? (val >> (b % s.bits)) & 1 : 0; const yy = y + Math.floor(b / 32) * 26, xx = wx + (b % 32) * (bw + 3);
        ctx.fillStyle = used ? COL[s.palette[val]] : "rgba(120,130,140,0.35)"; ctx.globalAlpha = used ? (bit ? 1 : 0.4) : 1; ctx.fillRect(xx, yy, bw + 2, 18); ctx.globalAlpha = 1; } });
    tag(g, "bright = bit 1, dim = bit 0 (at 4 bits no bit is unused)", wx, 270, { size: 10, maxW: 230 });
    const used = Math.ceil(4096 / per) * 8 + s.palette.length * 2; tag(g, "this section: about " + used + " bytes, against 8192 for 16-bit ids", wx, 292, { size: 10, maxW: 230 });
    vignette(g, 0.3); tag(g, "palette compression: small local ids, packed bits", 16, 22, { maxW: 420 }); tag(g, "top-down view of the section", gx, gy + 16 * cs + 16, { size: 10, maxW: 210 }); } });
