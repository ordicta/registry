import { define, backdrop, tag, vignette, pal, rng } from "../../../packages/visuals/src/kit.ts";
// Negamax with alpha-beta pruning (the loop in Stockfish's search.cpp, GPL-3.0; idea only, written fresh). A random four-ply tree with
// three moves per node is searched twice, once in random order and once with moves ordered best first; leaves that were never evaluated are dimmed.
type Nd = { v?: number; kids: Nd[]; hit?: boolean }; type S = { trees: [Nd, number][] };
function mk(r: () => number, d: number): Nd { return d === 0 ? { v: Math.floor(r() * 19) - 9, kids: [] } : { kids: [0, 1, 2].map(() => mk(r, d - 1)) }; }
const full = (n: Nd, s: number): number => (n.v !== undefined ? s * n.v : Math.max(...n.kids.map((c) => -full(c, -s))));
function order(n: Nd, s: number) { if (n.v !== undefined) return; n.kids.sort((a, b) => -full(b, -s) - -full(a, -s)); n.kids.forEach((c) => order(c, -s)); }
function search(n: Nd, a: number, b: number, s: number, cnt: { n: number }): number { if (n.v !== undefined) { n.hit = true; cnt.n++; return s * n.v; } let best = -Infinity; for (const c of n.kids) { const sc = -search(c, -b, -a, -s, cnt); if (sc > best) best = sc; if (sc > a) a = sc; if (a >= b) break; } n.hit = true; return best; }
const clone = (n: Nd): Nd => ({ v: n.v, kids: n.kids.map(clone) });
export default define<S>({ domain: "ai", seed: 9, params: { depth: 4, branching: 3, leaves: 81 }, illustrative: true, animated: false,
  alt: "Two game trees stacked one above the other, each four moves deep with three choices per position and 81 leaves along the bottom. Branches the search visited are drawn bright and the leaves it evaluated are lit dots; skipped branches are faint. The top tree, searched in random move order, evaluates many leaves. The bottom tree, the same game with moves ordered best first, skips most of them. Labels give the number of leaves evaluated for each.",
  setup: () => { const r = rng(9); const base = mk(r, 4); const a = clone(base), b = clone(base); order(b, 1); const ca = { n: 0 }, cb = { n: 0 }; search(a, -Infinity, Infinity, 1, ca); search(b, -Infinity, Infinity, 1, cb); return { trees: [[a, ca.n], [b, cb.n]] }; },
  draw(g, s) { backdrop(g, "ai", false); const p = pal("ai"); const { ctx } = g;
    s.trees.forEach(([root, n], ti) => { const top = 62 + ti * 150, lh = 26;
      const draw = (nd: Nd, x0: number, x1: number, d: number): [number, number] => { const x = (x0 + x1) / 2, y = top + d * lh; if (nd.kids.length) { const cw = (x1 - x0) / 3; nd.kids.forEach((c, i) => { const [cx, cy] = draw(c, x0 + i * cw, x0 + (i + 1) * cw, d + 1); ctx.strokeStyle = c.hit ? p.a : "rgba(255,255,255,0.08)"; ctx.lineWidth = c.hit ? 1.4 : 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(cx, cy); ctx.stroke(); }); }
        ctx.fillStyle = nd.hit ? (nd.kids.length ? p.glow : "#ffb454") : "rgba(255,255,255,0.12)"; ctx.beginPath(); ctx.arc(x, y, nd.kids.length ? 3.2 : 2.4, 0, Math.PI * 2); ctx.fill(); return [x, y]; };
      draw(root, 24, 616, 0); tag(g, (ti ? "best move first: " : "random order: ") + n + " of 81 leaves evaluated", 320, top + 4 * lh + 22, { align: "center", size: 11, color: ti ? p.glow : undefined }); });
    vignette(g, 0.12); tag(g, "Alpha-beta pruning: same answer, far fewer leaves with good move order", 16, 18, { maxW: 610, color: p.glow }); } });
