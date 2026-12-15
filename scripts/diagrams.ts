// Writes content/cards/<domain>/<slug>.svg for every card from packages/diagrams and sets the card's diagram front matter.
import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { parse, stringify } from "yaml";
import { DIAGRAMS } from "../packages/diagrams/src/index.ts";
import { outline } from "../packages/diagrams/src/outline.ts";
import { loadCards } from "../packages/core/src/cards.ts";
// Interactive demos (apps/web/src/demos). animated: the technique unfolds over time, so the demo plays by default.
export const DEMO_FOR: Record<string, string> = {
  "voxels.dda-grid-traversal": "dda", "voxels.binary-greedy-meshing": "greedy", "terrain.particle-hydraulic-erosion": "erosion",
  "water.fft-ocean": "ocean", "procedural.noise-simplex": "noise", "procedural.fractal-noise": "fbm", "procedural.wave-function-collapse": "wfc",
  "physics.gjk-closest-point": "gjk", "networking.rollback": "rollback", "ai.navmesh-pathfinding": "navmesh", "audio.lookahead-scheduling": "lookahead",
  "ecs.sparse-set-storage": "sparse-set", "vegetation.procedural-tree": "tree",
  "tooling.fixed-timestep": "timestep", "ai.behaviour-trees": "btree", "physics.xpbd-distance-constraints": "xpbd",
  "procedural.poisson-disk-sampling": "poisson", "animation.ccd-inverse-kinematics": "ccd",
  "rendering.cascaded-shadow-maps": "csm", "animation.linear-blend-skinning": "skinning", "ai.boids-flocking": "boids",
  "voxels.morton-codes": "morton", "rendering.octahedral-normal-encoding": "octa",
  "voxels.marching-cubes": "mcubes", "rendering.frustum-culling": "frustum", "rendering.aces-filmic-tone-mapping": "tonemap",
  "rendering.screen-space-ambient-occlusion": "ssao", "rendering.mip-chain-bloom": "bloom",
  "networking.snapshot-interpolation": "snapinterp", "animation.critically-damped-spring": "spring", "physics.stable-fluids": "fluid",
  "ai.goal-oriented-action-planning": "goap", "procedural.worley-noise": "worley",
  "animation.fabrik-inverse-kinematics": "fabrik", "voxels.dual-contouring": "dualcontour", "ai.utility-ai": "utility",
  "ai.flow-field-pathfinding": "flowfield", "physics.spatial-hash-grid": "spatialhash",
  "animation.dual-quaternion-skinning": "dqs", "animation.motion-matching": "motionmatch", "terrain.geometry-clipmaps": "clipmap",
  "networking.client-side-prediction": "prediction", "rendering.visibility-buffer": "visbuffer",
  "ai.htn-planning": "htn", "rendering.parallax-occlusion-mapping": "pom", "rendering.dual-kawase-blur": "kawase",
  "lighting.restir": "restir", "rendering.gpu-driven-indirect-draws": "indirect",
  "rendering.screen-space-reflections": "ssr", "physics.sweep-and-prune": "sap", "rendering.octahedral-impostors": "impostor",
  "water.gerstner-waves": "gerstner", "procedural.l-systems": "lsystem",
  "ai.jump-point-search": "jps", "rendering.triplanar-mapping": "triplanar", "procedural.cellular-automata-caves": "cave",
  "geometry.delaunay-triangulation": "delaunay", "rendering.sdf-sphere-tracing": "spheretrace",
  "ai.orca-collision-avoidance": "orca", "rendering.sdf-text": "sdftext", "ai.shadowcasting-fov": "shadowcast",
  "rendering.fxaa": "fxaa", "animation.catmull-rom-splines": "catmullrom",
  "physics.separating-axis-test": "sat", "animation.quaternion-slerp": "slerp", "animation.two-bone-ik": "twobone",
  "procedural.marching-squares": "msquares", "voxels.flood-fill-lighting": "floodlight",
  "animation.inertialization": "inertia", "geometry.quickhull": "quickhull", "ai.monte-carlo-tree-search": "mcts",
  "voxels.palette-compression": "palette", "physics.time-of-impact": "toi",
  "geometry.ear-clipping-triangulation": "earclip", "physics.island-sleeping": "islands", "geometry.vertex-cache-optimization": "vcache",
  "lighting.spherical-harmonics-irradiance": "shirradiance", "rendering.percentage-closer-soft-shadows": "pcss",
  "engine.generational-slot-map": "slotmap", "geometry.ray-triangle-intersection": "raytri", "procedural.pcg-random": "pcg",
  "rendering.oklab-colour-space": "oklab", "engine.spsc-ring-buffer": "spsc",
  "rendering.bc1-block-compression": "bc1", "rendering.per-pixel-motion-blur": "motionblur", "rendering.depth-of-field-hexagonal-bokeh": "bokeh",
  "geometry.parallel-transport-frames": "ptframes", "geometry.vertex-tangent-generation": "tangents",
  "rendering.reversed-z-depth": "revz", "rendering.weighted-blended-oit": "oit", "rendering.jump-flood-distance-field": "jfa",
  "geometry.projected-mesh-decals": "decal", "animation.blend-space-2d": "blendspace",
  "lighting.ltc-area-lights": "ltc", "rendering.variance-shadow-maps": "vsm", "rendering.hashed-alpha-testing": "alphahash",
  "animation.morph-targets": "morph", "ai.steering-behaviours": "steering",
  "rendering.lut-colour-grading": "lut", "rendering.exponential-height-fog": "heightfog", "ai.fuzzy-logic": "fuzzy",
  "animation.additive-blending": "additive", "ecs.change-detection": "changeticks",
  "ai.finite-state-machine": "fsm", "procedural.herringbone-wang-tiles": "hbwang", "rendering.screen-space-contact-shadows": "contactshadow",
  "rendering.specular-antialiasing": "specaa", "rendering.output-dithering": "dither",
  "rendering.hex-tiling": "hextile", "animation.aim-ik-look-at": "aimik", "audio.distance-attenuation-doppler": "doppler",
  "engine.transform-dirty-flags": "dirtyxform", "ai.dijkstra-safety-maps": "safetymap",
  "voxels.surface-nets": "surfnets", "physics.epa-penetration-depth": "epa", "networking.bit-packing-serialization": "bitpack",
  "rendering.screen-space-god-rays": "godrays", "animation.root-motion-extraction": "rootmotion",
  "voxels.voxel-aabb-sweep": "aabbsweep", "rendering.histogram-auto-exposure": "autoexpo", "networking.ping-clock-estimation": "clocksync",
  "animation.easing-functions": "easing",
  "atmosphere.preetham-analytic-sky": "prsky", "lighting.box-projected-reflection-probes": "boxproj", "gameplay.stick-dead-zones": "deadzone",
  "rendering.soft-particles-depth-fade": "softpart", "geometry.static-kd-tree": "kdbush",
  "water.flow-maps": "flowmap", "procedural.curl-noise": "curlnoise", "procedural.alias-method-sampling": "alias",
  "rendering.screen-space-wide-lines": "widelines", "engine.bump-arena-allocator": "bumparena",
  "ai.hpa-hierarchical-pathfinding": "hpa", "rendering.depth-aware-bilateral-upsampling": "bilup", "geometry.ray-box-slab-test": "slab",
  "geometry.half-edge-mesh": "halfedge", "physics.shape-matching-soft-bodies": "shapematch",
  "animation.swing-twist-decomposition": "swingtwist", "physics.speculative-contacts": "speculative", "physics.constraint-graph-colouring": "graphcolour",
  "rendering.planar-reflections-oblique-clipping": "oblique", "lighting.tetrahedral-probe-interpolation": "tetprobe",
  "rendering.shadow-bias-normal-offset": "normaloffset", "physics.semi-implicit-euler": "symplectic", "engine.hashed-string-ids": "fnvhash",
  "rendering.separable-subsurface-scattering": "sss", "ecs.deferred-command-queues": "cmdqueue",
  "rendering.froxel-volumetric-fog": "froxelfog", "water.heightfield-water-ripples": "hfwater", "physics.polygon-mass-properties": "polymass",
  "voxels.triangle-mesh-voxelisation": "trivox", "geometry.catmull-clark-subdivision": "catmark",
  "gameplay.one-euro-filter": "oneeuro", "ecs.double-buffered-messages": "dbmsg", "rendering.point-light-cube-shadows": "cubeshadow",
  "engine.bounded-mpmc-queue": "mpmc", "audio.biquad-filters": "biquad",
  "audio.freeverb-reverb": "freeverb", "audio.virtual-voices": "vvoice", "geometry.bresenham-lines": "bresenham",
  "ui.nine-slice-scaling": "nineslice", "rendering.single-pass-downsampler": "spd",
  "procedural.bsp-room-partition": "bsp", "procedural.halton-low-discrepancy": "halton", "rendering.matcap-shading": "matcap",
  "geometry.polygon-offsetting": "polyoffset", "lighting.windowed-light-falloff": "lightfalloff",
  "geometry.ramer-douglas-peucker": "rdp", "geometry.chaikin-corner-cutting": "chaikin", "geometry.de-casteljau-bezier": "decasteljau",
  "rendering.kuwahara-filter": "kuwahara", "rendering.barycentric-wireframe": "barywire",
  "engine.hierarchical-timing-wheel": "timewheel", "rendering.deferred-shading": "deferred", "physics.falling-sand-cellular-automaton": "fallsand",
  "animation.weighted-clip-crossfade": "crossfade", "physics.segment-closest-points": "segdist",
  "geometry.sutherland-hodgman-clipping": "polyclip", "rendering.agx-tone-mapping": "agx", "procedural.gray-scott-reaction-diffusion": "grayscott",
  "ai.alpha-beta-minimax": "alphabeta", "engine.half-float-packing": "halffloat",
  "voxels.vdb-hierarchical-grid": "vdbtree", "animation.skeleton-retargeting": "retarget", "rendering.lens-flare-occlusion": "lensflare",
  "geometry.overdraw-optimization": "overdraw", "ai.navmesh-path-corridor": "corridor",
  "ai.ballistic-firing-solution": "ballistic", "engine.swiss-table-hash-map": "swisstable", "rendering.reoriented-normal-blending": "rnmblend", "voxels.chunk-visibility-cave-culling": "caveculling", "animation.gltf-cubic-spline-keyframes": "cubicspline",
  "rendering.smaa-morphological-antialiasing": "smaa", "geometry.approximate-convex-decomposition": "vhacd", "tooling.uv-atlas-generation": "uvatlas", "physics.flip-fluid": "flip", "geometry.generalised-winding-numbers": "winding",
  "physics.minkowski-portal-refinement": "mpr", "geometry.loop-subdivision": "loopsub", "rendering.alpha-coverage-mipmaps": "alphacov", "procedural.mesh-surface-sampling": "surfsample", "geometry.shadow-index-buffer": "shadowidx",
};
// Platform maths libraries differ in the last bits, so a coordinate that sits within floating-point noise of a
// rounding boundary can print 0.1 apart on different machines. Treat such an SVG as unchanged.
const NUM = /-?\d+(?:\.\d+)?/g;
function sameUpToRounding(a: string, b: string) {
  if (a.replace(NUM, "#") !== b.replace(NUM, "#")) return false;
  const na = a.match(NUM) ?? [], nb = b.match(NUM) ?? [];
  return na.length === nb.length && na.every((x, i) => Math.abs(Number(x) - Number(nb[i])) <= 0.1 + 1e-9);
}
async function writeSvg(file: string, svg: string) {
  if (existsSync(file)) { const prev = await readFile(file, "utf8"); if (prev === svg || sameUpToRounding(prev, svg)) return; }
  await writeFile(file, svg);
}
// Replace one "  key: value" line inside a top-level block, or add it at the end of that block.
function setInBlock(lines: string[], block: string, key: string, value: string) {
  const start = lines.findIndex((l) => l === block + ":" || l.startsWith(block + ": ") || l.startsWith(block + ":\t"));
  const line = "  " + key + ": " + value;
  if (start < 0) return false;
  let end = start + 1; while (end < lines.length && (lines[end].startsWith("  ") || lines[end].trim() === "")) end++;
  for (let i = start + 1; i < end; i++) if (lines[i].startsWith("  " + key + ":")) { lines[i] = line; return true; }
  let at = end; while (at > start + 1 && lines[at - 1].trim() === "") at--;
  lines.splice(at, 0, line); return true;
}
function insertBlock(lines: string[], block: string, body: string[], before: string[]) {
  const text = [block + ":", ...body];
  for (const b of before) { const i = lines.findIndex((l) => l === b + ":" || l.startsWith(b + ": ")); if (i >= 0) { lines.splice(i, 0, ...text); return; } }
  lines.push(...text);
}
const scalar = (v: string) => stringify(v, { lineWidth: 0 }).replace(/\n$/, "");
function updateFrontMatter(text: string, file: string, alt: string, demo: { id: string; animated: boolean } | undefined, fm: any) {
  const lines = text.split("\n");
  if (fm.diagram?.file !== file || fm.diagram?.alt !== alt || !fm.diagram) {
    if (!lines.some((l) => l === "diagram:" || l.startsWith("diagram:"))) insertBlock(lines, "diagram", [], ["demo", "references", "implementations", "related", "attribution", "provenance", "updated"]);
    if (fm.diagram?.file !== file) setInBlock(lines, "diagram", "file", file);
    if (fm.diagram?.alt !== alt) setInBlock(lines, "diagram", "alt", scalar(alt));
  }
  if (demo && (fm.demo?.id !== demo.id || fm.demo?.animated !== demo.animated)) {
    if (!lines.some((l) => l === "demo:" || l.startsWith("demo:"))) insertBlock(lines, "demo", [], ["references", "implementations", "related", "attribution", "provenance", "updated"]);
    if (fm.demo?.id !== demo.id) setInBlock(lines, "demo", "id", demo.id);
    if (fm.demo?.animated !== demo.animated) setInBlock(lines, "demo", "animated", String(demo.animated));
  }
  return lines.join("\n");
}
const { cards } = await loadCards();
const missing = Object.keys(DEMO_FOR).filter((id) => !cards.some((c) => c.id === id)); if (missing.length) { console.error("demo for unknown card", missing); process.exit(1); }
let n = 0;
for (const c of cards) {
  // Cards written from the discovery pointer queue get an outline diagram until a hand-drawn one is added to packages/diagrams.
  const d = (DIAGRAMS as any)[c.id] ?? (c.provenance.seed?.startsWith("blueprintbin") ? outline(c) : null); if (!d) { console.error("NO DIAGRAM", c.id); continue; }
  const slug = c.id.split(".").slice(1).join(".");
  await writeSvg(c.file.replace(/\.md$/, ".svg"), d.svg() + "\n");
  const raw = await readFile(c.file, "utf8"); const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)!;
  // Edit only the diagram (and demo) entries in place. Re-serialising the whole front matter used to
  // drop keys the order list did not know (leave_alone, discovered_via) and restyle quotes and lists.
  const fm = parse(m[1]);
  const demo = DEMO_FOR[c.id];
  const next = updateFrontMatter(m[1], slug + ".svg", d.alt, demo ? { id: demo, animated: demo !== "sparse-set" } : fm.demo, fm);
  if (next !== m[1]) await writeFile(c.file, "---\n" + next + "\n---\n" + m[2]);
  n++;
}
console.log("diagrams written", n, "of", cards.length);
