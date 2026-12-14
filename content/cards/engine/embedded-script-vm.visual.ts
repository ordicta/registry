import { define, backdrop, tag, hex, css, clamp } from "../../../packages/visuals/src/kit.ts";
// Left: a real slot-patching field cache. Small hash tables (8 nodes, string keys hashed, collisions go to a free node from the end, as in a chained scatter
// table) are read by three call sites. Each site keeps one predicted node in its own instruction and rewrites it after a miss. A site that always sees
// the same table shape misses once and then always hits; a site that alternates between two shapes misses every time.
// Right: an incremental collector paced from allocation. Heap grows with garbage; once the trigger is crossed it marks, runs the atomic phase, sweeps and falls back.
const NODES = 8, MASK = NODES - 1;
const hashS = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % NODES; };
type Tab = { key: (string | null)[]; val: number[] };
const mk = (keys: string[]): Tab => { const t: Tab = { key: Array(NODES).fill(null), val: Array(NODES).fill(0) }; let lastFree = NODES; keys.forEach((k, i) => { let p = hashS(k); if (t.key[p] !== null) { do { lastFree--; } while (lastFree >= 0 && t.key[lastFree] !== null); p = lastFree; } t.key[p] = k; t.val[p] = i + 1; }); return t; };
const find = (t: Tab, k: string) => t.key.indexOf(k);
const SHAPES = [mk(["x", "y", "hp", "id", "vx"]), mk(["xp", "hp", "id", "x", "y"]), mk(["xp", "z", "hp", "id", "vx"])];
export default define<any>({ domain: "engine", seed: 3, params: { nodes: NODES, sites: 3 }, illustrative: true, animated: true, seconds: 12, stillAt: 0.78,
  alt: "Left: three rows of dots for three script call sites reading the field hp. The first site sees tables of one shape: one red miss then all green hits. The second alternates between two table shapes: every dot is red. The third sees mostly one shape with an occasional other: green with a few red. Right: a heap-size chart in megabytes that climbs as garbage accumulates, with a dashed goal line and a trigger line; after the trigger a blue mark band, a short atomic mark, an amber sweep band, then a drop in heap size, repeating.",
  setup() { // run the three sites for 120 executions
    const sites = [0, 1, 2].map(() => ({ c: 0, trace: [] as boolean[] })); let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 120; i++) { const picks = [0, i % 2 === 0 ? 0 : 1, rnd() < 0.15 ? 2 : 0]; picks.forEach((sh, s) => { const t = SHAPES[sh]; const site = sites[s]; const n = site.c & MASK; const hit = t.key[n] === "hp"; if (!hit) site.c = find(t, "hp"); site.trace.push(hit); }); }
    // collector: trigger = goal - (allocation rate over the last cycle's gap * mark duration + PI correction), clamped to [used, goal]
    const LIVE = 2.0, GOAL = 2.0, MUL = 2.2, RATE = 3.0; const pts: { t: number; heap: number; st: number; atomic?: boolean }[] = []; const goalLine = LIVE * GOAL;
    let heap = LIVE, thr = 3.0, st = 0, markWork = 0, sweepWork = 0, cycleStart = 0, endSize = LIVE, endT = 0, atomicSize = 0, atomicT = 0; const errs: number[] = [];
    for (let ms = 0; ms <= 12000; ms += 10) { const t = ms / 1000; const alloc = RATE * 0.01 * (0.7 + 0.3 * Math.sin(t * 2.1)); heap += alloc; let atomic = false;
      if (st === 0 && heap >= thr) { st = 1; cycleStart = t; markWork = 0; }
      if (st === 1) { markWork += alloc * MUL * 3; if (markWork >= LIVE * 1.6) { st = 2; atomicSize = heap; atomicT = t; atomic = true; } }
      else if (st === 2) { st = 3; sweepWork = 0; }
      else if (st === 3) { sweepWork += alloc * MUL * 3; if (sweepWork >= heap * 0.8) { heap = LIVE + 0.15; st = 0; const err = atomicSize - goalLine; errs.push(err); if (errs.length > 8) errs.shift(); const Kp = 0.45 * 0.9, Ki = 0.54 * 0.9 / (0.8 * 2.5); const sum = errs.reduce((a, b) => a + b, 0);
          const gap = atomicT - endT; const rate = gap > 0.001 ? Math.max(0, atomicSize - endSize) / gap : 0; const expected = (atomicT - cycleStart) * rate; thr = clamp(goalLine - (expected + Kp * err + Ki * sum), heap, goalLine); endT = t; endSize = heap; } }
      pts.push({ t, heap, st, atomic }); }
    return { sites, pts, goalLine }; },
  draw(g, S) { backdrop(g, "engine", false); const { ctx } = g; const T = g.still ? 0.78 : g.t; const n = Math.max(2, Math.round(T * 120)); const trace = (s: number) => S.sites[s].trace as boolean[];
    // left panel
    const lx = 26, ly = 54, lw = 290; tag(g, "field cache: one guess per call site, rewritten on a miss", lx + lw / 2, 26, { size: 9.5, align: "center", maxW: lw + 20 });
    const names = ["site A: same shape every time", "site B: two shapes alternate", "site C: mostly one shape"]; const D = 2.35;
    for (let s = 0; s < 3; s++) { const y = ly + s * 82; ctx.fillStyle = "rgba(255,255,255,0.04)"; ctx.fillRect(lx, y, lw, 66); ctx.fillStyle = "#c8d4e3"; ctx.font = "600 9px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillText(names[s], lx + 6, y + 12);
      const tr = trace(s).slice(0, n); const cols = 60; const start = Math.max(0, tr.length - cols * 2); let hits = 0; tr.forEach((h) => { if (h) hits++; });
      for (let i = start; i < tr.length; i++) { const j = i - start; const x = lx + 6 + (j % cols) * 4.7, yy = y + 24 + Math.floor(j / cols) * 14; ctx.fillStyle = tr[i] ? "#6ee7b7" : "#ff6b6b"; ctx.beginPath(); ctx.arc(x + 2, yy + 3, 2.1, 0, 6.3); ctx.fill(); }
      ctx.fillStyle = "#8b9bb0"; ctx.textAlign = "right"; ctx.fillText(Math.round((100 * hits) / Math.max(1, tr.length)) + "% hits", lx + lw - 6, y + 12); void D; }
    tag(g, "green = predicted node held the key, red = miss, then patched", lx + lw / 2, 318, { size: 9, align: "center", maxW: lw + 20, color: "#8b9bb0" });
    // right panel
    const rx = 350, ry = 54, rw = 264, rh = 216; tag(g, "incremental collector paced by allocation", rx + rw / 2, 26, { size: 9.5, align: "center", maxW: rw + 20 });
    ctx.fillStyle = "rgba(255,255,255,0.04)"; ctx.fillRect(rx, ry, rw, rh); const W = 4.0; const t0 = Math.max(0, T * 12 - W); const maxH = 5.4; const Y = (h: number) => ry + rh - (h / maxH) * rh; const X = (t: number) => rx + ((t - t0) / W) * rw;
    const cols2 = ["#8b9bb0", "#60a5fa", "#60a5fa", "#fbbf24"]; ctx.save(); ctx.beginPath(); ctx.rect(rx, ry, rw, rh); ctx.clip();
    const pts = S.pts as { t: number; heap: number; st: number }[]; const upto = Math.floor(T * 12 * 100);
    for (let i = Math.max(1, Math.floor(t0 * 100)); i <= Math.min(upto, pts.length - 1); i++) { const a = pts[i - 1], b = pts[i]; ctx.fillStyle = b.st === 0 ? "rgba(139,155,176,0.25)" : b.st === 3 ? "rgba(251,191,36,0.5)" : "rgba(96,165,250,0.5)"; ctx.fillRect(X(a.t), Y(b.heap), Math.max(1, X(b.t) - X(a.t) + 0.5), rh - (Y(b.heap) - ry)); }
    for (let i = Math.max(1, Math.floor(t0 * 100)); i <= Math.min(upto, pts.length - 1); i++) if (pts[i].atomic) { ctx.fillStyle = "#ffffff"; ctx.fillRect(X(pts[i].t) - 0.5, ry, 1.2, rh); ctx.beginPath(); ctx.arc(X(pts[i].t), Y(pts[i].heap), 3, 0, 6.3); ctx.fill(); }
    ctx.restore(); ctx.strokeStyle = "rgba(255,107,107,0.8)"; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(rx, Y(S.goalLine)); ctx.lineTo(rx + rw, Y(S.goalLine)); ctx.stroke(); ctx.setLineDash([]); void cols2;
    ctx.strokeStyle = "rgba(110,231,183,0.7)"; ctx.setLineDash([2, 3]); ctx.beginPath(); const lastp = pts[Math.min(upto, pts.length - 1)]; void lastp; ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#ff9a9a"; ctx.font = "600 9px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillText("goal: 200% of live", rx + 4, Y(S.goalLine) - 4); ctx.fillStyle = "#8b9bb0"; ctx.fillText("MB", rx + 4, ry + 10);
    tag(g, "grey: idle   blue: mark   white: atomic   amber: sweep", rx + rw / 2, ry + rh + 16, { size: 9, align: "center", maxW: rw + 20, color: "#8b9bb0" }); tag(g, "both run on illustrative constants, measured live", rx + rw / 2, 318, { size: 9, align: "center", maxW: rw + 20, color: "#8b9bb0" }); } });
