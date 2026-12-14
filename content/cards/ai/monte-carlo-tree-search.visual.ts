import { define, backdrop, tag, vignette, dot, pal } from "../../../packages/visuals/src/kit.ts";
// Monte Carlo tree search with UCT (c = 1.4) run for real on a noughts and crosses position with 3000 random-rollout
// simulations, following OpenSpiel's mcts.py: select by mean reward plus exploration bonus, expand on the second
// visit, roll out randomly, back the result up the path. The tree is drawn three levels deep: circle area is visit
// count, colour is mean reward for the player who moved into the node. The most visited first move is outlined.
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const win = (b: number[]) => { for (const [a, c, e] of LINES) if (b[a] && b[a] === b[c] && b[a] === b[e]) return b[a]; return b.includes(0) ? 0 : 3; };
const mover = (b: number[]) => (b.filter((x) => x).length % 2 === 0 ? 1 : 2);
interface N { m: number; p: number; n: number; w: number; k: N[] }
interface S { board: number[]; root: N; sims: number }
export default define<S>({ domain: "ai", seed: 11, params: { simulations: 3000, c: 1.4, depthShown: 3 }, illustrative: true, animated: false,
  alt: "Left, a noughts and crosses board with X in the top-left corner and the centre and O in the top-right and bottom-left corners; X to move, and the empty bottom-right corner is outlined. Right, a search tree fanning down from a root node: the first row has one circle per legal move, the outlined one being the bottom-right square that completes X's diagonal. Circle size shows how often each move was simulated and colour shows its average result, green for good and red for bad. Lower rows show the replies explored most under the favoured moves, with many small, rarely tried branches.",
  setup: (rand) => { const board = [1, 0, 2, 0, 1, 0, 2, 0, 0]; const root: N = { m: -1, p: 0, n: 0, w: 0, k: [] }; const sims = 3000;
    for (let s = 0; s < sims; s++) { const b = board.slice(); const path = [root]; let nd = root;
      while (win(b) === 0 && nd.n > 0) { if (!nd.k.length) { const p = mover(b); const mv = b.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0); for (let i = mv.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [mv[i], mv[j]] = [mv[j], mv[i]]; } nd.k = mv.map((m) => ({ m, p, n: 0, w: 0, k: [] })); }
        let best = nd.k[0], bv = -Infinity; for (const c of nd.k) { const v = c.n === 0 ? Infinity : c.w / c.n + 1.4 * Math.sqrt(Math.log(nd.n) / c.n); if (v > bv) { bv = v; best = c; } } b[best.m] = best.p; nd = best; path.push(nd); }
      let r = win(b); while (r === 0) { const fr = b.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0); b[fr[Math.floor(rand() * fr.length)]] = mover(b); r = win(b); }
      for (const q of path) { q.n++; q.w += r === 3 ? 0 : r === q.p ? 1 : -1; } }
    return { board, root, sims }; },
  draw(g, s) { backdrop(g, "ai"); const { ctx } = g; const p = pal("ai");
    const bx = 34, by = 98, cs = 54; ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 2; for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(bx + i * cs, by); ctx.lineTo(bx + i * cs, by + 3 * cs); ctx.moveTo(bx, by + i * cs); ctx.lineTo(bx + 3 * cs, by + i * cs); ctx.stroke(); }
    const top = s.root.k.reduce((a, q) => (q.n > a.n ? q : a), s.root.k[0]);
    s.board.forEach((v, i) => { const x = bx + (i % 3) * cs + cs / 2, y = by + Math.floor(i / 3) * cs + cs / 2; ctx.lineWidth = 4; if (v === 1) { ctx.strokeStyle = p.a; ctx.beginPath(); ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 14); ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 14); ctx.stroke(); } else if (v === 2) { ctx.strokeStyle = "#ffb454"; ctx.beginPath(); ctx.arc(x, y, 15, 0, 6.283); ctx.stroke(); } else if (i === top.m) { ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.setLineDash([4, 4]); ctx.strokeRect(x - 20, y - 20, 40, 40); ctx.setLineDash([]); } });
    const col = (q: N) => { const v = q.n ? q.w / q.n : 0; const t = (v + 1) / 2; return "rgb(" + Math.round(240 - 170 * t) + "," + Math.round(90 + 140 * t) + "," + Math.round(90 + 30 * t) + ")"; };
    const rows = [72, 172, 262, 330]; const x0 = 230, x1 = 622; const R = (q: N) => 2 + 15 * Math.sqrt(q.n / s.sims);
    const lay = (nodes: N[], lo: number, hi: number, depth: number, px: number, py: number) => { const kids = nodes.filter((q) => q.n > 0).sort((a, b) => a.m - b.m); const tot = kids.reduce((a, q) => a + q.n, 0) || 1; let x = lo;
      for (const q of kids) { const wdt = ((hi - lo) * q.n) / tot; const cx = x + wdt / 2, cy = rows[depth]; ctx.strokeStyle = "rgba(255,255,255," + (0.08 + 0.4 * Math.sqrt(q.n / s.sims)) + ")"; ctx.lineWidth = 0.5 + 3 * Math.sqrt(q.n / s.sims); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(cx, cy); ctx.stroke();
        if (depth < 3 && q.k.length) lay(q.k, x, x + wdt, depth + 1, cx, cy); dot(ctx, cx, cy, R(q), col(q)); if (q === top) { ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R(q) + 4, 0, 6.283); ctx.stroke(); } x += wdt; } };
    const rx = (x0 + x1) / 2; lay(s.root.k, x0, x1, 1, rx, rows[0]); dot(ctx, rx, rows[0], 7, "#ffffff", 8);
    vignette(g, 0.3); tag(g, "Monte Carlo tree search: " + s.sims + " simulations", 16, 22, { maxW: 330 }); tag(g, "X to move", bx + 81, by - 14, { align: "center", size: 10, maxW: 120 });
    tag(g, "most visited: square " + (top.m + 1) + " (" + top.n + " visits)", bx + 81, by + 3 * cs + 22, { align: "center", size: 10, maxW: 190 });
    tag(g, "circle size: visits   colour: average result, red bad to green good", 624, 22, { align: "right", size: 10, maxW: 280 }); } });
