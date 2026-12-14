import { define, backdrop, tag, pal, pixels, noise2, fbm, clamp, mix, rrect, ramp, css, hex } from "../../../packages/visuals/src/kit.ts";
// Node-graph compiler, run for real: a six-node material graph (uv -> warp noise -> fbm -> checker mix -> colour ramp -> output) is compiled
// into JavaScript source with the template method: each node has a template with $names; every connected input becomes a generated function
// whose body is the source node's code; names are replaced starting from the LAST $ in the text; node code is emitted once per node.
// The generated source is then compiled with new Function and run for every pixel of the picture; the first lines of it are shown.
type Node = { id: string; kind: string; params: Record<string, number | string>; inputs: Record<string, string> };
const GRAPH: Node[] = [
  { id: "n1", kind: "noise", params: { scale: 3.2 }, inputs: {} },
  { id: "n2", kind: "warp", params: { amount: 0.28 }, inputs: { src: "n3", dist: "n1" } },
  { id: "n3", kind: "fbm", params: { scale: 5, octaves: 4 }, inputs: {} },
  { id: "n4", kind: "checker", params: { cells: 9 }, inputs: {} },
  { id: "n5", kind: "mix", params: { k: 0.3 }, inputs: { a: "n2", b: "n4" } },
  { id: "n6", kind: "ramp", params: {}, inputs: { v: "n5" } },
];
const TEMPLATES: Record<string, string> = {
  noise: "return noise(mul(uv, $scale));",
  fbm: "let s = 0, a = 0.5, q = mul(uv, $scale); for (let i = 0; i < $octaves; i++) { s += a * noise(q); q = mul(q, 2); a *= 0.5; } return s;",
  warp: "const d = $dist(uv); return $src(shift(uv, d * $amount));",
  checker: "return (Math.floor(uv.x * $cells) + Math.floor(uv.y * $cells)) % 2;",
  mix: "return $a(uv) * (1 - $k) + $b(uv) * $k;",
  ramp: "return Math.min(1, Math.max(0, $v(uv) * 0.5 + 0.5));",
};
function compile(graph: Node[], outId: string) { const byId = new Map(graph.map((n) => [n.id, n])); const emitted = new Set<string>(); const defs: string[] = []; const names = new Map<string, string>();
  const replace = (tmpl: string, vars: Record<string, string>) => { let s = tmpl, tail = ""; for (;;) { const p = s.lastIndexOf("$"); if (p < 0) break; const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(s.slice(p + 1)); const name = m ? m[0] : ""; tail = s.slice(p + 1 + name.length) + tail; s = s.slice(0, p) + (vars[name] ?? "/*missing " + name + "*/"); } return s + tail; };
  const gen = (id: string): string => { if (emitted.has(id)) return names.get(id)!; const n = byId.get(id)!; const fn = "o_" + id + "_" + n.kind; names.set(id, fn); emitted.add(id);
    const vars: Record<string, string> = { uv: "uv" }; for (const [k, v] of Object.entries(n.params)) vars[k] = String(v); for (const [k, src] of Object.entries(n.inputs)) vars[k] = gen(src);
    defs.push("function " + fn + "(uv) { " + replace(TEMPLATES[n.kind], vars) + " }"); return fn; };
  const root = gen(outId); return { source: defs.join("\n") + "\nreturn " + root + ";", defs, root }; }
export default define<any>({ domain: "rendering", seed: 6, params: { nodes: GRAPH.length, replaceFrom: "last dollar sign", emitOncePerNode: true }, illustrative: true, animated: false,
  alt: "A node graph of six boxes on the left (noise, fbm, warp, checker, mix, ramp) connected by lines, the compiled shader source in small type in the middle, and the texture that the compiled code produces on the right: warped cloud noise blended with a checker pattern and mapped through a colour ramp.",
  setup() { const c = compile(GRAPH, "n6"); const n = noise2(12); const noise = (x: number | { x: number; y: number }, y?: number) => 0; void n; void noise; const nz = noise2(12); return { c, nz }; },
  draw(g, S) { backdrop(g, "rendering", false); const { ctx } = g; const p = pal("rendering"); const nz = S.nz as (x: number, y: number) => number;
    const mul = (a: any, k: number) => ({ x: a.x * k, y: a.y * k }); const shift = (u: any, k: number) => ({ x: u.x + k, y: u.y + k * 0.7 });
    let fn: any = () => 0; try { fn = new Function("noise", "mul", "shift", S.c.source)((p2: any) => nz(p2.x, p2.y), mul, shift); } catch (e) { fn = () => 0; }
    const pos = [[16, 70], [16, 185], [100, 128], [100, 244], [184, 186], [184, 90]]; const boxes: Record<string, number[]> = { n1: [16, 232], n3: [16, 80], n2: [92, 150], n4: [92, 236], n5: [168, 190], n6: [168, 100] }; void pos;
    const cols: Record<string, string> = { noise: "#4aa3ff", fbm: "#7be0a0", warp: "#ffd36b", checker: "#ff7a59", mix: "#9b7bff", ramp: "#e6edf3" };
    ctx.lineWidth = 1.5; for (const n of GRAPH) for (const src of Object.values(n.inputs)) { const a = boxes[src], b = boxes[n.id]; ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.beginPath(); ctx.moveTo(a[0] + 56, a[1] + 14); ctx.bezierCurveTo(a[0] + 80, a[1] + 14, b[0] - 20, b[1] + 14, b[0], b[1] + 14); ctx.stroke(); }
    for (const n of GRAPH) { const b = boxes[n.id]; ctx.fillStyle = "rgba(10,16,24,0.9)"; rrect(ctx, b[0], b[1], 56, 28, 6); ctx.fill(); ctx.strokeStyle = cols[n.kind]; ctx.stroke(); ctx.fillStyle = cols[n.kind]; ctx.font = "600 9.5px ui-sans-serif, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(n.kind, b[0] + 28, b[1] + 17); }
    tag(g, "node graph", 130, 56, { size: 10, align: "center", maxW: 120 });
    ctx.fillStyle = "rgba(6,9,14,0.75)"; rrect(ctx, 242, 70, 210, 232, 8); ctx.fill(); ctx.textAlign = "left"; ctx.font = "7.4px ui-monospace, Menlo, monospace"; const lines = S.c.defs.map((d: string) => d.replace(/ \{ /, " {\n  ").replace(/; /g, ";\n  ")).join("\n").split("\n"); let y = 84; for (const l of lines.slice(0, 26)) { const t = l.length > 46 ? l.slice(0, 45) + "…" : l; ctx.fillStyle = /^function/.test(l) ? "#ffd36b" : "#cbd6e2"; ctx.fillText(t, 250, y); y += 9; }
    tag(g, "generated source (first lines)", 347, 56, { size: 10, align: "center", maxW: 200 });
    const R = ramp([[0, "#1c2b4a"], [0.35, "#3d6fa8"], [0.5, "#e8c987"], [0.75, "#c05a3c"], [1, "#fff2d6"]]); pixels(g, 464, 70, 168, 168, (u, v, o) => { const val = fn({ x: u, y: v }); const c = R(val); o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; }, 0.8); tag(g, "run per pixel", 548, 56, { size: 10, align: "center", maxW: 140 }); tag(g, "each node emitted once, names replaced from the last $", 552, 262, { size: 8.5, align: "center", maxW: 150 }); void css; void hex; void p; void mix; void clamp; void fbm; } });
