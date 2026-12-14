import { run, C, text, slider, type Demo } from "./kit.ts";
// Morton (Z-order) codes: cells are visited in increasing code order; the code is the x and y bits interleaved. Tap a cell to see its bits.
export default (el: HTMLElement, animated: boolean) => {
  let bits = 3, pick = -1; const spread = (v: number) => { let x = v & 0xffff; x = (x | (x << 8)) & 0x00ff00ff; x = (x | (x << 4)) & 0x0f0f0f0f; x = (x | (x << 2)) & 0x33333333; x = (x | (x << 1)) & 0x55555555; return x; };
  const enc = (x: number, y: number) => spread(x) | (spread(y) << 1); let view = { ox: 0, oy: 0, s: 1 };
  const d: Demo = { frames: 300, fps: 30, aspect: 0.85, caption: "Z-order curve visiting cells in Morton order", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const n = 1 << bits, total = n * n; const s = Math.min(w - 20, h - 56) / n, ox = (w - s * n) / 2, oy = 6; view = { ox, oy, s };
    const shown = Math.max(1, Math.round(((k + 1) / 300) * total)); const pos: [number, number][] = new Array(total); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) pos[enc(x, y)] = [x, y];
    for (let m = 0; m < shown; m++) { const [x, y] = pos[m]; ctx.fillStyle = c.a1; ctx.globalAlpha = 0.12 + 0.5 * (m / total); ctx.fillRect(ox + x * s + 1, oy + y * s + 1, s - 2, s - 2); } ctx.globalAlpha = 1;
    ctx.strokeStyle = c.a2; ctx.lineWidth = 2; ctx.beginPath(); for (let m = 0; m < shown; m++) { const [x, y] = pos[m]; const X = ox + (x + 0.5) * s, Y = oy + (y + 0.5) * s; m ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke();
    if (s > 22) for (let m = 0; m < shown; m++) { const [x, y] = pos[m]; text(ctx, String(m), ox + (x + 0.5) * s, oy + (y + 0.5) * s + 4, c.ink, 10, "center"); }
    const m = pick >= 0 ? pick : shown - 1; const [px, py] = pos[m]; ctx.strokeStyle = c.ink; ctx.strokeRect(ox + px * s, oy + py * s, s, s);
    const b = (v: number, l: number) => v.toString(2).padStart(l, "0"); text(ctx, "cell (" + px + ", " + py + "): x " + b(px, bits) + ", y " + b(py, bits) + " -> code " + b(m, 2 * bits) + " = " + m, 10, h - 26, c.ink, 12); text(ctx, "tap a cell; code bits alternate x, y from the right", 10, h - 9, c.mut, 11); },
    pointer(x, y, kind) { if (kind === "up") return false; const n = 1 << bits, cx = Math.floor((x - view.ox) / view.s), cy = Math.floor((y - view.oy) / view.s); if (cx < 0 || cy < 0 || cx >= n || cy >= n) return false; pick = enc(cx, cy); return true; },
    extra(bar, refresh) { slider(bar, "bits per axis", 1, 5, 1, bits, (v) => { bits = v; pick = -1; refresh(); }); } };
  return run(el, d, animated);
};
