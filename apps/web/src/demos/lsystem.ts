import { run, C, text, slider, btn, rng, type Demo } from "./kit.ts";
// L-systems. The bracketed plant from The Algorithmic Beauty of Plants, figure 1.24f (axiom X, X -> F-[[X]+X]+F[+FX]-X,
// F -> FF), is rewritten step by step: every symbol is replaced at the same time. A turtle then draws the word: F moves
// forward drawing, + and - turn, [ saves the turtle and ] returns to it. The drawing is revealed segment by segment so
// the turtle's order shows. "Random rules" switches to the book's stochastic example (F -> F[+F]F[-F]F, F[+F]F or
// F[-F]F, each about a third of the time) with a fixed seed, drawing three different plants from the same rules.
const PLANT: Record<string, string> = { X: "F-[[X]+X]+F[+FX]-X", F: "FF" };
const STOCH = ["F[+F]F[-F]F", "F[+F]F", "F[-F]F"];
function rewrite(axiom: string, n: number, stoch: boolean, seed: number) { let s = axiom; const R = rng(seed); for (let i = 0; i < n; i++) { let o = ""; for (const ch of s) { if (stoch) o += ch === "F" ? STOCH[Math.min(2, Math.floor(R() * 3))] : ch; else o += PLANT[ch] ?? ch; } s = o; } return s; }
function turtle(word: string, deg: number) { const segs: number[] = []; const st: number[][] = []; let x = 0, y = 0, a = Math.PI / 2; const da = (deg * Math.PI) / 180;
  for (const ch of word) { if (ch === "F") { const nx = x + Math.cos(a), ny = y + Math.sin(a); segs.push(x, y, nx, ny); x = nx; y = ny; } else if (ch === "+") a += da; else if (ch === "-") a -= da; else if (ch === "[") st.push([x, y, a]); else if (ch === "]") { const p = st.pop(); if (p) { x = p[0]; y = p[1]; a = p[2]; } } } return segs; }
export default (el: HTMLElement, animated: boolean) => {
  let deg = 22.5, stoch = false; let rb: HTMLButtonElement | null = null; const cache = new Map<string, { segs: number[][]; len: number[] }>();
  const get = (n: number) => { const key = n + "|" + deg + "|" + stoch; let v = cache.get(key); if (!v) { const words = stoch ? [11, 12, 13].map((sd) => rewrite("F", n, true, sd)) : [rewrite("X", n, false, 0)]; v = { segs: words.map((wd) => turtle(wd, deg)), len: words.map((wd) => wd.length) }; cache.set(key, v); } return v; };
  const PER = 120;
  const d: Demo = { frames: PER * 5, fps: 30, aspect: 1.0, caption: "A plant grows from an L-system: each step rewrites every symbol at once, then a turtle draws the word line by line", render(ctx, w, h, k) {
    const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const n = 1 + Math.floor(k / PER), f = Math.min(1, ((k % PER) + 1) / (PER * 0.75)); const v = get(n);
    const panels = v.segs.length, pw = (w - 20) / panels, top = 30, bot = h - 52;
    v.segs.forEach((s, p) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < s.length; i += 2) { x0 = Math.min(x0, s[i]); x1 = Math.max(x1, s[i]); y0 = Math.min(y0, s[i + 1]); y1 = Math.max(y1, s[i + 1]); }
      const sc = Math.min((pw - 8) / Math.max(1e-6, x1 - x0), (bot - top) / Math.max(1e-6, y1 - y0)); const ox = 10 + p * pw + pw / 2 - ((x0 + x1) / 2) * sc, oy = bot + y0 * sc;
      const m = Math.floor((s.length / 4) * f); ctx.strokeStyle = c.a1; ctx.lineWidth = Math.max(0.6, Math.min(2, 30 / Math.sqrt(s.length / 4 + 1))); ctx.beginPath(); for (let i = 0; i < m; i++) { ctx.moveTo(ox + s[i * 4] * sc, oy - s[i * 4 + 1] * sc); ctx.lineTo(ox + s[i * 4 + 2] * sc, oy - s[i * 4 + 3] * sc); } ctx.stroke();
      if (m > 0 && m < s.length / 4) { ctx.fillStyle = c.a2; ctx.beginPath(); ctx.arc(ox + s[(m - 1) * 4 + 2] * sc, oy - s[(m - 1) * 4 + 3] * sc, 3.5, 0, 6.283); ctx.fill(); } });
    text(ctx, "step " + n + ": " + v.len.map((x) => x.toLocaleString("en-GB")).join(", ") + " symbols", 10, 18, c.ink, 11);
    text(ctx, stoch ? "random rules, three seeds: same rules, different plants" : "X -> F-[[X]+X]+F[+FX]-X,  F -> FF", 10, h - 30, c.mut, 11);
    text(ctx, "F draws, + and - turn " + deg + " degrees, [ ] save and return", 10, h - 12, c.mut, 11); },
    extra(bar, refresh) { rb = btn(bar, "Random rules", () => { stoch = !stoch; if (rb) rb.textContent = stoch ? "Plant rules" : "Random rules"; refresh(); }); slider(bar, "angle", 15, 35, 0.5, deg, (val) => { deg = val; refresh(); }); } };
  return run(el, d, animated);
};
