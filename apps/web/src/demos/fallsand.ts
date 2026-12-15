import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// Falling-sand rules after Sandspiel (crate/src/lib.rs and species.rs, MIT): in-place update with a per-cell clock stamp so a
// moved cell is not updated twice in a step. Sand: down, random diagonal, else swap with water below. Water: down, diagonal,
// else sideways by two cells if both are free or by one, keeping a preferred direction. Sources pour in; drag to draw walls.
const GW = 96, GH = 64, EMPTY = 0, SAND = 1, WATER = 2, WALL = 3;
export default (el: HTMLElement, animated: boolean) => {
  const sp = new Uint8Array(GW * GH), ra = new Uint8Array(GW * GH), clk = new Uint8Array(GW * GH); let gen = 0, r = rng(9), steps = 0, alt = true;
  const idx = (x: number, y: number) => y * GW + x;
  const get = (x: number, y: number) => (x < 0 || y < 0 || x >= GW || y >= GH ? WALL : sp[idx(x, y)]);
  const put = (x: number, y: number, s: number, a: number) => { if (x < 0 || y < 0 || x >= GW || y >= GH) return; const i = idx(x, y); sp[i] = s; ra[i] = a; clk[i] = (gen + 1) & 255; };
  const reset = () => { sp.fill(0); ra.fill(0); clk.fill(0); gen = 0; steps = 0; r = rng(9); for (let x = 20; x < 44; x++) sp[idx(x, 40 + Math.floor((x - 20) / 3))] = WALL; for (let x = 52; x < 80; x++) sp[idx(x, 48 - Math.floor((x - 52) / 4))] = WALL; for (let y = 52; y < GH; y++) { sp[idx(30, y)] = WALL; sp[idx(66, y)] = WALL; } };
  const step = () => { gen = (gen + 1) & 255; steps++; const flip = alt && steps % 2 === 0;
    for (let xx = 0; xx < GW; xx++) { const x = flip ? GW - 1 - xx : xx; for (let y = 0; y < GH; y++) { const i = idx(x, y); const s = sp[i]; if (s === EMPTY || s === WALL) continue; if (((clk[i] - gen) & 255) === 1) continue; const a = ra[i];
      const dx = r() < 0.5 ? -1 : 1;
      if (s === SAND) { const b = get(x, y + 1); if (b === EMPTY) { put(x, y, EMPTY, 0); put(x, y + 1, SAND, a); } else if (get(x + dx, y + 1) === EMPTY) { put(x, y, EMPTY, 0); put(x + dx, y + 1, SAND, a); } else if (b === WATER) { const wa = ra[idx(x, y + 1)]; put(x, y, WATER, wa); put(x, y + 1, SAND, a); } }
      else { if (get(x, y + 1) === EMPTY) { put(x, y, EMPTY, 0); put(x, y + 1, WATER, a); } else if (get(x + dx, y + 1) === EMPTY) { put(x, y, EMPTY, 0); put(x + dx, y + 1, WATER, a); } else if (get(x - dx, y + 1) === EMPTY) { put(x, y, EMPTY, 0); put(x - dx, y + 1, WATER, a); }
        else { const sd = a % 2 === 0 ? 1 : -1; if (get(x + sd, y) === EMPTY && get(x + 2 * sd, y) === EMPTY) { put(x, y, EMPTY, 0); put(x + 2 * sd, y, WATER, a); } else if (get(x + sd, y) === EMPTY) { put(x, y, EMPTY, 0); put(x + sd, y, WATER, a); } else { put(x, y, WATER, a + 1); } } } } }
    if (steps < 420) { if (steps % 2 === 0) { const x = 28 + Math.floor(r() * 5); if (get(x, 0) === EMPTY) put(x, 0, SAND, 100 + Math.floor(r() * 50)); } const x2 = 70 + Math.floor(r() * 4); if (get(x2, 0) === EMPTY) put(x2, 0, WATER, Math.floor(r() * 50)); } };
  reset(); const N = 600; let lw = GW, lh = GH; const off = document.createElement("canvas"); off.width = GW; off.height = GH; const octx = off.getContext("2d")!; const im = octx.createImageData(GW, GH);
  const d: Demo = { frames: N, fps: 30, aspect: GH / GW, caption: "A falling-sand grid run with Sandspiel's rules. Sand (yellow) falls, slides off diagonally and sinks through water; water (blue) falls and then spreads sideways one or two cells, keeping a direction. Each moved cell is stamped with the next clock value so it is not moved again in the same step. Drag to draw stone walls. The button switches alternating scan order on or off.",
    render(ctx, w, h, k) { const c = C(); lw = w; lh = h; if (k < steps) reset(); while (steps < k) step();
      for (let i = 0; i < GW * GH; i++) { const s = sp[i], v = ra[i] % 40; let col: number[] = [18, 24, 32]; if (s === SAND) col = [214 + (v >> 2), 180 + (v >> 1), 90]; else if (s === WATER) col = [50, 120 + (v >> 1), 230]; else if (s === WALL) col = [110, 116, 128]; im.data[i * 4] = col[0]; im.data[i * 4 + 1] = col[1]; im.data[i * 4 + 2] = col[2]; im.data[i * 4 + 3] = 255; }
      octx.putImageData(im, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(off, 0, 0, w, h); let n = 0; for (let i = 0; i < GW * GH; i++) if (sp[i] === SAND || sp[i] === WATER) n++;
      text(ctx, "step " + steps + "   moving cells " + n + "   scan " + (alt ? "alternating" : "fixed"), 8, 16, c.ink, 11); },
    pointer(x, y, kind) { if (kind === "up") return false; const gx = Math.floor((x / lw) * GW), gy = Math.floor((y / lh) * GH); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = gx + i, Y = gy + j; if (X >= 0 && Y >= 0 && X < GW && Y < GH) sp[idx(X, Y)] = WALL; } return true; },
    extra(bar, refresh) { const b = btn(bar, "Scan: alternating", () => { alt = !alt; b.textContent = "Scan: " + (alt ? "alternating" : "fixed"); refresh(); }); } };
  return run(el, d, animated);
};
