import { run, C, text, btn, type Demo } from "./kit.ts";
// Sparse set with insert and swap-and-pop removal.
export default (el: HTMLElement, animated: boolean) => {
  const N = 12; let sparse: number[] = Array(N).fill(-1), dense: number[] = []; let msg = "tap Add or Remove";
  const add = (e: number) => { if (sparse[e] >= 0) return; sparse[e] = dense.length; dense.push(e); msg = "add e" + e + ": dense.push, sparse[" + e + "] = " + sparse[e]; };
  const rem = (e: number) => { const i = sparse[e]; if (i < 0) return; const last = dense[dense.length - 1]; dense[i] = last; sparse[last] = i; dense.pop(); sparse[e] = -1; msg = "remove e" + e + ": e" + last + " moves to slot " + i; };
  [5, 9, 2, 7].forEach(add); msg = "dense [5, 9, 2, 7]";
  const d: Demo = { frames: 1, aspect: 0.55, caption: "Sparse set arrays", render(ctx, w, h) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const s = Math.min((w - 70) / N, 44), x0 = 64;
    text(ctx, "sparse", 8, 48, c.mut, 12); text(ctx, "dense", 8, 128, c.mut, 12);
    for (let i = 0; i < N; i++) { ctx.fillStyle = sparse[i] >= 0 ? c.a1 : c.line; ctx.globalAlpha = sparse[i] >= 0 ? .4 : .6; ctx.fillRect(x0 + i * s, 28, s - 3, 30); ctx.globalAlpha = 1; text(ctx, sparse[i] >= 0 ? String(sparse[i]) : "-", x0 + i * s + s / 2 - 1, 48, c.ink, 12, "center"); text(ctx, String(i), x0 + i * s + s / 2 - 1, 74, c.mut, 10, "center"); }
    dense.forEach((e, i) => { ctx.fillStyle = c.a2; ctx.globalAlpha = .45; ctx.fillRect(x0 + i * s, 108, s - 3, 30); ctx.globalAlpha = 1; text(ctx, "e" + e, x0 + i * s + s / 2 - 1, 128, c.ink, 12, "center"); ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(x0 + e * s + s / 2, 60); ctx.lineTo(x0 + i * s + s / 2, 106); ctx.stroke(); });
    text(ctx, msg, 8, h - 10, c.ink, 13); },
    extra(bar, refresh) { btn(bar, "Add random", () => { const free = [...Array(N).keys()].filter((i) => sparse[i] < 0); if (free.length) add(free[(Math.random() * free.length) | 0]); refresh(); }); btn(bar, "Remove first", () => { if (dense.length) rem(dense[0]); refresh(); }); } };
  return run(el, d, false);
};