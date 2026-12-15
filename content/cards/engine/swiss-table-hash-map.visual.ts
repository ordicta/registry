import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Swiss table after Abseil raw_hash_set (Apache-2.0): 256 slots filled with 224 keys (7/8 load) using a 7-bit tag per slot, 16-byte windows and
// triangular probing (+16, +32, ...). Top: the control bytes as a 16-wide strip per row, coloured by tag, empty slots dark. Bottom: a histogram of how
// many windows each lookup loaded and how many full-key comparisons it made, measured by looking up every stored key.
type S = { ctrl: Int16Array; windows: number[]; cmps: number[] };
const CAP = 256, W16 = 16;
const mix = (x: number) => { x = Math.imul(x ^ (x >>> 16), 0x7feb352d); x = Math.imul(x ^ (x >>> 15), 0x846ca68b); return (x ^ (x >>> 16)) >>> 0; };
export default define<S>({ domain: "engine", seed: 4, params: { capacity: CAP, entries: 224, group: W16 }, illustrative: true, animated: false,
  alt: "Top, sixteen rows of sixteen small squares, one per slot of a 256-slot table: most are coloured by their 7-bit tag in a spread of hues and about one in eight is dark for empty. Bottom left, a bar chart of how many 16-slot windows each lookup loaded: almost all lookups load one window and a few load two or three. Bottom right, a bar chart of full key comparisons per lookup: nearly all lookups compare exactly one key, the one they were looking for, with a small sliver comparing two.",
  setup: (rand) => { const ctrl = new Int16Array(CAP).fill(-128); const keys = new Int32Array(CAP).fill(-1); const stored: number[] = [];
    for (let n = 0; n < 224; n++) { const key = 1 + Math.floor(rand() * 2e9); const h = mix(key); let off = (h >>> 7) % CAP, step = W16; let placed = false; for (let p = 0; p < 32 && !placed; p++) { for (let i = 0; i < W16; i++) { const s = (off + i) % CAP; if (ctrl[s] === -128) { ctrl[s] = h & 0x7f; keys[s] = key; placed = true; break; } } off = (off + step) % CAP; step = Math.min(step + W16, CAP - W16); } stored.push(key); }
    const windows = [0, 0, 0, 0, 0, 0], cmps = [0, 0, 0, 0];
    for (const key of stored) { const h = mix(key); let off = (h >>> 7) % CAP, step = W16, wn = 0, cn = 0, done = false; while (!done && wn < 32) { wn++; for (let i = 0; i < W16; i++) { const s = (off + i) % CAP; if (ctrl[s] === (h & 0x7f)) { cn++; if (keys[s] === key) { done = true; break; } } } off = (off + step) % CAP; step = Math.min(step + W16, CAP - W16); } windows[Math.min(5, wn)]++; cmps[Math.min(3, cn)]++; }
    return { ctrl, windows, cmps }; },
  draw(g, s) { backdrop(g, "engine", false); const p = pal("engine"); const { ctx } = g; const cs = 10.5, x0 = 236, y0 = 32;
    for (let i = 0; i < CAP; i++) { const v = s.ctrl[i]; const x = x0 + (i % W16) * cs, y = y0 + Math.floor(i / W16) * cs; ctx.fillStyle = v < 0 ? "#0b1016" : "hsl(" + ((v * 2.83) % 360) + ",55%,55%)"; ctx.fillRect(x, y, cs - 1.5, cs - 1.5); }
    tag(g, "256 control bytes, 224 full", x0 + 84, y0 + 16 * cs + 12, { size: 9, align: "center" });
    const bars = (vals: number[], labels: string[], bx: number, by: number, title: string) => { const mx = Math.max(...vals); const bw = 34; vals.forEach((v, i) => { const hh = (v / mx) * 90; ctx.fillStyle = p.glow; ctx.globalAlpha = 0.85; ctx.fillRect(bx + i * (bw + 6), by - hh, bw, hh); ctx.globalAlpha = 1; tag(g, labels[i], bx + i * (bw + 6) + bw / 2, by + 12, { size: 8, align: "center" }); tag(g, String(v), bx + i * (bw + 6) + bw / 2, by - hh - 10, { size: 8, align: "center" }); }); tag(g, title, bx, by + 30, { size: 9 }); };
    bars(s.windows.slice(1, 5), ["1", "2", "3", "4+"], 24, 300, "windows loaded per lookup");
    bars(s.cmps.slice(1, 4), ["1", "2", "3+"], 470, 300, "key comparisons per lookup");
    vignette(g, 0.12); tag(g, "Swiss table at 7/8 load: one window, one comparison", 16, 18, { maxW: 210, color: p.glow }); } });
