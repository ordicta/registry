import { define, backdrop, tag, vignette, pal, rrect, W } from "../../../packages/visuals/src/kit.ts";
// Bit packing as in the serialize library: a writer keeps a 64-bit scratch and stores a 32-bit word whenever 32 or more
// bits are waiting; integers are written as value - min in bits_required(min, max) bits; floats are quantised over a
// range at a resolution; increasing ids are written relative to the previous one with tiered flags. A snapshot of 12
// players (sorted ids, alive flag, weapon 0..15, health 0..100, x and y in -50..50 at 0.05) is packed for real and then
// read back with the matching reader; the picture shows the packed words, coloured by field, against the same data as
// 32-bit ints and floats with a byte for the flag.
export const bitsRequired = (min: number, max: number) => (min === max ? 0 : 32 - Math.clz32((max - min) >>> 0));
export class BitWriter { words: number[] = []; scratch = 0n; bits = 0; total = 0; log: [number, number, number][] = [];
  write(v: number, n: number, tagId = 0) { this.log.push([this.total, n, tagId]); this.scratch |= BigInt(v >>> 0) << BigInt(this.bits); this.bits += n; this.total += n; if (this.bits >= 32) { this.words.push(Number(this.scratch & 0xffffffffn)); this.scratch >>= 32n; this.bits -= 32; } }
  flush() { if (this.bits) { this.words.push(Number(this.scratch & 0xffffffffn)); this.scratch = 0n; this.bits = 0; } } }
export class BitReader { i = 0; scratch = 0n; bits = 0; read = 0; constructor(public words: number[], public total: number) {}
  get(n: number) { if (this.read + n > this.total) throw new Error("read past end"); this.read += n; if (this.bits < n) { this.scratch |= BigInt(this.words[this.i++] >>> 0) << BigInt(this.bits); this.bits += 32; } const v = Number(this.scratch & ((1n << BigInt(n)) - 1n)); this.scratch >>= BigInt(n); this.bits -= n; return v; } }
const tiers: [number, number][] = [[2, 6], [7, 23], [24, 280], [281, 4377], [4378, 69914]];
export function writeRelative(w: BitWriter, prev: number, cur: number, t: number) { const d = cur - prev; w.write(d === 1 ? 1 : 0, 1, t); if (d === 1) return; for (const [a, b] of tiers) { const fits = d <= b; w.write(fits ? 1 : 0, 1, t); if (fits) { w.write(d - a, bitsRequired(a, b), t); return; } } w.write(cur, 32, t); }
export function readRelative(r: BitReader, prev: number) { if (r.get(1)) return prev + 1; for (const [a, b] of tiers) if (r.get(1)) return prev + a + r.get(bitsRequired(a, b)); return r.get(32); }
const qf = (v: number, min: number, max: number, res: number) => { const m = Math.ceil((max - min) / res); return { bits: bitsRequired(0, m), i: Math.floor(Math.min(1, Math.max(0, (v - min) / (max - min))) * m + 0.5), m }; };
export default define<{ w: BitWriter; naive: number; ok: boolean }>({ domain: "networking", seed: 21, params: { players: 12, weapon: "0..15", health: "0..100", position: "-50..50 @0.05" }, illustrative: true, animated: false,
  alt: "A grid of small coloured cells, one per bit, showing a packed snapshot of twelve players: short runs for each player's id step, alive flag, weapon, health and x and y position, fitting into a little over twenty 32-bit words, drawn above a much longer grey bar for the same data stored as plain bytes and 32-bit values. Labels give both sizes and confirm the data read back unchanged.",
  setup: (rand) => { const w = new BitWriter(); const players: number[][] = []; let id = 0; for (let k = 0; k < 12; k++) { id += 1 + (rand() < 0.6 ? 0 : Math.floor(rand() * 30)); players.push([id, rand() < 0.85 ? 1 : 0, Math.floor(rand() * 16), Math.floor(rand() * 101), -50 + rand() * 100, -50 + rand() * 100]); }
    let prev = 0; for (const [pid, alive, wep, hp, x, y] of players) { writeRelative(w, prev, pid, 0); prev = pid; w.write(alive, 1, 1); w.write(wep, bitsRequired(0, 15), 2); w.write(hp, bitsRequired(0, 100), 3); const qx = qf(x, -50, 50, 0.05), qy = qf(y, -50, 50, 0.05); w.write(qx.i, qx.bits, 4); w.write(qy.i, qy.bits, 4); }
    const total = w.total; w.flush(); const r = new BitReader(w.words, total); let ok = true; prev = 0;
    for (const [pid, alive, wep, hp, x, y] of players) { const g = readRelative(r, prev); prev = g; const a = r.get(1), wp = r.get(4), h = r.get(7); const m = qf(0, -50, 50, 0.05).m, bx = r.get(qf(0, -50, 50, 0.05).bits), by = r.get(qf(0, -50, 50, 0.05).bits); const rx = (bx / m) * 100 - 50, ry = (by / m) * 100 - 50; if (g !== pid || a !== alive || wp !== wep || h !== hp || Math.abs(rx - x) > 0.026 || Math.abs(ry - y) > 0.026) ok = false; }
    return { w, naive: 12 * (4 + 1 + 4 + 4 + 4 + 4) * 8, ok }; },
  draw(g, s) { backdrop(g, "networking"); const p = pal("networking"); const { ctx } = g; const cols = [p.glow, "#e8eef4", p.b, p.a, "#9a7cff"]; const names = ["id step", "alive", "weapon", "health", "x, y"];
    const cs = 12, perRow = 48, x0 = (W - perRow * cs) / 2, y0 = 66; const tagOf = new Int8Array(s.w.total); for (const [st, n, t] of s.w.log) for (let k = 0; k < n; k++) tagOf[st + k] = t;
    for (let b = 0; b < s.w.total; b++) { const r = Math.floor(b / perRow), c = b % perRow; const word = s.w.words[b >> 5]; const bit = (word >>> (b & 31)) & 1; ctx.fillStyle = cols[tagOf[b]]; ctx.globalAlpha = bit ? 0.95 : 0.35; ctx.fillRect(x0 + c * cs, y0 + r * cs, cs - 1.5, cs - 1.5); }
    ctx.globalAlpha = 1; const rows = Math.ceil(s.w.total / perRow); 
    const yb = y0 + rows * cs + 34; const scale = (W - 2 * x0) / s.naive; ctx.fillStyle = "rgba(255,255,255,0.14)"; rrect(ctx, x0, yb, s.naive * scale, 14, 4); ctx.fill(); ctx.fillStyle = p.a; rrect(ctx, x0, yb + 22, s.w.words.length * 32 * scale, 14, 4); ctx.fill();
    tag(g, "plain: " + s.naive + " bits (int32, byte, int32, int32, float32, float32 per player)", x0, yb - 12, { size: 9, maxW: W - 2 * x0 });
    tag(g, "packed: " + s.w.total + " bits in " + s.w.words.length + " words" + (s.ok ? ", read back unchanged" : ", READ MISMATCH"), x0, yb + 50, { size: 9, color: p.glow, maxW: W - 2 * x0 });
    names.forEach((n, i) => { ctx.fillStyle = cols[i]; ctx.fillRect(x0 + i * 112, 340 - 5, 10, 10); tag(g, n, x0 + i * 112 + 14, 340, { size: 9, maxW: 96, bg: "rgba(0,0,0,0)" }); });
    vignette(g, 0.15); tag(g, "Bit packing: 12 players, each field in only the bits its range needs (bright = 1)", 16, 16, { maxW: W - 32, color: p.glow }); } });
