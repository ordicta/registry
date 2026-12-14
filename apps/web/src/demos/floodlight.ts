import { run, C, text, btn, type Demo } from "./kit.ts";
// Flood-fill block lighting on a side-on slice of a block world, ported from Craft's light_fill: from each lamp,
// write the level into the cell and recurse into the neighbours with one level less, stopping at walls, at the edge,
// and wherever a cell already holds as much light. The map is rebuilt from zero every frame from all lamps, as Craft
// rebuilds a chunk's light array; one lamp walks through the rooms. Counts compare Craft's depth-first fill (calls,
// writes) with a breadth-first fill that gives the same levels. Tap a cell to add or remove a wall.
export function lightFill(W: number, H: number, opaque: Uint8Array, light: Uint8Array, x: number, y: number, w: number, force: boolean, st: { calls: number; writes: number }): void {
  st.calls++; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; if (light[i] >= w) return; if (!force && opaque[i]) return; light[i] = w--; st.writes++;
  lightFill(W, H, opaque, light, x - 1, y, w, false, st); lightFill(W, H, opaque, light, x + 1, y, w, false, st); lightFill(W, H, opaque, light, x, y - 1, w, false, st); lightFill(W, H, opaque, light, x, y + 1, w, false, st);
}
export function bfsFill(W: number, H: number, opaque: Uint8Array, light: Uint8Array, x: number, y: number, w: number, st: { calls: number; writes: number }) {
  const q: number[] = []; const i0 = y * W + x; if (light[i0] < w) { light[i0] = w; st.writes++; q.push(i0); }
  for (let h = 0; h < q.length; h++) { const i = q[h], v = light[i] - 1; if (v <= 0) continue; const cx = i % W, cy = (i / W) | 0;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const X = cx + dx, Y = cy + dy; st.calls++; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (opaque[j] || light[j] >= v) continue; light[j] = v; st.writes++; q.push(j); } }
}
export default (el: HTMLElement, animated: boolean) => {
  const W = 32, H = 20; const opaque = new Uint8Array(W * H); const light = new Uint8Array(W * H), light2 = new Uint8Array(W * H);
  const wall = (x0: number, y0: number, x1: number, y1: number) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) opaque[y * W + x] = 1; };
  const build = () => { opaque.fill(0); wall(0, 0, W - 1, 0); wall(0, H - 1, W - 1, H - 1); wall(0, 0, 0, H - 1); wall(W - 1, 0, W - 1, H - 1); wall(10, 1, 10, 12); wall(21, 7, 21, H - 2); wall(1, 9, 6, 9); wall(14, 12, 20, 12); wall(22, 6, 28, 6); };
  build(); const lamps: [number, number, number][] = [[4, 4, 12], [27, 15, 13]]; let numbers = true, smoothOn = false; const F = 600; let view = { ox: 0, oy: 0, s: 1 };
  const route: [number, number][] = [[3, 15], [8, 15], [15, 16], [19, 15], [13, 14], [12, 4], [18, 3], [25, 3], [29, 3], [25, 3], [16, 4], [12, 10], [12, 14], [6, 15]];
  const walker = (k: number): [number, number] => { const t = (k / F) * (route.length - 1); const i = Math.floor(t), f = t - i; const a = route[i], b = route[Math.min(route.length - 1, i + 1)]; return [Math.round(a[0] + (b[0] - a[0]) * f), Math.round(a[1] + (b[1] - a[1]) * f)]; };
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const cx2 = cv.getContext("2d")!; const img = cx2.createImageData(W, H);
  const d: Demo = { frames: F, fps: 30, aspect: 0.74, caption: "Block light flood-filled from lamps through a side-on slice of rooms: each step out loses one level, walls stop it, and light bends round corners through gaps", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = Math.min((w - 16) / W, (h - 64) / H), ox = (w - s * W) / 2, oy = 24; view = { ox, oy, s };
      const [px, py] = walker(k); const all: [number, number, number][] = [...lamps, [px, py, 15]]; light.fill(0); light2.fill(0); const st = { calls: 0, writes: 0 }, st2 = { calls: 0, writes: 0 };
      for (const [x, y, v] of all) { if (!opaque[y * W + x]) { lightFill(W, H, opaque, light, x, y, v, true, st); bfsFill(W, H, opaque, light2, x, y, v, st2); } }
      for (let i = 0; i < W * H; i++) { const b = opaque[i] ? 0 : Math.pow(light[i] / 15, 1.6); img.data[i * 4] = 18 + 237 * b; img.data[i * 4 + 1] = 22 + 178 * b; img.data[i * 4 + 2] = 30 + 90 * b; img.data[i * 4 + 3] = 255; }
      cx2.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = smoothOn; ctx.drawImage(cv, ox, oy, s * W, s * H); ctx.imageSmoothingEnabled = true;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (opaque[i]) { ctx.fillStyle = c.line; ctx.fillRect(ox + x * s, oy + y * s, s, s); ctx.strokeStyle = c.bg; ctx.lineWidth = 1; ctx.strokeRect(ox + x * s + 0.5, oy + y * s + 0.5, s - 1, s - 1); }
        else if (numbers && s >= 11 && light[i] > 0) text(ctx, String(light[i]), ox + (x + 0.5) * s, oy + (y + 0.5) * s + 3.5, light[i] > 8 ? "#1a1408" : c.mut, Math.min(10, s * 0.62), "center"); }
      for (const [x, y] of all) { ctx.fillStyle = "#fff6c8"; ctx.beginPath(); ctx.arc(ox + (x + 0.5) * s, oy + (y + 0.5) * s, s * 0.32, 0, 6.283); ctx.fill(); }
      let lit = 0; for (let i = 0; i < W * H; i++) lit += light[i] > 0 ? 1 : 0; const same = light.every((v, i) => v === light2[i]);
      text(ctx, lit + " lit cells; depth-first: " + st.calls + " calls, " + st.writes + " writes", 8, 15, c.ink, 11);
      text(ctx, "breadth-first: " + st2.writes + " writes" + (same ? ", same levels" : ", levels differ"), 8, h - 22, c.mut, 10);
      text(ctx, "tap a cell to add or remove a wall", 8, h - 8, c.mut, 10); },
    pointer(x, y, kind) { if (kind !== "down") return false; const gx = Math.floor((x - view.ox) / view.s), gy = Math.floor((y - view.oy) / view.s); if (gx <= 0 || gy <= 0 || gx >= W - 1 || gy >= H - 1) return false; opaque[gy * W + gx] ^= 1; return true; },
    extra(bar, refresh) { btn(bar, "Numbers", () => { numbers = !numbers; refresh(); }); btn(bar, "Smooth", () => { smoothOn = !smoothOn; refresh(); }); btn(bar, "Reset walls", () => { build(); refresh(); }); } };
  return run(el, d, animated);
};
