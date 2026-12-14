import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng } from "../../../packages/visuals/src/kit.ts";
// Dirty-bit replication, computed for real: one networked object with 6 components (transform, health, ammo, name,
// team, animation) over 24 server ticks of scripted gameplay writes. Each tick the component mask and per-field masks
// are built from the writes, written as Mirror-style variable-length integers plus the dirty values, and the byte
// count is compared with a full snapshot. Writes of an unchanged value do not set a bit.
const COMP = [["transform", 3, 4], ["health", 1, 2], ["ammo", 1, 1], ["name", 1, 12], ["team", 1, 1], ["anim", 2, 2]] as const;
const varint = (v: number) => (v <= 240 ? 1 : v <= 2287 ? 2 : v <= 67823 ? 3 : 5);
export default define<{ rows: { mask: number; bytes: number; dirty: boolean[][] }[]; full: number }>({ domain: "networking", seed: 3, params: { components: 6, ticks: 24, encoding: "varint masks + dirty fields" }, illustrative: false, animated: true, seconds: 10, stillAt: 0.98,
  alt: "A table with one row per server tick and one column group per component of a player object: transform, health, ammo, name, team and animation. Small cells light up when a field was changed that tick; the transform lights up most ticks, health and ammo occasionally, the name only once. At the right of each row a bar shows the bytes actually sent, next to a faint full-length bar for a full snapshot, and the component mask is printed in binary.",
  setup(rand) { const state = COMP.map(([, n]) => new Array(n).fill(0)); const full = 1 + COMP.reduce((s, [, n, b]) => s + 1 + n * b, 0); const rows: { mask: number; bytes: number; dirty: boolean[][] }[] = [];
    for (let t = 0; t < 24; t++) { const dirty = COMP.map(([, n]) => new Array(n).fill(false)); const write = (c: number, f: number, v: number) => { if (state[c][f] !== v) { state[c][f] = v; dirty[c][f] = true; } };
      if (t % 4 !== 3) { write(0, 0, t); write(0, 2, (t * 3) % 7); } if (t % 6 === 2) write(0, 1, t); if (t === 5 || t === 14 || t === 15) write(1, 0, 100 - t * 3); if (t % 5 === 1) write(2, 0, 30 - t); write(4, 0, 1); if (t === 11) write(3, 0, 7); if (t % 8 === 0) write(5, (t / 8) % 2, t);
      let mask = 0, bytes = 0; dirty.forEach((d, c) => { if (d.some(Boolean)) { mask |= 1 << c; const fm = d.reduce((m, x, i) => m | ((x ? 1 : 0) << i), 0); bytes += varint(fm); d.forEach((x) => { if (x) bytes += COMP[c][2]; }); } }); bytes += varint(mask); rows.push({ mask, bytes, dirty }); }
    return { rows, full }; },
  draw(g, S) { backdrop(g, "networking", false); const { ctx } = g; const p = pal("networking"); const n = Math.min(24, Math.ceil(clamp(g.t / 0.9) * 24)); const y0 = 66, rh = 11.4; let x = 80; const cx: number[] = [];
    COMP.forEach(([name, nf]) => { cx.push(x); tag(g, name, x, 46, { size: 9, maxW: 70 }); x += nf * 14 + 22; });
    let tot = 0; for (let t = 0; t < n; t++) { const r = S.rows[t]; const y = y0 + t * rh; ctx.fillStyle = "#8aa0bf"; ctx.font = "8px ui-monospace, monospace"; ctx.fillText("t" + t, 52, y + 8);
      COMP.forEach(([, nf], c) => { for (let f = 0; f < nf; f++) { ctx.fillStyle = r.dirty[c][f] ? p.glow : "#ffffff14"; ctx.fillRect(cx[c] + f * 14, y, 12, rh - 2); } });
      ctx.fillStyle = "#ffffff18"; ctx.fillRect(420, y, S.full * 3.2, rh - 2); ctx.fillStyle = "#facc15"; ctx.fillRect(420, y, r.bytes * 3.2, rh - 2); ctx.fillStyle = "#e8eef7"; ctx.fillText(r.mask.toString(2).padStart(6, "0") + "  " + r.bytes + " B", 420 + S.full * 3.2 + 6, y + 8); tot += r.bytes; }
    tag(g, "bytes sent vs full snapshot (" + S.full + " B)", 420, 46, { size: 9, maxW: 200 }); tag(g, "total after " + n + " ticks: " + tot + " B vs " + n * S.full + " B", 320, 350, { align: "center", size: 10, maxW: 420 }); tag(g, "lit cell = field written with a new value that tick", 18, 22, { size: 10, maxW: 300 }); } });
