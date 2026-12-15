import { define, backdrop, tag, vignette, pal, dot, W } from "../../../packages/visuals/src/kit.ts";
// World transforms with dirty flags as in three.js Object3D: setting a local transform sets the dirty flag; a depth-first
// walk recomputes world = parent x local where the flag is set or force came from above, and forces the children.
// A scene of a sun with orbiting planets and moons (moving) and a town of houses (static) is run for 120 frames; a comet
// only moves every 4th frame. The chart counts world-matrix recomputations per frame, with dirty flags and with
// three.js's default automatic local updates (everything every frame).
type M = number[]; const mul = (p: M, q: M): M => [p[0] * q[0] + p[2] * q[1], p[1] * q[0] + p[3] * q[1], p[0] * q[2] + p[2] * q[3], p[1] * q[2] + p[3] * q[3], p[0] * q[4] + p[2] * q[5] + p[4], p[1] * q[4] + p[3] * q[5] + p[5]];
const comp = (x: number, y: number, a: number): M => [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), x, y];
interface N { x: number; y: number; a: number; spin: number; every: number; r: number; c: number; local: M; world: M; dirty: boolean; kids: N[]; hits: number; }
const n = (x: number, y: number, r: number, c: number, spin = 0, kids: N[] = [], every = 1): N => ({ x, y, a: 0, spin, every, r, c, local: comp(x, y, 0), world: [1, 0, 0, 1, 0, 0], dirty: true, kids, hits: 0 });
const orb = (spin: number, body: N, every = 1) => n(0, 0, 0, 0, spin, [body], every); // an invisible pivot that turns, carrying a body at an offset
const build = () => n(0, 0, 0, 0, 0, [n(-0.3, 0, 12, 2, 0, [orb(0.9, n(0.21, 0, 7, 1, 0, [orb(3.1, n(0.07, 0, 3.5, 0))])), orb(1.7, n(0.12, 0, 6, 1, 0, [orb(4, n(0.045, 0, 3, 0)), orb(-2.6, n(0.06, 0, 3, 0))])), orb(0.35, n(0.29, 0, 4, 2), 4)]),
  n(0.42, 0.02, 0, 0, 0, [0, 1, 2, 3, 4].map((i) => n(-0.24 + i * 0.12, 0.1 * (i % 2 ? 1 : -1), 6, 1, 0, [n(0, 0.04, 3, 0), n(0, -0.04, 3, 2)])))]);
const walk = (x: N, f: (y: N) => void) => { f(x); x.kids.forEach((k) => walk(k, f)); };
function upd(x: N, par: M | null, force: boolean, auto: boolean): number { let c = 0; if (auto) { x.local = comp(x.x, x.y, x.a); x.dirty = true; } if (x.dirty || force) { x.world = par ? mul(par, x.local) : x.local; x.dirty = false; force = true; c = 1; x.hits++; } for (const k of x.kids) c += upd(k, x.world, force, auto); return c; }
function sim(auto: boolean) { const root = build(), per: number[] = []; let total = 0; walk(root, () => total++); for (let f = 0; f < 120; f++) { walk(root, (x) => { if (x.spin && f % x.every === 0) { x.a = (f / 30) * x.spin; x.local = comp(x.x, x.y, x.a); x.dirty = true; } }); per.push(upd(root, null, false, auto)); } return { root, per, total }; }
export default define<{ a: ReturnType<typeof sim>; b: ReturnType<typeof sim> }>({ domain: "engine", seed: 3, params: { frames: 120, nodes: "solar system + static town", cometEvery: 4 }, illustrative: true, animated: false,
  alt: "Left, a small 2D scene graph after 120 frames: a sun with three orbiting bodies and their moons drawn bright, and a town of five houses with doors and roofs drawn dim, each node's brightness showing how often its world matrix was recomputed; the town's nodes were computed once at the start and never again. Right, a bar chart of world-matrix recomputations per frame: with dirty flags only the moving bodies and their moons are counted, with a small bump every fourth frame when the comet moves, while with three.js's default automatic local updates every node is recomputed in every frame.",
  setup: () => ({ a: sim(false), b: sim(true) }),
  draw(g, s) { backdrop(g, "engine"); const p = pal("engine"); const { ctx } = g; const cols = [p.a, p.b, p.glow]; const S = 250, ox = 170, oy = 190;
    const draw = (x: N, par: [number, number] | null) => { const px = ox + x.world[4] * S, py = oy + x.world[5] * S; if (par && x.r) { ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.beginPath(); ctx.moveTo(par[0], par[1]); ctx.lineTo(px, py); ctx.stroke(); } if (x.r) { ctx.globalAlpha = 0.25 + 0.75 * Math.min(1, x.hits / 120); dot(ctx, px, py, x.r, cols[x.c], x.hits > 60 ? 8 : 0); ctx.globalAlpha = 1; } x.kids.forEach((k) => draw(k, x.r ? [px, py] : par ?? [px, py])); };
    draw(s.a.root, null);
    const cx = 345, cw = W - cx - 20, cy = 70, ch = 230, mx = s.a.total; ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.strokeRect(cx, cy, cw, ch); const bw = cw / 120;
    s.b.per.forEach((v, i) => { ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.fillRect(cx + i * bw, cy + ch - (v / mx) * ch, bw - 0.4, (v / mx) * ch); });
    s.a.per.forEach((v, i) => { ctx.fillStyle = p.a; ctx.fillRect(cx + i * bw, cy + ch - (v / mx) * ch, bw - 0.4, (v / mx) * ch); });
    const sum = (a: number[]) => a.reduce((x, y) => x + y, 0); tag(g, "grey: auto local updates, " + sum(s.b.per) + " multiplies", cx + 6, cy + 14, { size: 9, maxW: cw - 8 }); tag(g, "colour: dirty flags, " + sum(s.a.per) + " multiplies", cx + 6, cy + 34, { size: 9, color: p.glow, maxW: cw - 8 });
    tag(g, "recomputed per frame, 120 frames, " + s.a.total + " nodes", cx + cw / 2, cy + ch + 18, { align: "center", size: 9, maxW: cw });
    tag(g, "bright: moved often   dim: static town", 16, 340, { size: 10 });
    vignette(g, 0.18); tag(g, "Dirty flags: only moved nodes and their children get new world matrices", 16, 16, { maxW: 600, color: p.glow }); } });
