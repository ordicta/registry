import { svg, rect, line, circle, text, pline, title, poly } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};
type P = [number, number];

D["geometry.ear-clipping-triangulation"] = { alt: "Left, a seven-sided polygon with a square hole. A dashed purple line joins the hole's leftmost corner to the outer edge, making one ring. One corner is shaded blue as an ear: its corner is convex and no other vertex lies inside the triangle. Another corner is marked orange as rejected because it bends inwards (reflex). Right, the steps of mapbox/earcut: link the ring as a doubly linked list, bridge holes from their leftmost point, then walk the ring testing corners, cutting off each ear as a triangle, until three vertices are left.", svg: () => {
  let o = title("Ear clipping triangulation", "Cut off one convex corner at a time until only triangles are left; holes are joined by a bridge first");
  o += rect(24, 70, 360, 270, "fl", 10);
  const pg: P[] = [[70, 250], [110, 110], [210, 90], [250, 160], [330, 120], [350, 290], [180, 310]];
  o += poly(pg, "sk", 2) + poly([[160, 180], [230, 180], [230, 240], [160, 240]], "sk", 1.5);
  o += line(160, 180, 110, 180, "a3", 1.5, "", "5 4") + text(112, 172, "bridge", "mut s");
  o += '<polygon points="110,110 210,90 70,250" class="sl"/>' + poly([[70, 250], [110, 110], [210, 90]], "a1", 2) + circle(110, 110, 5, "fa1") + text(74, 104, "ear tip", "ink s");
  o += circle(250, 160, 5, "fa2") + text(258, 176, "reflex: skip", "mut s");
  pg.forEach(([x, y]) => { o += circle(x, y, 2.5, "fa3"); });
  o += text(40, 330, "n vertices + 2 per hole - 2 triangles", "mut s");
  o += rect(398, 70, 218, 270, "fl", 10) + text(410, 92, "mapbox/earcut", "ink");
  ["1 outer ring as a circular", "   doubly linked list", "2 each hole: ray left from its", "   leftmost point; bridge to the", "   best visible outer vertex", "3 corner a-b-c is an ear if", "   convex and no reflex vertex", "   is inside the triangle", "4 ear: emit a-b-c, unlink b", "5 no ear in a full lap: filter,", "   cure, or split, then go on"].forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); });
  return svg("Ear clipping triangulation", "A polygon with a bridged hole, one ear being cut and a rejected reflex corner, beside earcut's steps.", o, 352);
} };

D["physics.island-sleeping"] = { alt: "Left, two groups of boxes on a shared static ground. The left group, joined by contact lines, is grey: its island is asleep. The right group is coloured, with one box still moving, so its whole island stays awake. A falling box is about to touch the sleeping group; a note says that contact wakes the whole island. Right, the Box2D v3 rules: per-body sleep timer, an island sleeps when every timer passes 0.5 seconds, new contacts merge islands and wake sleepers, removed contacts mark an island for a later split.", svg: () => {
  let o = title("Island sleeping", "Touching bodies form islands; an island sleeps only when every body in it has been still for a while");
  o += rect(24, 70, 360, 270, "fl", 10) + line(36, 300, 372, 300, "sk", 3) + text(40, 320, "static ground: shared, never in an island", "mut s");
  const bx = (x: number, y: number, cls: string) => rect(x, y, 34, 34, cls, 3);
  [[60, 266], [96, 266], [132, 266], [78, 232], [114, 232]].forEach(([x, y]) => { o += bx(x, y, "sl") + rect(x, y, 34, 34, "ln", 3) + circle(x + 17, y + 17, 3, "mut"); });
  o += line(94, 283, 113, 283, "mut", 1.5) + line(130, 283, 149, 283, "mut", 1.5) + line(95, 249, 113, 266, "mut", 1.5);
  o += text(60, 222, "island A: asleep", "ink s") + text(60, 208, "all timers over 0.5 s", "mut s");
  [[236, 266], [272, 266], [308, 266], [290, 232]].forEach(([x, y], i) => { o += bx(x, y, i === 3 ? "sl2" : "sl3") + rect(x, y, 34, 34, i === 3 ? "a2" : "a3", 3); });
  o += line(324, 222, 352, 200, "a2", 2, "ah2") + text(236, 196, "island B: awake", "ink s") + text(236, 212, "one box still moving", "mut s");
  o += rect(160, 120, 30, 30, "sl3") + rect(160, 120, 30, 30, "a3", 2) + line(175, 154, 160, 196, "a3", 1.5, "", "4 3") + text(196, 132, "new contact wakes", "mut s") + text(196, 146, "the whole island", "mut s");
  o += rect(398, 70, 218, 270, "fl", 10) + text(410, 92, "Box2D v3", "ink");
  ["1 speed under sleepThreshold", "   (0.05 m/s): sleepTime += dt", "   otherwise sleepTime = 0", "2 any body under 0.5 s keeps", "   its island awake", "3 the rest: b2TrySleepIsland", "   moves it to a sleeping set", "4 b2LinkContact: wake sleepers,", "   merge the two islands", "5 lost contact: island may split;", "   split one per step, later"].forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); });
  return svg("Island sleeping", "Two islands on shared static ground, one asleep and one kept awake by a single moving body, beside Box2D's sleep rules.", o, 352);
} };

D["geometry.vertex-cache-optimization"] = { alt: "Left top, a strip of triangles numbered in draw order beside boxes standing for the vertex cache; triangles that reuse cached vertices are blue, ones needing new vertices orange. Left bottom, two graphs of meshoptimizer's vertex score: by position in the 16-entry cache, and a bonus that is largest when a vertex has one or two triangles left. Right, the greedy loop: pick the best triangle touching cached vertices, emit it, update the cache, rescore only cached vertices; at a dead end take the next unused input triangle.", svg: () => {
  let o = title("Vertex cache optimisation", "Reorder triangles so each one reuses vertices the GPU has just shaded");
  o += rect(24, 70, 360, 270, "fl", 10);
  const tri = (x: number, up: boolean, cls: string, n: number) => { const p: P[] = up ? [[x, 150], [x + 30, 150], [x + 15, 110]] : [[x + 15, 110], [x + 45, 110], [x + 30, 150]]; return poly(p, cls, 1.5) + text(x + (up ? 15 : 30), up ? 140 : 126, String(n), "ink s", "middle"); };
  for (let i = 0; i < 8; i++) o += tri(40 + i * 15, i % 2 === 0, i < 2 ? "a2" : "a1", i + 1);
  o += text(40, 98, "draw order 1-8: after the first two, each", "mut s") + text(40, 168, "triangle needs only one new vertex", "mut s");
  for (let i = 0; i < 8; i++) o += rect(222 + i * 18, 118, 16, 22, i < 3 ? "sl" : "fl", 2) + rect(222 + i * 18, 118, 16, 22, "ln", 2);
  o += text(222, 110, "modelled cache (16 entries)", "mut s") + text(222, 156, "newest", "mut s");
  const cache = [0.779, 0.791, 0.789, 0.981, 0.843, 0.726, 0.847, 0.882, 0.867, 0.799, 0.642, 0.613, 0.6, 0.568, 0.372, 0.234], live = [0.995, 0.713, 0.45, 0.404, 0.059, 0.005, 0.147, 0.006];
  o += line(40, 320, 200, 320, "ln", 1) + pline(cache.map((v, i) => [40 + i * 10, 320 - v * 100] as P), "a1", 2) + text(40, 206, "score by cache position", "mut s") + text(40, 336, "newest ... oldest", "mut s");
  o += line(224, 320, 368, 320, "ln", 1) + pline(live.map((v, i) => [224 + i * 18, 320 - v * 100] as P), "a2", 2) + text(224, 206, "bonus by triangles left", "mut s") + text(224, 336, "1 ... 8 left", "mut s");
  o += rect(398, 70, 218, 270, "fl", 10) + text(410, 92, "meshopt_optimizeVertexCache", "ink");
  ["1 vertex score = cache-position", "   score + remaining-triangle", "   bonus; triangle = sum of 3", "2 emit the current triangle;", "   push its 3 vertices to front", "3 rescore cached vertices only;", "   best of their triangles next", "4 dead end: next unused", "   triangle in input order", "5 measure: ACMR = vertices", "   shaded / triangles (FIFO 16)"].forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); });
  return svg("Vertex cache optimisation", "Triangles reusing a vertex cache, meshoptimizer's score tables, and its greedy reordering loop.", o, 352);
} };

D["lighting.spherical-harmonics-irradiance"] = { alt: "Left, a circle of incoming light around a point, brighter where a sun is. An arrow labelled project leads to nine boxes in rows of one, three and five: the coefficients for bands 0, 1 and 2. An arrow labelled evaluate leads to a shaded ball and the note that diffuse light for a normal is a quadratic in its x, y and z. Right, the steps: sum radiance times basis times solid angle for every texel, store 9 RGB numbers per probe, then evaluate with band weights pi, 2 pi over 3 and pi over 4.", svg: () => {
  let o = title("Spherical-harmonics irradiance", "Squeeze all the light around a point into 9 numbers; diffuse lighting is then a small polynomial in the normal");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += circle(96, 170, 56, "ln") + circle(96, 170, 56, "a2", ' fill="none" stroke-width="2" stroke-dasharray="60 300"');
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; o += line(96 + Math.cos(a) * 66, 170 + Math.sin(a) * 66, 96 + Math.cos(a) * 44, 170 + Math.sin(a) * 44, i < 2 || i === 11 ? "a2" : "mut", 1.5, i < 2 || i === 11 ? "ah2" : ""); }
  o += circle(170, 150, 7, "fa2") + text(96, 252, "light from every direction", "mut s", "middle");
  o += line(170, 190, 214, 190, "sk", 1.5, "ah") + text(176, 206, "project", "mut s");
  const box = (x: number, y: number, cls: string) => rect(x, y, 22, 22, cls, 3) + rect(x, y, 22, 22, "ln", 3);
  o += box(271, 140, "sl2"); for (let i = 0; i < 3; i++) o += box(249 + i * 22, 168, "sl"); for (let i = 0; i < 5; i++) o += box(227 + i * 22, 196, "sl3");
  o += text(330, 156, "band 0", "mut s") + text(330, 184, "band 1", "mut s") + text(342, 212, "band 2", "mut s") + text(227, 236, "9 RGB numbers per probe", "ink s");
  o += line(282, 246, 282, 270, "sk", 1.5, "ah") + text(290, 262, "evaluate", "mut s");
  o += circle(240, 302, 22, "sl2") + circle(240, 302, 22, "ln") + text(270, 298, "E(n) = quadratic in", "mut s") + text(270, 312, "n.x, n.y, n.z", "mut s");
  o += rect(398, 70, 218, 270, "fl", 10) + text(410, 92, "three.js SphericalHarmonics3", "ink");
  ["1 for every texel: radiance x", "   basis(dir) x solid angle", "2 sum into 9 coefficients", "   (bands 0, 1, 2) per colour", "3 shading: getIrradianceAt =", "   coefficients x basis x band", "   weight (pi, 2pi/3, pi/4)", "4 Ramamoorthi & Hanrahan:", "   9 terms give about 1%", "   average error on their", "   real environment maps"].forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); });
  return svg("Spherical-harmonics irradiance", "Incoming light projected onto nine coefficients and evaluated as a quadratic in the normal.", o, 352);
} };

D["rendering.percentage-closer-soft-shadows"] = { alt: "Left, a side view with a wide area light at the top, a blocker bar in the middle and a floor. From a floor point, two lines to the ends of the light outline the cone searched in the shadow map; the blocker inside it gives an average blocker depth. Similar triangles from the light's edges past the blocker's edge mark the penumbra width on the floor, labelled w = (dReceiver - dBlocker) x wLight / dBlocker. Right, the three steps: blocker search, penumbra estimate, then percentage-closer filtering with a kernel sized to the penumbra.", svg: () => {
  let o = title("Percentage-closer soft shadows", "Estimate how soft each shadow edge should be from the shadow map, then blur by that much");
  o += rect(24, 70, 360, 270, "fl", 10);
  o += rect(150, 92, 100, 7, "fa2") + text(254, 100, "light, width wLight", "mut s");
  o += rect(130, 186, 90, 8, "fa3") + text(60, 194, "blocker", "mut s");
  o += line(40, 300, 370, 300, "sk", 2) + text(40, 320, "receiver (floor)", "mut s");
  o += line(260, 300, 150, 99, "mut", 1, "", "4 3") + line(260, 300, 250, 99, "mut", 1, "", "4 3") + circle(260, 300, 4, "fa1") + text(268, 292, "point being shaded", "mut s");
  o += line(150, 99, 220, 186, "a2", 1.5) + line(220, 186, 276, 256, "a2", 1.5) + line(250, 99, 220, 186, "a2", 1.5) + line(220, 186, 183, 300, "a2", 1.5);
  const x1 = 183, x2 = 220 + (220 - 150) * (114 / 87); o += line(x1, 312, x2, 312, "a1", 3) + text(x1, 334, "penumbra w", "ink s");
  o += line(52, 99, 52, 186, "ln", 1, "ah") + text(56, 146, "dBlocker", "mut s") + line(30, 99, 30, 300, "ln", 1, "ah") + text(34, 260, "dReceiver", "mut s");
  o += rect(398, 70, 218, 270, "fl", 10) + text(410, 92, "PCSS (Fernando, 2005)", "ink");
  ["1 blocker search: average the", "   shadow-map depths nearer", "   than the point, over the area", "   the light can be seen through", "2 none found: fully lit, stop", "3 penumbra: w = (dReceiver -", "   dBlocker) x wLight / dBlocker", "4 PCF with a kernel sized to w:", "   fraction of samples lit", "three.js example: 17 search", "   and 34 filter samples"].forEach((t, i) => { o += text(410, 116 + i * 19, t, "mut s"); });
  return svg("Percentage-closer soft shadows", "Blocker search cone, penumbra estimate from similar triangles, and the three PCSS steps.", o, 352);
} };
