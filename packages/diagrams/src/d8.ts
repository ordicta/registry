import { svg, rect, line, circle, text, pline, box, title } from "./lib.ts";
import type { Diagram } from "./d1.ts";
export const D: Record<string, Diagram> = {};

D["rendering.screen-space-ambient-occlusion"] = { alt: "Side view of a floor meeting a wall, with one pixel on the floor near the corner. A half-dome of sample points sits on the pixel, turned to follow the surface normal. Samples that end up inside the wall, behind what the depth buffer shows, are marked as blocked; the rest are open. Below, the steps run from depth and normal, through the rotated kernel, projecting each sample to the screen and comparing depths with a range check, to the blocked fraction, a blur and the final darkening.", svg: () => {
  let o = title("Screen-space ambient occlusion", "Count kernel samples hidden behind the depth buffer");
  o += rect(40, 250, 330, 50, "sl3", 0) + rect(300, 80, 70, 170, "sl3", 0) + text(200, 290, "floor", "mut s", "middle") + text(335, 70, "wall", "mut s", "middle");
  const px = 250, py = 250; o += pline(Array.from({ length: 33 }, (_, i) => [px + Math.cos(Math.PI * i / 32) * 90, py - Math.sin(Math.PI * i / 32) * 90] as [number, number]), "ln", 1.2, "", "4 3");
  const S: [number, number][] = [[-70, 20], [-40, 55], [-15, 30], [10, 75], [30, 20], [55, 50], [70, 15], [80, 40], [62, 70], [-55, 8]];
  S.forEach(([dx, dy]) => { const x = px + dx, y = py - dy; o += circle(x, y, 5, x > 300 ? "fa2" : "fa1"); });
  o += circle(px, py, 6, "fa3") + line(px, py, px, py - 110, "sk", 1.5, "ah") + text(px + 6, py - 112, "normal", "ink s");
  o += text(400, 100, "open sample", "ink s") + circle(388, 96, 5, "fa1") + text(400, 120, "blocked: behind depth", "ink s") + circle(388, 116, 5, "fa2") + text(400, 140, "pixel being shaded", "ink s") + circle(388, 136, 5, "fa3");
  o += box(384, 160, 236, 80, "per sample:", "fl", "project, read depth; blocked if min < gap < max");
  o += box(40, 316, 576, 34, "AO = 1 − blocked / n;  here 3 of 10 blocked → 0.7, then blur and scale ambient light", "fl");
  return svg("Screen-space ambient occlusion", "A normal-oriented hemisphere of samples, depth comparison with a range check, blocked fraction.", o);
} };

D["rendering.mip-chain-bloom"] = { alt: "A pipeline from left to right. The HDR frame goes through a brightness threshold that keeps only the light sources. That bright image is blurred and halved in size five times, each level using a wider blur, giving five ever larger soft halos. The five levels are weighted 1.0, 0.8, 0.6, 0.4 and 0.2, with a radius setting that shifts weight toward the wide levels, summed, scaled by strength and added on top of the original frame before tone mapping.", svg: () => {
  let o = title("Bloom with a blurred mip chain", "Threshold, blur at five sizes, weight, add back before tone mapping");
  o += box(30, 90, 110, 44, "HDR frame", "fl") + line(140, 112, 165, 112, "sk", 1.5, "ah") + box(168, 90, 120, 44, "threshold", "fa1", "keep > 1.0");
  o += line(288, 112, 310, 112, "sk", 1.5, "ah");
  const W = [1, 0.8, 0.6, 0.4, 0.2]; let x = 314;
  W.forEach((w, i) => { const s = 60 - i * 9; o += rect(x, 112 - s / 2, s, s, "sl3", 3) + circle(x + s / 2, 112, 4 + i * 3, "fa2", ' opacity="' + (0.9 - i * 0.12).toFixed(2) + '"') + text(x + s / 2, 160, "× " + w.toFixed(1), "mut s", "middle"); x += s + 8; });
  o += text(314, 186, "each level: half size, blur along x then y, wider each time", "mut s");
  o += box(30, 210, 280, 44, "mix weight toward 1.2 − w by radius", "fl") + box(330, 210, 290, 44, "sum × 3 × strength, add to frame", "fl");
  o += line(310, 232, 328, 232, "sk", 1.5, "ah") + box(30, 266, 590, 34, "then tone map (bloom must be added in HDR, before the curve)", "fa1");
  o += box(30, 316, 590, 34, "three.js: 5 levels, Gaussian kernels 6, 10, 14, 18, 22; radius 0 keeps 1.0..0.2, radius 1 gives 0.2..1.0", "fl");
  return svg("Bloom with a blurred mip chain", "Threshold, five blurred mip levels, weighted sum, add before tone mapping.", o);
} };
