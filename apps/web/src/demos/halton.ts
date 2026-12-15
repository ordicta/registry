import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// Halton points with pbrt-v4's radical inverse (src/pbrt/util/lowdiscrepancy.h, Apache-2.0): peel digits off the index in
// the dimension's prime base and mirror them after the point. Scrambled mode passes every digit, including leading zeros, through
// a per-base, per-position permutation of 0..b-1 (pbrt seeds these from a hash; here mulberry32 seeds them). Points are added one
// per frame, beside the same number of seeded random points; the 8 x 8 cell counts show how evenly each set fills the square.
export function radicalInverse(b: number, a: number) { let inv = 1 / b, m = 1, rev = 0; while (a) { const nx = Math.floor(a / b); rev = rev * b + (a - nx * b); m *= inv; a = nx; } return Math.min(rev * m, 1 - 2 ** -53); }
function perms(b: number, seed: number) { const r = rng(seed * 131 + b); let n = 0, im = 1; while (1 - (b - 1) * im < 1) { n++; im /= b; } const t: number[][] = []; for (let d = 0; d < n; d++) { const p = [...Array(b).keys()]; for (let i = b - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } t.push(p); } return t; }
export function scrambled(b: number, a: number, P: number[][]) { let im = 1, rev = 0, d = 0; while (1 - (b - 1) * im < 1 && d < P.length) { const nx = Math.floor(a / b); rev = rev * b + P[d][a - nx * b]; im /= b; d++; a = nx; } return Math.min(rev * im, 1 - 2 ** -53); }
const MODES = [{ label: "bases 2 and 3", b: [2, 3], s: false }, { label: "bases 29 and 31", b: [29, 31], s: false }, { label: "bases 29 and 31, scrambled", b: [29, 31], s: true }];
export default (el: HTMLElement, animated: boolean) => {
  let mode = 0; const N = 256; let R: [number, number][] = [], Hp: [number, number][] = [];
  const make = () => { const m = MODES[mode]; const r = rng(7); const P0 = perms(m.b[0], 1), P1 = perms(m.b[1], 2); R = []; Hp = []; for (let i = 1; i <= N; i++) { R.push([r(), r()]); Hp.push(m.s ? [scrambled(m.b[0], i, P0), scrambled(m.b[1], i, P1)] : [radicalInverse(m.b[0], i), radicalInverse(m.b[1], i)]); } };
  make();
  const d: Demo = { frames: N + 40, fps: 24, aspect: 0.62, caption: "Random points (left) beside Halton points (right), one more of each per frame. Each Halton coordinate is the sample number written in a prime base with its digits mirrored after the point, base 2 across and base 3 up. The random points clump and leave gaps; the Halton points keep filling the biggest holes. The numbers under each square give the fewest and most points in any of its 8 by 8 cells. Switch to bases 29 and 31 to see the early points line up in a diagonal streak, and to the scrambled version to see per-digit shuffling break the streak up.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const n = Math.min(N, k + 1); const S = Math.min((w - 36) / 2, h - 58), y0 = 22;
      const panel = (x0: number, pts: [number, number][], col: string, lab: string) => { ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(x0, y0, S, S); ctx.globalAlpha = 0.45; for (let i = 1; i < 8; i++) { ctx.beginPath(); ctx.moveTo(x0 + (i * S) / 8, y0); ctx.lineTo(x0 + (i * S) / 8, y0 + S); ctx.moveTo(x0, y0 + (i * S) / 8); ctx.lineTo(x0 + S, y0 + (i * S) / 8); ctx.stroke(); } ctx.globalAlpha = 1;
        const cnt = new Array(64).fill(0); ctx.fillStyle = col; const rad = Math.max(1.6, S / 110);
        for (let i = 0; i < n; i++) { const [u, v] = pts[i]; cnt[Math.min(7, Math.floor(v * 8)) * 8 + Math.min(7, Math.floor(u * 8))]++; ctx.beginPath(); ctx.arc(x0 + u * S, y0 + (1 - v) * S, i === n - 1 ? rad * 2 : rad, 0, Math.PI * 2); ctx.fill(); }
        text(ctx, lab, x0, y0 + S + 16, c.ink, 11); text(ctx, "cells: fewest " + Math.min(...cnt) + ", most " + Math.max(...cnt), x0, y0 + S + 31, c.mut, 10); };
      panel(12, R, c.a2, "random"); panel(24 + S, Hp, c.a1, MODES[mode].label);
      text(ctx, "points: " + n, 12, 14, c.ink, 11); },
    extra(bar, refresh) { const b = btn(bar, "Mode: " + MODES[mode].label, () => { mode = (mode + 1) % MODES.length; b.textContent = "Mode: " + MODES[mode].label; make(); refresh(); }); } };
  return run(el, d, animated);
};
