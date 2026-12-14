import { run, C, text, btn, slider, rng, type Demo } from "./kit.ts";
// Monte Carlo tree search with UCT on noughts and crosses, following OpenSpiel's mcts.py (Apache-2.0): walk down the
// tree picking the child with the best mean reward plus an exploration bonus, add the children of the first node that
// has been visited before, play random moves to the end, and add the result to every node on the path. Rewards are
// stored from the point of view of the player who made the move into the node. The move played is the most visited.
export type Board = number[]; // 0 empty, 1 X, 2 O
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const winner = (b: Board) => { for (const [a, c, e] of LINES) if (b[a] && b[a] === b[c] && b[a] === b[e]) return b[a]; return b.includes(0) ? 0 : 3; };
const toMove = (b: Board) => (b.filter((x) => x).length % 2 === 0 ? 1 : 2);
export interface Node { move: number; player: number; n: number; w: number; kids: Node[] }
const mk = (move: number, player: number): Node => ({ move, player, n: 0, w: 0, kids: [] });
const reward = (res: number, player: number) => (res === 3 ? 0 : res === player ? 1 : -1);
export const uct = (c: Node, parentN: number, k: number) => (c.n === 0 ? Infinity : c.w / c.n + k * Math.sqrt(Math.log(parentN) / c.n));
export function simulate(root: Node, start: Board, k: number, r: () => number) {
  const b = start.slice(); const path = [root]; let node = root;
  while (winner(b) === 0 && node.n > 0) {
    if (!node.kids.length) { const p = toMove(b); const moves = b.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0); for (let i = moves.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [moves[i], moves[j]] = [moves[j], moves[i]]; } node.kids = moves.map((m) => mk(m, p)); }
    let best = node.kids[0], bv = -Infinity; for (const c of node.kids) { const v = uct(c, node.n, k); if (v > bv) { bv = v; best = c; } }
    b[best.move] = best.player; node = best; path.push(node); }
  let res = winner(b); const roll = b.slice(); while (res === 0) { const free = roll.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0); roll[free[Math.floor(r() * free.length)]] = toMove(roll); res = winner(roll); }
  for (const nd of path) { nd.n += 1; nd.w += reward(res, nd.player); }
}
export function search(start: Board, sims: number, k: number, seed: number) { const r = rng(seed); const root = mk(-1, 0); for (let i = 0; i < sims; i++) simulate(root, start, k, r); return root; }
const POS: Board[] = [[1, 0, 2, 0, 1, 0, 2, 0, 0], [1, 2, 0, 0, 1, 0, 0, 0, 2], [0, 0, 0, 0, 1, 0, 0, 0, 0], [2, 0, 1, 0, 2, 1, 0, 0, 0]];
export default (el: HTMLElement, animated: boolean) => {
  const F = 300, PER = 6; let pi = 0, kc = 1.4, root = mk(-1, 0), done = 0, r = rng(11);
  const reset = () => { root = mk(-1, 0); done = 0; r = rng(11 + pi); };
  const d: Demo = { frames: F, fps: 30, aspect: 0.8, caption: "Monte Carlo tree search choosing a noughts and crosses move: every simulation walks the tree, plays randomly to the end and records the result; the most visited move wins", render(ctx, w, h, k) {
      const c = C(); ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); const want = (k + 1) * PER; if (want < done) reset(); while (done < want) { simulate(root, POS[pi], kc, r); done++; }
      const b = POS[pi], side = Math.min(w * 0.56, h - 110), cs = side / 3, ox = 12, oy = 44; const tot = root.kids.reduce((a, q) => a + q.n, 0) || 1; const best = root.kids.reduce((a, q) => (q.n > (a?.n ?? -1) ? q : a), root.kids[0]);
      for (let i = 0; i < 9; i++) { const x = ox + (i % 3) * cs, y = oy + Math.floor(i / 3) * cs; const kid = root.kids.find((q) => q.move === i);
        ctx.fillStyle = c.line; ctx.globalAlpha = 0.35; ctx.fillRect(x + 2, y + 2, cs - 4, cs - 4); ctx.globalAlpha = 1;
        if (kid) { const share = kid.n / tot; ctx.fillStyle = kid === best ? c.a1 : c.a3; ctx.globalAlpha = 0.15 + 0.75 * share; ctx.fillRect(x + 2, y + 2, cs - 4, cs - 4); ctx.globalAlpha = 1;
          text(ctx, String(kid.n), x + cs / 2, y + cs / 2 - 2, c.ink, Math.max(10, cs * 0.2), "center"); text(ctx, (kid.n ? kid.w / kid.n : 0).toFixed(2), x + cs / 2, y + cs / 2 + cs * 0.22, c.mut, Math.max(9, cs * 0.14), "center"); }
        else if (b[i]) text(ctx, b[i] === 1 ? "X" : "O", x + cs / 2, y + cs / 2 + cs * 0.15, c.ink, cs * 0.45, "center"); }
      const tx = ox + side + 14; let ty = oy + 10; const lines = ["simulations: " + done, "X to move: " + (toMove(b) === 1 ? "yes" : "no, O"), "best so far: square " + (best ? best.move + 1 : "-"), "", "cell: visits", "below: mean reward", "", "pick child with best", "  mean + c * sqrt(ln N / n)", "c = " + kc.toFixed(2)];
      for (const l of lines) { text(ctx, l, tx, ty, l.startsWith("best") ? c.a1 : c.mut, 10); ty += 15; }
      // tree size by depth
      const depth: number[] = []; const walk = (nd: Node, dd: number) => { if (nd.n) depth[dd] = (depth[dd] ?? 0) + 1; for (const q of nd.kids) walk(q, dd + 1); }; walk(root, 0);
      text(ctx, "visited nodes by depth: " + depth.slice(1).join(" / "), 10, h - 22, c.mut, 10);
      text(ctx, "squares are numbered 1 to 9, left to right, top to bottom", 10, h - 8, c.mut, 10);
      text(ctx, "Monte Carlo tree search, " + PER + " simulations per frame", 10, 16, c.ink, 11); text(ctx, "brighter square = more visits", 10, 30, c.mut, 10); },
    extra(bar, refresh) { slider(bar, "c", 0.2, 3, 0.1, kc, (v) => { kc = v; reset(); refresh(); }); btn(bar, "Next position", () => { pi = (pi + 1) % POS.length; reset(); refresh(); }); } };
  return run(el, d, animated);
};
