import { run, C, text, slider, type Demo } from "./kit.ts";
// Constraint graph colouring following Box2D v3 constraint_graph.c (MIT): 24 colours, the last is overflow; a contact
// between two dynamic bodies takes the first colour from 0 to 19 whose body bitset holds neither body; a contact with
// static ground scans from colour 22 down and tests only the dynamic body. Contacts of a pyramid are added one by one;
// the bitset rows show which bodies each colour already holds.
type B = { x: number; y: number }; type Ct = { a: number; b: number; px: number; py: number; vert: boolean };
export function pyramid(rows: number) { const boxes: B[] = []; for (let r = 0; r < rows; r++) for (let i = 0; i < rows - r; i++) boxes.push({ x: i + r * 0.5, y: r });
  const id = (r: number, i: number) => { let n = 0; for (let k = 0; k < r; k++) n += rows - k; return n + i + 1; }; const cts: Ct[] = [];
  for (let r = 0; r < rows; r++) for (let i = 0; i < rows - r; i++) { const me = id(r, i), bx = boxes[me - 1];
    if (r === 0) cts.push({ a: me, b: 0, px: bx.x + 0.5, py: 0, vert: false });
    if (i + 1 < rows - r) cts.push({ a: me, b: id(r, i + 1), px: bx.x + 1, py: r + 0.5, vert: true });
    if (r > 0) { cts.push({ a: me, b: id(r - 1, i), px: bx.x + 0.25, py: r, vert: false }); cts.push({ a: me, b: id(r - 1, i + 1), px: bx.x + 0.75, py: r, vert: false }); } }
  return { boxes, cts }; }
export function colourAll(cts: Ct[], count = 24) { const dyn = count - 4, ovf = count - 1; const sets: Set<number>[] = Array.from({ length: ovf }, () => new Set());
  return cts.map(({ a, b }) => { if (b !== 0) { for (let i = 0; i < dyn; i++) { if (sets[i].has(a) || sets[i].has(b)) continue; sets[i].add(a); sets[i].add(b); return i; } return ovf; }
    for (let i = ovf - 1; i >= 1; i--) { if (sets[i].has(a)) continue; sets[i].add(a); return i; } return ovf; }); }
export default (el: HTMLElement, animated: boolean) => {
  let rows = 4; let P = pyramid(rows), col = colourAll(P.cts); const per = 6; const frames = () => (P.cts.length + 6) * per;
  const d: Demo = { frames: frames(), fps: 30, aspect: 0.8, caption: "Graph colouring: the contacts of a box pyramid on static ground are added one at a time. Each takes the first colour whose bitset (a row below) does not already hold one of its dynamic bodies; ground contacts search from colour 22 down. Within one colour no box appears twice, so all of that colour's contacts can be solved at once. The slider sets the number of rows.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const shown = Math.min(P.cts.length, Math.floor(k / per));
      const used = [...new Set(col)].sort((a, b) => a - b); const pal = [c.a1, c.a2, c.a3, "#5fd38a", "#ff6b8b", "#c9d36b", "#6bd3d3", "#d39b6b"]; const cc = (ci: number) => pal[used.indexOf(ci) % pal.length];
      const top = 24, ph = h * 0.5; const s = Math.min((w - 24) / rows, (ph - 10) / rows); const ox = (w - s * rows) / 2, gy = top + ph;
      const X = (x: number) => ox + x * s, Y = (y: number) => gy - y * s;
      ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(8, gy); ctx.lineTo(w - 8, gy); ctx.stroke();
      P.boxes.forEach((b, i) => { ctx.strokeStyle = c.line; ctx.lineWidth = 1.2; ctx.strokeRect(X(b.x) + 1, Y(b.y + 1) + 1, s - 2, s - 2); if (s > 26) text(ctx, String(i + 1), X(b.x + 0.5), Y(b.y + 0.5) + 4, c.mut, 10, "center"); });
      for (let i = 0; i < shown; i++) { const t = P.cts[i]; ctx.strokeStyle = cc(col[i]); ctx.lineWidth = i === shown - 1 ? 6 : 4; const L = s * 0.18; ctx.beginPath(); if (t.vert) { ctx.moveTo(X(t.px), Y(t.py) - L); ctx.lineTo(X(t.px), Y(t.py) + L); } else { ctx.moveTo(X(t.px) - L, Y(t.py)); ctx.lineTo(X(t.px) + L, Y(t.py)); } ctx.stroke(); }
      // bitset rows for the colours used so far
      const nb = P.boxes.length; const by = gy + 14, rowH = Math.max(10, Math.min(16, (h - by - 22) / Math.max(1, used.length))); const cw = Math.min(14, (w - 90) / nb);
      used.forEach((ci, r) => { const y = by + r * rowH; text(ctx, "colour " + ci, 8, y + rowH * 0.75, cc(ci), 10); for (let b = 1; b <= nb; b++) { let on = false; for (let i = 0; i < shown; i++) if (col[i] === ci && (P.cts[i].a === b || P.cts[i].b === b)) on = true; ctx.fillStyle = on ? cc(ci) : c.line; ctx.fillRect(70 + (b - 1) * cw, y + 2, cw - 2, rowH - 4); } });
      const cur = shown > 0 ? P.cts[shown - 1] : null; text(ctx, cur ? "contact " + shown + "/" + P.cts.length + ": box " + cur.a + " - " + (cur.b === 0 ? "ground" : "box " + cur.b) + " -> colour " + col[shown - 1] : "contacts: " + P.cts.length + ", colours: " + used.length, 8, 16, c.ink, 12); },
    extra(bar, refresh) { slider(bar, "rows", 2, 7, 1, rows, (v) => { rows = v; P = pyramid(rows); col = colourAll(P.cts); d.frames = frames(); refresh(); }); } };
  return run(el, d, animated);
};
