import { define, backdrop, vignette, tag, pal, clamp, mix, ease, rrect, dot, glowLine, W, H } from "../../../packages/visuals/src/kit.ts";
// A two-level bin allocator in the OffsetAllocator style, run for real: sizes map to 256 float-like bins (3 mantissa bits),
// allocation rounds the request up to a bin and takes the first non-empty bin at or above it via bitmask search, splitting off the
// remainder; frees merge with free neighbours. Each row is the buffer after another batch of random allocs and frees.
const SIZE = 1 << 16;
function binUp(n: number) { if (n < 8) return n; const hb = 31 - Math.clz32(n), ms = hb - 3; let e = ms + 1, m = (n >>> ms) & 7; if ((n & ((1 << ms) - 1)) !== 0) { m++; if (m === 8) { m = 0; e++; } } return (e << 3) | m; }
function binDown(n: number) { if (n < 8) return n; const hb = 31 - Math.clz32(n), ms = hb - 3; return ((ms + 1) << 3) | ((n >>> ms) & 7); }
type Node = { off: number; size: number; used: boolean; id: number };
export default define({ domain: "engine", seed: 21, params: { bufferBytes: SIZE, mantissaBits: 3, batches: 16 }, illustrative: true, animated: true, seconds: 8, stillAt: 1,
  alt: "Sixteen horizontal strips, each the same 64 KB buffer after another batch of random allocations and frees. Coloured blocks are live allocations, dark gaps are free ranges that merge back together as neighbours are freed. A bar at the bottom shows which of the size bins currently hold a free block, as the allocator's bitmask sees them.",
  setup(R) {
    let nodes: Node[] = [{ off: 0, size: SIZE, used: false, id: 0 }]; let nid = 1; const rows: Node[][] = []; const masks: number[][] = [];
    const alloc = (n: number) => { const want = binUp(n); let best = -1, bb = 1e9; nodes.forEach((x, i) => { if (!x.used) { const b = binDown(x.size); if (b >= want && b < bb) { bb = b; best = i; } } }); if (best < 0) return; const x = nodes[best]; const rest = x.size - n; x.used = true; x.size = n; x.id = nid++; if (rest > 0) nodes.splice(best + 1, 0, { off: x.off + n, size: rest, used: false, id: 0 }); };
    const free = (i: number) => { nodes[i].used = false; if (nodes[i + 1] && !nodes[i + 1].used) { nodes[i].size += nodes[i + 1].size; nodes.splice(i + 1, 1); } if (nodes[i - 1] && !nodes[i - 1].used) { nodes[i - 1].size += nodes[i].size; nodes.splice(i, 1); } };
    for (let b = 0; b < 16; b++) { for (let k = 0; k < 14; k++) alloc(64 + Math.floor(R() ** 3 * 6000)); const used = nodes.map((x, i) => x.used ? i : -1).filter((i) => i >= 0); for (let k = 0; k < 7 && used.length; k++) { const j = Math.floor(R() * nodes.length); if (nodes[j]?.used) free(j); }
      rows.push(nodes.map((x) => ({ ...x }))); const m = new Array(128).fill(0); for (const x of nodes) if (!x.used) m[Math.min(127, binDown(x.size) >> 1)] = 1; masks.push(m); }
    return { rows, masks };
  },
  draw(g, s) {
    backdrop(g, "engine"); const { ctx } = g; const p = pal("engine"); const shown = g.still ? 16 : Math.max(1, Math.ceil(ease(clamp(g.t / 0.85)) * 16));
    const x0 = 20, x1 = 620, sx = (o: number) => x0 + (o / SIZE) * (x1 - x0);
    tag(g, "64 KB buffer after each batch of allocations and frees", 20, 20, { color: p.glow, maxW: 400 });
    for (let r = 0; r < shown; r++) { const y = 38 + r * 16; for (const n of s.rows[r]) { if (n.used) { const hue = (n.id * 47) % 360; ctx.fillStyle = "hsl(" + hue + ",55%," + (r === shown - 1 ? 62 : 48) + "%)"; ctx.fillRect(sx(n.off) + 0.5, y, Math.max(1, sx(n.off + n.size) - sx(n.off) - 1), 12); } else { ctx.fillStyle = "rgba(255,255,255,.05)"; ctx.fillRect(sx(n.off), y, sx(n.off + n.size) - sx(n.off), 12); } } }
    const m = s.masks[shown - 1]; const by = 310; tag(g, "size bins holding a free block (bitmask)", 20, by - 12, { size: 9 });
    m.forEach((v: number, i: number) => { ctx.fillStyle = v ? p.glow : "rgba(255,255,255,.08)"; ctx.fillRect(x0 + i * 4.7, by, 3.6, 18); });
    tag(g, "small", 20, 344, { size: 9 }); tag(g, "large", 620, 344, { size: 9, align: "right" }); vignette(g, 0.3);
  } });
