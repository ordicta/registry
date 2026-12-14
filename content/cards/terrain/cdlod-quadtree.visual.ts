import { define, backdrop, tag, pal, dot, glowLine, rrect, pixels, noise2, fbm, clamp, mix, rng, ease, smooth } from "../../../packages/visuals/src/kit.ts";
// CDLOD selection and morphing, run for real in plan view: a 6-level quadtree over 512 m (leaf 16 m, base range 40 m,
// range doubling per level), nodes selected by box distance to a moving camera, each drawn as an 8x8 patch whose odd
// vertices slide onto even ones as the camera nears the edge of the node's range (morph colour from blue 0 to orange 1).
const LEAF = 16, LEVELS = 6, BASE = 40, N = 8, HALF = 256;
type Node = { x: number; z: number; lvl: number };
function select(cx: number, cz: number): Node[] { const out: Node[] = []; const boxD = (x: number, z: number, s: number) => { const dx = Math.max(x - cx, 0, cx - (x + s)), dz = Math.max(z - cz, 0, cz - (z + s)); return Math.hypot(dx, dz); };
  const rec = (lvl: number, ix: number, iz: number): boolean => { const s = LEAF * (1 << lvl); const x = -HALF + ix * s, z = -HALF + iz * s; const range = BASE * (1 << lvl); const d = boxD(x, z, s); if (lvl !== LEVELS - 1 && d > range) return false; if (lvl === 0 || d > range * 0.5) { out.push({ x, z, lvl }); return true; }
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) if (!rec(lvl - 1, ix * 2 + i, iz * 2 + j)) out.push({ x: -HALF + (ix * 2 + i) * (s / 2), z: -HALF + (iz * 2 + j) * (s / 2), lvl: lvl - 1 }); return true; };
  const top = 512 / (LEAF * (1 << (LEVELS - 1))); for (let j = 0; j < top; j++) for (let i = 0; i < top; i++) rec(LEVELS - 1, i, j); return out; }
export default define<{}>({ domain: "terrain", seed: 3, params: { leaf: LEAF, levels: LEVELS, baseRange: BASE, patchQuads: N }, illustrative: false, animated: true, seconds: 12, stillAt: 0.2,
  alt: "A top-down square of terrain patches drawn as wireframe grids. Around a moving camera dot the patches are small and dense; further away they double in size ring by ring. Near the outer edge of each ring the grid lines slide together and turn orange, so where a fine patch meets a coarse one their vertices line up exactly.",
  setup() { return {}; },
  draw(g) { backdrop(g, "terrain", false); const { ctx } = g; const a = g.t * Math.PI * 2; const cx = 120 * Math.cos(a), cz = 70 * Math.sin(a * 2); const sc = 320 / 512, ox = 160, oy = 20;
    const nodes = select(cx, cz); const P = (x: number, z: number): [number, number] => [ox + (x + HALF) * sc, oy + (z + HALF) * sc];
    for (const n of nodes) { const s = LEAF * (1 << n.lvl), sp = s / N; const range = BASE * (1 << n.lvl); const ms = mix(n.lvl === 0 ? 0 : 0.5 * range, range, 0.65), me = 0.98 * range;
      const vx = (i: number, j: number): [number, number] => { let x = n.x + i * sp, z = n.z + j * sp; const k = clamp((Math.hypot(x - cx, z - cz) - ms) / (me - ms)); x -= (i & 1) * k * sp; z -= (j & 1) * k * sp; return P(x, z); };
      const kc = clamp((Math.hypot(n.x + s / 2 - cx, n.z + s / 2 - cz) - ms) / (me - ms)); ctx.strokeStyle = "rgba(" + Math.round(mix(110, 255, kc)) + "," + Math.round(mix(170, 150, kc)) + "," + Math.round(mix(255, 70, kc)) + ",0.55)"; ctx.lineWidth = 0.6;
      ctx.beginPath(); for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const p = vx(i, j); if (i < N) { const q = vx(i + 1, j); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); } if (j < N) { const q = vx(i, j + 1); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); } } ctx.stroke();
      const [a0, b0] = P(n.x, n.z); ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 1; ctx.strokeRect(a0, b0, s * sc, s * sc); }
    const [px, py] = P(cx, cz); dot(ctx, px, py, 5, "#ffffff", 10);
    tag(g, nodes.length + " patches, one instanced grid", 18, 22, { maxW: 260 }); tag(g, "orange: morphing to the coarser grid", 622, 22, { align: "right", size: 10, maxW: 240 }); } });
