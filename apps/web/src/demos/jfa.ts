import { run, C, text, btn, type Demo } from "./kit.ts";
// Jump flooding as in Godot canvas_sdf.glsl (MIT): each pixel stores the coordinate of the nearest pixel on the other
// side of the edge (negated when the pixel is solid). Each pass looks at the 8 neighbours at +-stride; a neighbour of
// the other kind offers its own position, one of the same kind offers what it found. Strides start at the next power of
// two at or above half the size and halve to 1. The demo steps through the passes and then shows the distance bands;
// tap the grid to add or remove a blob. The count compares the result with a brute-force search.
const N = 48;
export function jfaPasses(solid: Uint8Array) {
  let cur = new Int32Array(N * N * 2); for (let i = 0; i < N * N; i++) { const v = solid[i] ? -32767 : 32767; cur[i * 2] = v; cur[i * 2 + 1] = v; }
  const out: Int32Array[] = [cur.slice()]; const strides: number[] = []; let s = 1; while (s < N / 2) s *= 2;
  for (; s > 0; s = Math.floor(s / 2)) { strides.push(s); const nx = new Int32Array(cur.length);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = (y * N + x) * 2; let rx = cur[o], ry = cur[o + 1]; const so = rx < 0; if (so) { rx = -rx - 1; ry = -ry - 1; }
      if (rx !== x || ry !== y) { let dist = Math.hypot(rx - x, ry - y);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const sx = x + dx * s, sy = y + dy * s; if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue; const q = (sy * N + sx) * 2; let qx = cur[q], qy = cur[q + 1]; const ss = qx < 0; if (ss) { qx = -qx - 1; qy = -qy - 1; } if (ss !== so) { qx = sx; qy = sy; } const dd = Math.hypot(qx - x, qy - y); if (dd < dist) { dist = dd; rx = qx; ry = qy; } } }
      if (so) { rx = -rx - 1; ry = -ry - 1; } nx[o] = rx; nx[o + 1] = ry; }
    cur = nx; out.push(cur.slice()); }
  return { out, strides };
}
export default (el: HTMLElement, animated: boolean) => {
  const solid = new Uint8Array(N * N); const blobs: [number, number, number][] = [[14, 16, 6], [32, 30, 8], [36, 10, 3]];
  let passes: Int32Array[] = [], strides: number[] = [], exact = new Float32Array(N * N), wrong = 0;
  const build = () => { solid.fill(0); for (const [bx, by, r] of blobs) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.hypot(x - bx, y - by) < r) solid[y * N + x] = 1;
    const r = jfaPasses(solid); passes = r.out; strides = r.strides;
    const S: number[] = [], E: number[] = []; for (let i = 0; i < N * N; i++) (solid[i] ? S : E).push(i);
    for (let i = 0; i < N * N; i++) { const x = i % N, y = (i / N) | 0, set = solid[i] ? E : S; let b = Infinity; for (const j of set) { const dx = (j % N) - x, dy = ((j / N) | 0) - y; const dd = dx * dx + dy * dy; if (dd < b) b = dd; } exact[i] = Math.sqrt(b); }
    const fin = passes[passes.length - 1]; wrong = 0; for (let i = 0; i < N * N; i++) { let rx = fin[i * 2], ry = fin[i * 2 + 1]; if (rx < 0) { rx = -rx - 1; ry = -ry - 1; } if (Math.abs(Math.hypot(rx - (i % N), ry - ((i / N) | 0)) - exact[i]) > 1e-4) wrong++; } };
  build(); const hold = 36; const F = hold * 8; let geo = { x0: 0, y0: 0, cs: 1 };
  const d: Demo = { frames: F, fps: 30, aspect: 1.02, caption: "Jump flooding a 48 by 48 mask: each pass every pixel checks 8 neighbours at a stride that halves (32, 16, 8, 4, 2, 1). Colours show which edge pixel each pixel has found so far; the last frames show the finished distance bands. Tap to add or remove a blob", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const step = Math.min(passes.length + 1, Math.floor(k / hold)); const showDist = step > passes.length - 1;
      const buf = passes[Math.min(step, passes.length - 1)]; const size = Math.min(w - 20, h - 70), cs = size / N, x0 = (w - size) / 2, y0 = 26; geo = { x0, y0, cs };
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; let rx = buf[i * 2], ry = buf[i * 2 + 1]; const so = rx < 0; if (so) { rx = -rx - 1; ry = -ry - 1; } const none = rx > 30000;
        let col: string; if (none) col = so ? "#3a2a4a" : "#1d2630"; else { const dd = Math.hypot(rx - x, ry - y); if (showDist) { const band = Math.floor(dd / 3) % 2; col = so ? (band ? "#c77dff" : "#9d4edd") : band ? "#2f6f9f" : "#3f8fc8"; if (dd < 1.01) col = "#ffb454"; } else { const hue = ((rx * 7 + ry * 13) % 36) * 10; col = "hsl(" + hue + "," + (so ? 45 : 60) + "%," + (so ? 35 : 50) + "%)"; } }
        ctx.fillStyle = col; ctx.fillRect(x0 + x * cs, y0 + y * cs, cs + 0.5, cs + 0.5); }
      const lab = step === 0 ? "load: every pixel starts with no seed" : showDist ? "distance bands every 3 px (orange = edge)" : "after pass " + step + " of " + strides.length + ", stride " + strides[step - 1];
      text(ctx, lab, 10, 17, c.ink, 12); text(ctx, "passes: " + strides.join(", ") + "   pixels off vs brute force: " + wrong, 10, y0 + size + 18, c.mut, 11);
      text(ctx, "dark = no seed yet; same colour = same seed", 10, y0 + size + 34, c.mut, 10);
    }, pointer(x, y, kind) { if (kind !== "down") return false; const gx = (x - geo.x0) / geo.cs, gy = (y - geo.y0) / geo.cs; if (gx < 0 || gy < 0 || gx >= N || gy >= N) return false;
      const hitI = blobs.findIndex(([bx, by, r]) => Math.hypot(gx - bx, gy - by) < r + 1); if (hitI >= 0) blobs.splice(hitI, 1); else if (blobs.length < 8) blobs.push([gx, gy, 4]); build(); return true; },
    extra(bar, refresh) { btn(bar, "Reset", () => { blobs.splice(0, blobs.length, [14, 16, 6], [32, 30, 8], [36, 10, 3]); build(); refresh(); }); } };
  return run(el, d, animated);
};
