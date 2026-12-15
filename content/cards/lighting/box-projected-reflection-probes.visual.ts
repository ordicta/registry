import { define, backdrop, tag, vignette, pal, pixels, type RGB, type V3 } from "../../../packages/visuals/src/kit.ts";
// Box-projected reflection probe following Godot's reflection_process (scene_forward_lights_inc.glsl, MIT), ported:
// a box room with patterned walls and a mirror-like floor, ray traced. The "probe" is the room as seen from its centre;
// a reflected ray is looked up either along its raw direction from the centre (left) or along the direction from the
// centre to where the ray actually leaves the box (right, box projection). Only the right half lines up with the walls.
const EXT: V3 = [4, 2.4, 4];
const exitT = (p: V3, d: V3) => Math.min(...[0, 1, 2].map((i) => (d[i] > 0 ? (EXT[i] - p[i]) / d[i] : d[i] < 0 ? (-EXT[i] - p[i]) / d[i] : Infinity)));
function wall(q: V3): RGB { const ax = [0, 1, 2].reduce((b, i) => (Math.abs(Math.abs(q[i]) - EXT[i]) < Math.abs(Math.abs(q[b]) - EXT[b]) ? i : b), 0);
  const base: RGB[] = [[0.85, 0.45, 0.25], [0.3, 0.55, 0.9], [0.9, 0.85, 0.75], [0.25, 0.25, 0.3], [0.4, 0.75, 0.45], [0.75, 0.4, 0.7]]; const c = base[ax * 2 + (q[ax] > 0 ? 0 : 1)];
  const [u, v] = ax === 0 ? [q[2], q[1]] : ax === 1 ? [q[0], q[2]] : [q[0], q[1]]; const stripe = Math.abs(Math.sin(u * 2.2)) > 0.92 || Math.abs(Math.sin(v * 2.2)) > 0.92 ? 0.35 : 1; const win = Math.abs(u) < 1 && v > -0.6 && v < 1.4 && ax !== 1 ? 1.6 : 1;
  return [c[0] * stripe * win, c[1] * stripe * win, c[2] * stripe * win]; }
const probe = (d: V3): RGB => { const t = exitT([0, 0, 0], d); return wall([d[0] * t, d[1] * t, d[2] * t]); };
const norm = (v: V3): V3 => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
export default define<{ eye: V3 }>({ domain: "lighting", seed: 1, params: { boxHalfExtents: "4,2.4,4", capture: "room centre", floorReflectance: 0.6 }, illustrative: true, animated: false,
  alt: "A ray-traced room with coloured, striped walls and a shiny floor, split down the middle. On the left, the floor reflects the cube map looked up along the raw reflected direction, so the reflected stripes and the bright window do not meet the real walls and appear shifted and stretched. On the right, the same floor uses box projection, and the reflected stripes and window line up with the walls where they meet the floor.",
  setup: () => ({ eye: [0.6, 0.6, 3.6] }),
  draw(g, s) { backdrop(g, "lighting", false); const p = pal("lighting"); const tgt: V3 = [-0.3, -1.6, -1.5]; const f = norm([tgt[0] - s.eye[0], tgt[1] - s.eye[1], tgt[2] - s.eye[2]]); const r = norm([-f[2], 0, f[0]]); const up: V3 = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    for (const [x0, proj] of [[16, false], [324, true]] as [number, boolean][]) {
      pixels(g, x0, 40, 300, 300, (u, v, out) => { const sx = (u - 0.5) * 1.5, sy = (0.5 - v) * 1.5; const d = norm([f[0] + r[0] * sx + up[0] * sy, f[1] + r[1] * sx + up[1] * sy, f[2] + r[2] * sx + up[2] * sy]); const t = exitT(s.eye, d); const q: V3 = [s.eye[0] + d[0] * t, s.eye[1] + d[1] * t, s.eye[2] + d[2] * t];
        let c = wall(q); if (Math.abs(q[1] + EXT[1]) < 1e-4) { const rd: V3 = [d[0], -d[1], d[2]]; let ref: RGB; if (proj) { const te = exitT(q, rd); ref = probe(norm([q[0] + rd[0] * te, q[1] + rd[1] * te, q[2] + rd[2] * te])); } else ref = probe(rd); const tile = (Math.floor(q[0] * 1.5) + Math.floor(q[2] * 1.5)) & 1 ? 0.16 : 0.1; c = [tile + ref[0] * 0.6, tile + ref[1] * 0.6, tile + ref[2] * 0.6]; }
        out[0] = c[0] * 0.85; out[1] = c[1] * 0.85; out[2] = c[2] * 0.85; }, 0.7);
      tag(g, proj ? "box-projected lookup" : "raw direction lookup", x0 + 150, 330, { align: "center", size: 11, color: proj ? p.glow : "#eaf1f8" }); }
    vignette(g, 0.15); tag(g, "Reflection probe on a shiny floor: raw cube-map lookup (left) vs box projection (right)", 16, 16, { maxW: 600, color: p.glow }); } });
