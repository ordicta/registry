---
id: tooling.uv-atlas-generation
title: UV atlas generation for lightmaps by chart growing and packing
summary: Give every triangle its own non-overlapping spot in a texture, as lightmaps need, by growing charts of similar-facing triangles, flattening each one and packing them largest first with padding.
domain: tooling
tags:
  - uv-unwrapping
  - lightmaps
  - texture-atlas
  - chart-packing
  - mesh-processing
status: draft
diagram:
  file: uv-atlas-generation.svg
  alt: "Left, top: a small mesh of an L-shaped block whose faces are coloured by chart, three charts grown from seeds marked with dots. Below: the three charts laid flat as 2D outlines, one labelled planar projection and one labelled LSCM. Bottom: a square atlas with the charts packed largest first, each surrounded by a thin padding border, and the placement score formula. Right, the steps."
demo:
  id: uvatlas
  animated: true
references:
  - kind: code
    repo: jpcy/xatlas
    commit: f700c7790aaa030e794b52ba7791a05c085faf0c
    path: source/xatlas/xatlas.h
    lines:
      - 173
      - 192
    sha256: cc1b5586aab470ad77ce72fd02abd4e79b1fad22e7caf30821db81868a5eac2c
    licence: MIT
    note: ChartOptions - cost weights for normal deviation (2), roundness (0.01), straightness (6), normal seams (4) and texture seams (0.5), a maximum cost of 2 above which a chart stops growing, and the number of grow-and-reseed iterations (1).
  - kind: code
    repo: jpcy/xatlas
    commit: f700c7790aaa030e794b52ba7791a05c085faf0c
    path: source/xatlas/xatlas.cpp
    lines:
      - 5354
      - 5378
    sha256: 3c15e72b97b224a019ee103d6b7a11910959a29c07197faf4010cf31d4a85e8d
    licence: MIT
    note: Chart building - place seeds greedily at half the maximum cost, move seeds, reset, then repeatedly grow all charts, fill holes and reseed for the set number of iterations.
  - kind: code
    repo: jpcy/xatlas
    commit: f700c7790aaa030e794b52ba7791a05c085faf0c
    path: source/xatlas/xatlas.cpp
    lines:
      - 5415
      - 5460
    sha256: f568735c24f4d2eabaec2437a61acb87949d8bb310104661d0f58f2001b0f192
    licence: MIT
    note: growCharts - each chart keeps a queue of candidate faces by cost; the single cheapest candidate over all charts is added each step, until the cheapest is over the threshold.
  - kind: code
    repo: jpcy/xatlas
    commit: f700c7790aaa030e794b52ba7791a05c085faf0c
    path: source/xatlas/xatlas.cpp
    lines:
      - 5844
      - 5876
    sha256: 372cbfad3aa842c835d2f5681e1b41b16bd91748285b2cdd9ecc2e4bb3a1d4e6
    licence: MIT
    note: computeCost - hard limits on area and boundary length, refuse faces whose normal deviation is 0.707 or more, then add the weighted normal deviation, normal seam, roundness, straightness and texture seam terms.
  - kind: code
    repo: jpcy/xatlas
    commit: f700c7790aaa030e794b52ba7791a05c085faf0c
    path: source/xatlas/xatlas.cpp
    lines:
      - 5881
      - 5896
    sha256: 29ddc467c2901335eb2a8d29cadef388b2d6c3880500e9817e4ba37c9ae27a6c
    licence: MIT
    note: Metrics - normal deviation is one minus the dot product of the face normal and the chart's fitted normal; roundness compares boundary length squared over area before and after adding the face.
  - kind: code
    repo: jpcy/xatlas
    commit: f700c7790aaa030e794b52ba7791a05c085faf0c
    path: source/xatlas/xatlas.cpp
    lines:
      - 7270
      - 7310
    sha256: f9b6de3291f0b4b05382226674f9f718278b6cf455ed80862d3dcec3853f0f89
    licence: MIT
    note: parameterize - project the chart onto its plane first; keep that if there are no flips, overlaps or zero-area triangles and stretch stays low, otherwise run least squares conformal maps and mark the chart invalid if it still flips or overlaps.
  - kind: code
    repo: jpcy/xatlas
    commit: f700c7790aaa030e794b52ba7791a05c085faf0c
    path: source/xatlas/xatlas.cpp
    lines:
      - 7439
      - 7455
    sha256: 45384daf50472d1dd207c13e86af8e0a56c37869a766f06de0b6aa94fee63e34
    licence: MIT
    note: Invalid charts - a chart whose flattening still flips or overlaps is rebuilt piece by piece into smaller charts that each flatten cleanly.
  - kind: code
    repo: jpcy/xatlas
    commit: f700c7790aaa030e794b52ba7791a05c085faf0c
    path: source/xatlas/xatlas.h
    lines:
      - 197
      - 232
    sha256: d89c993d4da31a2a23018700ca0d92107983898bb844ff4278e1f5632dec29d8
    licence: MIT
    note: PackOptions - padding in texels, texels per world unit, fixed resolution, bilinear margin, 4x4 block alignment, brute-force or random placement, and chart rotation.
  - kind: code
    repo: jpcy/xatlas
    commit: f700c7790aaa030e794b52ba7791a05c085faf0c
    path: source/xatlas/xatlas.cpp
    lines:
      - 8394
      - 8424
    sha256: d8c52619b70509122aef1e0ab3049365b7c34b393fea174f786290ecdd3266a7
    licence: MIT
    note: Packing order - charts are sorted by the sum of their width and height and packed largest first, each rasterised conservatively into a bit image.
  - kind: code
    repo: jpcy/xatlas
    commit: f700c7790aaa030e794b52ba7791a05c085faf0c
    path: source/xatlas/xatlas.cpp
    lines:
      - 8462
      - 8470
    sha256: 542639808b420ff0c95897ca5e25e97876b103e2d82d201ea25be3ae9f325426
    licence: MIT
    note: Padding - the chart's bit image is dilated by the padding amount, starting from the bilinear-expanded image when that option is on.
  - kind: code
    repo: jpcy/xatlas
    commit: f700c7790aaa030e794b52ba7791a05c085faf0c
    path: source/xatlas/xatlas.cpp
    lines:
      - 8660
      - 8704
    sha256: 04e35f23949acd87b2cc50bfe6ffc331487845eb8cf5a4806dae1c93ac058fbf
    licence: MIT
    note: findChartLocation_bruteForce - try every position (in steps of 4 with block alignment) and both orientations, score by the square of the larger atlas extent plus the atlas area, and stop at once if the chart fits inside the current atlas.
  - kind: code
    repo: jpcy/xatlas
    commit: f700c7790aaa030e794b52ba7791a05c085faf0c
    path: source/xatlas/xatlas.h
    lines:
      - 58
      - 65
    sha256: dbd3d045bcc045da92214d76583247fd4531dda9eb7f5ad186d80844292dfb27
    licence: MIT
    note: Output vertex - atlas index, chart index, UV in texels (not normalised) and the index of the input vertex it came from.
  - kind: code
    repo: jpcy/xatlas
    commit: f700c7790aaa030e794b52ba7791a05c085faf0c
    path: source/xatlas/xatlas.h
    lines:
      - 137
      - 138
    sha256: 88a68e11db14f38c11cfeb5b45683f242d0792e39992a4ff4e14013faf2a5e44
    licence: MIT
    note: Mesh input - vertex positions closer than a small epsilon are treated as the same point.
  - kind: doc
    title: xatlas README (Jonathan Young), an independent fork of thekla_atlas
    url: https://github.com/jpcy/xatlas
  - kind: doc
    title: thekla_atlas repository (Thekla), the atlas generator xatlas was forked from
    url: https://github.com/Thekla/thekla_atlas
related:
  - tooling.rectangle-packing
  - tooling.gltf-vertex-welding
  - geometry.half-edge-mesh
  - geometry.vertex-tangent-generation
  - rendering.triplanar-mapping
  - lighting.path-tracing-progressive
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

One or more triangle meshes with positions and indices, optionally normals and existing UVs. Lightmaps, baked ambient occlusion and texture painting all need a UV set where no two triangles share texels and every triangle has room in proportion to its size; the UVs artists make for tiling textures usually overlap and mirror, so a second, unique set is generated. The reference is xatlas, a small dependency-free C++ library under MIT, forked from thekla_atlas (the generator used for The Witness, according to the README). Its simple API adds meshes, then segments them into charts, flattens each chart and packs the charts into an atlas; the output meshes gain seam vertices but keep the same index count.

## Reference mechanism

Segmenting. A chart is a connected patch of triangles that can be flattened with little distortion. Seeds are placed greedily: a chart is started on a free face and grown until its cost passes half the maximum, then another, until every face is taken. The seeds are then moved and the charts cleared, and all charts grow together: each keeps a priority queue of neighbouring faces ordered by cost, and at every step the single cheapest candidate over all charts is added, until even the cheapest costs more than the maximum (2 by default). Holes are filled and, if more iterations are allowed, seeds are relocated and growth restarts.

The cost of adding a face is a weighted sum. Normal deviation (one minus the dot product of the face normal with the chart's fitted normal) keeps charts roughly flat; a face whose deviation is 0.707 or more is refused outright, which the source comments as about 75 degrees. A normal seam term avoids crossing hard edges, a texture seam term follows existing UV seams, a roundness term prefers compact shapes over long thin ones, and a straightness term rewards faces that close gaps, so chart borders come out straighter. Optional limits on chart area and boundary length are hard stops.

Flattening. Each chart is first projected onto its own plane. If that projection has no flipped triangles, no overlapping boundary, no zero-area triangles and low stretch, it is kept. Otherwise the chart is flattened with least squares conformal maps (LSCM), which preserves angles as well as possible; if LSCM still produces flips or overlaps, the chart is marked invalid and rebuilt piece by piece into smaller charts that each flatten cleanly.

Packing. Charts are scaled to the requested texel density, rotated to the axis of their convex hull, sorted by width plus height and placed largest first. Each chart is rasterised conservatively into a bit image, grown by an extra ring of texels that bilinear filtering would touch, then dilated by the padding. Placement either tries random positions or, in brute-force mode, every position and both orientations. A position is valid if the chart's bits do not collide with bits already in the atlas, and the best position minimises the square of the larger atlas side plus the atlas area, so the atlas stays small and square; a spot entirely inside the current atlas ends the search at once.

## Data contract

In: meshes (positions, indices, optional normals and UVs), chart options (weights, maximum cost, iterations, optional area and boundary limits) and pack options (padding, texels per unit or a target resolution, bilinear margin, block alignment, brute force, rotation). Out: per input mesh, a new vertex list where each vertex refers back to its input vertex and carries an atlas index, a chart index and a UV in texels (divide by the atlas size to normalise); the same triangle count; atlas width and height; optionally the chart image. Run at import or bake time.

## Implementation sequence

1. Clean the mesh: drop degenerate triangles and make sure neighbouring triangles really touch (xatlas treats positions within a tiny epsilon as one point).
2. Add the meshes to the atlas.
3. Compute charts: greedy seeds, then shared growth by lowest cost, hole filling and optional reseeding.
4. Flatten each chart: planar projection if it is clean, else LSCM; split charts that remain invalid.
5. Pick a texel density or target resolution and padding (at least a couple of texels for bilinear lookups and mip levels).
6. Pack: sort by size, rasterise with padding, place each chart at the best valid position.
7. Write the atlas UVs as a second UV channel and bake lightmaps with it.

## Pitfalls and failure modes

Too little padding lets bilinear filtering and lower mip levels pick up neighbouring charts, giving light bleeding across seams. Triangles that only look connected (cracks wider than the weld epsilon) cannot share a chart. Very small triangles get less than a texel and bake as noise. Non-manifold or flipped geometry can make flattening fail; invalid charts are rebuilt as smaller pieces, which adds seams. A random placement mode is fast but wastes space; brute force packs tighter but is slower on big meshes. Changing texel density between bakes shifts every chart, so cached lightmaps must be rebaked. Seams in the lightmap need matching texel values on both sides or a stitching pass, or a visible line shows.

## Performance notes

Chart growth is roughly linear in faces with a priority queue per chart; LSCM solves a sparse least squares system per chart; brute-force packing tests every position for every chart against a bit image and is the slow part on large atlases, which is why block alignment (steps of 4) and random placement exist. No timings were taken for this card.

## Test vectors

Computed from the cited formulas. A face whose normal is 60 degrees from the chart normal has deviation 1 - cos 60 = 0.5 and adds 2 x 0.5 = 1.0 to the cost with the default weight. A face at 75 degrees has deviation about 0.741, over 0.707, so it is refused. In brute-force packing with a current atlas of 10 by 10 and a 4 by 4 chart that only fits outside it, placing it at (10, 0) gives extents 14 by 10, area 140 and a score of 14 x 14 + 140 = 336; any position that fits inside scores 10 x 10 + 100 = 200 and ends the search.

## Alternatives

Artist-made lightmap UVs, which give the most control. Box or cube projection per triangle group, which is fast but wastes space and adds many seams. Engines' built-in lightmap UV generators, often based on similar segment, flatten and pack steps. Per-object texel-space shading without unique UVs, such as volumetric probes or triplanar mapping, avoids the problem for lighting that can be coarse.
