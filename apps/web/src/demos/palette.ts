import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// Palette compression for one 16 x 16 x 16 chunk section (4096 blocks), following prismarine-chunk's
// PaletteContainer.js (MIT): a section of one block type stores just that id; adding a second type switches to a
// local palette with at least 4 bits per entry; the entry width grows whenever the palette outgrows it; past 8 bits
// the section switches to storing global ids directly. Entries never straddle two 64-bit words, so some bits are
// left unused at the end of each word. Here blocks are painted in over time and the grid shows all 4096 entries.
export const neededBits = (v: number) => 32 - Math.clz32(v);
export interface Sec { mode: "single" | "indirect" | "direct"; bits: number; palette: number[]; data: Uint16Array }
export function makeSec(v = 0): Sec { return { mode: "single", bits: 0, palette: [v], data: new Uint16Array(4096) }; }
export function setBlock(s: Sec, i: number, v: number, globalBits = 15) {
  if (s.mode === "direct") { s.data[i] = v; return; }
  if (s.mode === "single") { if (v === s.palette[0]) return; s.mode = "indirect"; s.bits = 4; s.palette.push(v); s.data[i] = 1; return; }
  let pi = s.palette.indexOf(v); if (pi < 0) { pi = s.palette.length; s.palette.push(v); const nb = neededBits(pi);
    if (nb > s.bits) { if (nb <= 8) s.bits = nb; else { for (let j = 0; j < 4096; j++) s.data[j] = s.palette[s.data[j]]; s.mode = "direct"; s.bits = globalBits; s.data[i] = v; return; } } }
  s.data[i] = pi;
}
export const getBlock = (s: Sec, i: number) => (s.mode === "single" ? s.palette[0] : s.mode === "direct" ? s.data[i] : s.palette[s.data[i]]);
export const longs = (s: Sec) => (s.bits === 0 ? 0 : Math.ceil(4096 / Math.floor(64 / s.bits)));
export function painter(seed: number) { const s = makeSec(0); const r = rng(seed); let types = 1, e = 0;
  const put = (i: number, v: number) => { setBlock(s, i, v); };
  return { s, get edits() { return e; }, step(to: number) { for (; e < to; e++) { if (e % 6 === 0) types = Math.min(600, Math.floor(1 + Math.pow(e / 6, 1.32))); const v = Math.floor(r() * types) + 1; const x = Math.floor(r() * 16), y = Math.floor(r() * 16), z = Math.floor(r() * 16), rad = 1 + Math.floor(r() * 2);
    for (let dy = -rad; dy <= rad; dy++) for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) { const X = x + dx, Y = y + dy, Z = z + dz; if (X < 0 || Y < 0 || Z < 0 || X > 15 || Y > 15 || Z > 15) continue; put((Y * 16 + Z) * 16 + X, v); } } } }; }
const hsl = (h: number, sat: number, l: number): [number, number, number] => { const a = sat * Math.min(l, 1 - l); const f = (n: number) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; };
export default (el: HTMLElement, animated: boolean) => {
  const F = 360; let seed = 3; let pt = painter(seed); const pal = new Map<number, [number, number, number]>();
  const col = (v: number) => { let q = pal.get(v); if (!q) { q = v ? hsl((v * 137.508) % 360, 0.55, 0.52) : [22, 28, 36]; pal.set(v, q); } return q; };
  const off = document.createElement("canvas"); off.width = 64; off.height = 64; const octx = off.getContext("2d")!; const img = octx.createImageData(64, 64);
  const d: Demo = { frames: F, fps: 30, aspect: 0.86, caption: "A 4096-block chunk section being filled with more and more block types: the palette grows, the bits per block step up from 0 to 4 to 8, then the section switches to storing ids directly", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const edits = Math.floor(Math.pow(k / (F - 1), 1.15) * 1500); if (edits < pt.edits) pt = painter(seed); pt.step(edits); const s = pt.s;
      const g = Math.min(w - 20, h - 150), ox = 10, oy = 40; // 4096 entries as 64 x 64, in storage order
      for (let i = 0; i < 4096; i++) { const q = col(getBlock(s, i)); img.data[i * 4] = q[0]; img.data[i * 4 + 1] = q[1]; img.data[i * 4 + 2] = q[2]; img.data[i * 4 + 3] = 255; }
      octx.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(off, ox, oy, g, g); ctx.imageSmoothingEnabled = true;
      const ty = oy + g + 16, flat = 4096 * 2; const L = longs(s), bytes = L * 8 + (s.mode === "indirect" ? s.palette.length * 2 : s.mode === "single" ? 2 : 0);
      text(ctx, "mode: " + s.mode + "   palette: " + (s.mode === "direct" ? "none (global ids)" : s.palette.length + " types") + "   bits per block: " + s.bits, 10, ty, c.ink, 11);
      text(ctx, "64-bit words: " + L + (s.bits ? " (" + Math.floor(64 / s.bits) + " entries each, " + (64 - Math.floor(64 / s.bits) * s.bits) + " bits unused)" : ""), 10, ty + 16, c.mut, 10);
      text(ctx, "about " + bytes + " bytes vs " + flat + " for a flat 16-bit array (" + Math.round((100 * bytes) / flat) + "%)", 10, ty + 32, c.mut, 10);
      // bar: bits per block steps
      const bx = 10, bw = w - 20, by = ty + 46; ctx.fillStyle = c.line; ctx.fillRect(bx, by, bw, 10); ctx.fillStyle = s.mode === "direct" ? c.a2 : c.a1; ctx.fillRect(bx, by, (bw * s.bits) / 15, 10);
      for (const b of [4, 8, 15]) { ctx.fillStyle = c.ink; ctx.fillRect(bx + (bw * b) / 15 - 1, by - 3, 2, 16); text(ctx, b + " bits", bx + (bw * b) / 15, by + 26, c.mut, 9, b === 15 ? "right" : "center"); }
      text(ctx, "chunk section palette: 4096 blocks shown in storage order", 10, 16, c.ink, 11); text(ctx, edits + " brush strokes painted", 10, 30, c.mut, 10); },
    extra(bar, refresh) { btn(bar, "New world", () => { seed += 1; pt = painter(seed); refresh(); }); } };
  return run(el, d, animated);
};
