import { define, backdrop, tag, vignette, pal } from "../../../packages/visuals/src/kit.ts";
// Constraint graph colouring following Box2D v3 constraint_graph.c (MIT): a 14-row pyramid of boxes on static ground.
// Contacts are added row by row; a contact between two boxes takes the first of colours 0..19 whose body bitset holds
// neither box, a box-ground contact takes the first colour from 22 down whose bitset lacks that box (static bodies are
// never marked), and colour 23 is the overflow. Every contact is drawn as a bar in its colour, with the count per colour.
type Ct = { a: number; b: number; x: number; y: number; vert: boolean };
type S = { boxes: { x: number; y: number }[]; cts: Ct[]; col: number[] };
const ROWS = 14;
export default define<S>({ domain: "physics", seed: 3, params: { rows: ROWS, colours: 24 }, illustrative: false, animated: false,
  alt: "A wide pyramid of 105 boxes, 14 rows high, on a ground line. Every contact, between two boxes side by side, between a box and the two boxes below it, and between the bottom row and the ground, is a short bar in one of a handful of bright colours. Within one colour no box touches two bars. A legend on the right lists each colour used and how many contacts it holds.",
  setup: () => { const boxes: S["boxes"] = []; const id = (r: number, i: number) => { let n = 0; for (let k = 0; k < r; k++) n += ROWS - k; return n + i + 1; };
    for (let r = 0; r < ROWS; r++) for (let i = 0; i < ROWS - r; i++) boxes.push({ x: i + r * 0.5, y: r });
    const cts: Ct[] = []; for (let r = 0; r < ROWS; r++) for (let i = 0; i < ROWS - r; i++) { const me = id(r, i), b = boxes[me - 1];
      if (r === 0) cts.push({ a: me, b: 0, x: b.x + 0.5, y: 0, vert: false }); if (i + 1 < ROWS - r) cts.push({ a: me, b: id(r, i + 1), x: b.x + 1, y: r + 0.5, vert: true });
      if (r > 0) { cts.push({ a: me, b: id(r - 1, i), x: b.x + 0.25, y: r, vert: false }); cts.push({ a: me, b: id(r - 1, i + 1), x: b.x + 0.75, y: r, vert: false }); } }
    const dyn = 20, ovf = 23; const sets: Set<number>[] = Array.from({ length: ovf }, () => new Set());
    const col = cts.map(({ a, b }) => { if (b !== 0) { for (let i = 0; i < dyn; i++) { if (sets[i].has(a) || sets[i].has(b)) continue; sets[i].add(a); sets[i].add(b); return i; } return ovf; } for (let i = ovf - 1; i >= 1; i--) { if (sets[i].has(a)) continue; sets[i].add(a); return i; } return ovf; });
    return { boxes, cts, col }; },
  draw(g, s) { backdrop(g, "physics", true); const p = pal("physics"); const { ctx } = g; const sz = 30, ox = 22, gy = 330; const X = (x: number) => ox + x * sz, Y = (y: number) => gy - y * sz * 0.62;
    const used = [...new Set(s.col)].sort((a, b) => a - b); const colours = ["#5cc8ff", "#ffb454", "#9a7cff", "#5fd38a", "#ff6b8b", "#e6e36b", "#6be0e0", "#e09b6b", "#c08bff", "#9be06b"]; const cc = (c: number) => colours[used.indexOf(c) % colours.length];
    ctx.strokeStyle = "rgba(234,241,248,0.6)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, gy); ctx.lineTo(450, gy); ctx.stroke();
    ctx.strokeStyle = "rgba(234,241,248,0.18)"; ctx.lineWidth = 1; for (const b of s.boxes) ctx.strokeRect(X(b.x) + 1, Y(b.y + 1) + 1, sz - 2, sz * 0.62 - 2);
    s.cts.forEach((t, i) => { ctx.strokeStyle = cc(s.col[i]); ctx.lineWidth = 3; ctx.beginPath(); if (t.vert) { ctx.moveTo(X(t.x), Y(t.y) - 5); ctx.lineTo(X(t.x), Y(t.y) + 5); } else { ctx.moveTo(X(t.x) - 6, Y(t.y)); ctx.lineTo(X(t.x) + 6, Y(t.y)); } ctx.stroke(); });
    used.forEach((c, i) => { const n = s.col.filter((v) => v === c).length; ctx.fillStyle = cc(c); ctx.fillRect(470, 52 + i * 24, 18, 8); tag(g, "colour " + c + ": " + n, 494, 56 + i * 24, { size: 10, maxW: 140 }); });
    tag(g, s.cts.length + " contacts in " + used.length + " colours", 470, 52 + used.length * 24 + 6, { size: 10, maxW: 160, color: p.glow });
    vignette(g, 0.12); tag(g, "Graph colouring: no box appears twice within a colour, so each colour solves in parallel", 16, 16, { maxW: 600, color: p.glow }); } });
