import { run, C, text, btn, rng, type Demo } from "./kit.ts";
// Negamax with alpha-beta pruning, the loop Stockfish's search is built on (src/search.cpp, GPL-3.0; idea only, code written fresh):
// child window (-beta, -alpha), negate the child's score, raise alpha on improvement, stop the loop once a score reaches beta.
// A random three-ply tree with three moves per node is searched step by step; skipped leaves are greyed. A button sorts moves best first.
type Nd = { v?: number; kids: Nd[]; score?: number; state: "new" | "done" | "pruned" | "cut" };
type Ev = { node: Nd; kind: "leaf" | "cut" | "ret" };
function build(seed: number, sorted: boolean) { const r = rng(seed); const mk = (d: number): Nd => (d === 0 ? { v: Math.floor(r() * 19) - 9, kids: [], state: "new" } : { kids: [mk(d - 1), mk(d - 1), mk(d - 1)], state: "new" });
  const root = mk(3); const full = (n: Nd, sign: number): number => (n.v !== undefined ? sign * n.v : Math.max(...n.kids.map((c) => -full(c, -sign))));
  if (sorted) { const sortN = (n: Nd, sign: number) => { if (n.v !== undefined) return; n.kids.sort((a, b) => -full(b, -sign) - -full(a, -sign)); n.kids.forEach((c) => sortN(c, -sign)); }; sortN(root, 1); }
  return root; }
export function negamax(n: Nd, a: number, b: number, sign: number, log: Ev[]): number { if (n.v !== undefined) { n.state = "done"; log.push({ node: n, kind: "leaf" }); return sign * n.v; }
  let best = -Infinity; for (let i = 0; i < n.kids.length; i++) { const s = -negamax(n.kids[i], -b, -a, -sign, log); if (s > best) best = s; if (s > a) a = s; if (a >= b) { for (let j = i + 1; j < n.kids.length; j++) { mark(n.kids[j]); } n.state = "cut"; log.push({ node: n, kind: "cut" }); break; } }
  n.score = best; if (n.state !== "cut") n.state = "done"; log.push({ node: n, kind: "ret" }); return best; }
function mark(n: Nd) { n.state = "pruned"; n.kids.forEach(mark); }
export default (el: HTMLElement, animated: boolean) => {
  let sorted = false, seed = 3; const N = 240;
  const prep = () => { const root = build(seed, sorted); const log: Ev[] = []; negamax(root, -Infinity, Infinity, 1, log); return { root, log }; };
  let P = prep();
  const d: Demo = { frames: N, fps: 30, aspect: 0.62, caption: "A three-move-deep game tree with three choices per position and scores at the bottom from the first player's view. The search walks it left to right in negamax form: each child is searched with the window negated and swapped, and a node stops looking at its remaining moves as soon as one reaches beta. Visited leaves light up, skipped branches turn grey, and orange marks the nodes that stopped early. The button orders moves best first, which skips far more.",
    render(ctx, w, h, k) { const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const steps = Math.floor((Math.min(k, N * 0.8) / (N * 0.8)) * P.log.length);
      const seen = new Set<Nd>(), cut = new Set<Nd>(), ret = new Set<Nd>(); let leaves = 0; for (let i = 0; i < steps; i++) { const e = P.log[i]; if (e.kind === "leaf") { seen.add(e.node); leaves++; } else if (e.kind === "cut") cut.add(e.node); else ret.add(e.node); }
      const done = steps >= P.log.length; const top = 50, lh = (h - top - 24) / 3;
      const draw = (n: Nd, x0: number, x1: number, dep: number): [number, number] => { const x = (x0 + x1) / 2, y = top + dep * lh;
        if (n.kids.length) { const cw = (x1 - x0) / 3; n.kids.forEach((ch, i) => { const [cx, cy] = draw(ch, x0 + i * cw, x0 + (i + 1) * cw, dep + 1); ctx.strokeStyle = done && ch.state === "pruned" ? c.line : c.mut; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(cx, cy - 6); ctx.stroke(); }); }
        const pr = done && n.state === "pruned"; const r = n.kids.length ? 9 : 6; ctx.fillStyle = cut.has(n) ? c.a2 : seen.has(n) || ret.has(n) ? c.a1 : pr ? c.line : c.mut; ctx.globalAlpha = pr ? 0.5 : 1; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
        if (n.v !== undefined && w > 300) text(ctx, String(n.v), x, y + 18, pr ? c.line : c.ink, 9, "center"); else if (ret.has(n) && n.score !== undefined) text(ctx, String(Math.abs(n.score) === Infinity ? "" : (dep % 2 ? -n.score : n.score)), x + 12, y - 8, c.ink, 10);
        return [x, y]; };
      draw(P.root, 8, w - 8, 0);
      text(ctx, "leaves evaluated: " + leaves + " of 27" + (done ? "   best score " + P.root.score : ""), 8, 16, c.ink, 11); text(ctx, sorted ? "moves ordered best first" : "moves in random order", 8, 32, c.mut, 11); },
    extra(bar, refresh) { const b = btn(bar, "Order: random", () => { sorted = !sorted; b.textContent = "Order: " + (sorted ? "best first" : "random"); P = prep(); refresh(); }); btn(bar, "New tree", () => { seed++; P = prep(); refresh(); }); } };
  return run(el, d, animated);
};
