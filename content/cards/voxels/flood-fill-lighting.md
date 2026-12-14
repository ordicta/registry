---
id: voxels.flood-fill-lighting
title: Flood-fill block lighting
summary: Light in a block world spreads from each lamp through open cells, losing one level per step, so it bends round corners and stops at walls. Each chunk's light map is rebuilt from nearby lamps and averaged at face corners.
domain: voxels
tags:
  - voxel-lighting
  - flood-fill
  - minecraft-style
  - chunks
  - light-propagation
status: draft
diagram:
  file: flood-fill-lighting.svg
  alt: Left, a 9 by 7 grid with a lamp of level 6 and a wall with a gap at the top. Each open cell shows its light level, falling by one per step in a diamond; behind the wall light arrives only through the gap, and unreachable cells show 0. Arrows show the four directions tried in this flat slice (six in 3D). Right, a 3 by 3 block of chunks with the middle one being rebuilt from the lamps in all nine. Below, four cells around a face corner are averaged into that corner's brightness.
demo:
  id: floodlight
  animated: true
references:
  - kind: code
    repo: fogleman/Craft
    commit: d6888a6e1e54340358ce25b1220f410541360b6b
    path: src/main.c
    lines:
      - 930
      - 956
    sha256: c9e8b1336de9f21594f7cad11ad25275e0c25393d892f17dd85a9f29dbbbeabf
    licence: MIT
    note: light_fill. Stop if the light cannot reach the middle chunk, if the cell is out of range, if it already holds this much light or more, or if it is opaque (except at the lamp); otherwise write the level and recurse into the six neighbours with one level less.
  - kind: code
    repo: fogleman/Craft
    commit: d6888a6e1e54340358ce25b1220f410541360b6b
    path: src/main.c
    lines:
      - 1008
      - 1024
    sha256: 6712e7d8312f911431e9ca225cb46b5fcc9f4afa352bf3ce809137d1d38c577e
    licence: MIT
    note: compute_chunk. After filling the opaque array for the chunk and its eight neighbours, run light_fill from every lamp in all nine chunks into one zeroed light array.
  - kind: code
    repo: fogleman/Craft
    commit: d6888a6e1e54340358ce25b1220f410541360b6b
    path: src/main.c
    lines:
      - 923
      - 928
    sha256: d4dbfbbe45f2443ede96a67182866353683e37504a28af41792b6d1783fa8ff9
    licence: MIT
    note: Working array size. Three chunks plus a one-cell border across (XZ_SIZE) and 258 cells tall; the middle chunk runs from XZ_LO to XZ_HI.
  - kind: code
    repo: fogleman/Craft
    commit: d6888a6e1e54340358ce25b1220f410541360b6b
    path: src/main.c
    lines:
      - 879
      - 921
    sha256: 43bfea4012802141b535c8a522232993ed37a97632876557330c49fa5236eadc
    licence: MIT
    note: occlusion. Alongside the ambient occlusion terms, each face corner sums the light of the four cells around it and divides by 15 times 4; a lamp block's own faces are full bright.
  - kind: code
    repo: fogleman/Craft
    commit: d6888a6e1e54340358ce25b1220f410541360b6b
    path: src/main.c
    lines:
      - 1509
      - 1521
    sha256: eba121346f5c1552b7597b5f5644912e1c1b1d81315dc2c1dcc8065cfb87145b
    licence: MIT
    note: toggle_light. A lamp is a block position stored in the chunk's light map with level 15 (or removed with 0); the change is saved and the chunk marked dirty.
  - kind: code
    repo: fogleman/Craft
    commit: d6888a6e1e54340358ce25b1220f410541360b6b
    path: src/main.c
    lines:
      - 865
      - 877
    sha256: 80a45fdcfa10eec8382737bb0b63fd175d2b6d01be777f884e71ba0a88bb4843
    licence: MIT
    note: dirty_chunk. If the chunk has lamps, mark its eight neighbours dirty too, since its light can spill into them.
  - kind: code
    repo: fogleman/Craft
    commit: d6888a6e1e54340358ce25b1220f410541360b6b
    path: shaders/block_fragment.glsl
    lines:
      - 29
      - 34
    sha256: 6127a17102a0317f18290902a1d19bfc4b472c378d1663229d378655c10cb7b4
    licence: MIT
    note: Shading. The per-vertex block light lifts ambient occlusion and diffuse shading and is added to daylight, capped at 1.
  - kind: doc
    title: Minecraft Wiki, Light
    url: https://minecraft.wiki/w/Light
  - kind: doc
    title: Craft README (Michael Fogleman)
    url: https://github.com/fogleman/Craft
related:
  - voxels.voxel-ambient-occlusion
  - voxels.binary-greedy-meshing
  - procedural.cellular-automata-caves
  - ai.shadowcasting-fov
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A block world split into chunks (Craft uses 32 by 32 columns, as its README says), with an opaque or see-through flag per block and a list of lamp positions with a level. Light is a small integer per cell, 0 to 15. The world is rebuilt per chunk when something changes.

## Reference mechanism

The Minecraft Wiki describes the rule players see: 16 light levels from 0 to 15; block light comes from light-emitting blocks and spreads with a flood fill; it drops by one for every block of taxicab distance (steps along x, y and z added up), which makes a diamond of light on a floor round a torch. Sky light is a separate value that also spreads by flood fill from blocks open to the sky.

Craft, a small open-source Minecraft-style game in C, does block light this way. `toggle_light` stores a lamp as level 15 in the chunk's light map and marks the chunk dirty, and `dirty_chunk` also marks the eight neighbouring chunks when the chunk has lamps, because light reaches into them. When a chunk's mesh is rebuilt, `compute_chunk` fills an opaque array covering the chunk, its eight neighbours and a one-cell border (98 by 258 by 98 cells), then calls `light_fill` for every lamp in all nine chunks, into a light array that starts at zero. `light_fill` is a depth-first recursive fill. It returns early if the remaining level cannot reach the middle chunk, if the cell is outside the array's height, if the cell already has at least this much light, or if the cell is opaque (the lamp's own block is forced). Otherwise it writes the level and calls itself on the six neighbours with the level minus one. The "already this bright" test is what makes the result correct: a cell first reached by a long path is overwritten when a shorter path arrives later, and every cell ends with the brightest value any path can bring.

For shading, each face corner averages the light of the four cells touching it and divides by 15, the same neighbourhood the ambient occlusion uses; the vertex is full bright if the block itself is a lamp. The fragment shader adds that value to the ambient occlusion and diffuse terms and to the daylight, each capped at 1, so lamps brighten caves at night.

## Data contract

In: opaque flags for a chunk and its eight neighbours, lamp positions and levels in those chunks. Out: one light level per cell for the middle chunk (its border cells too, so face corners on the chunk edge can average), then per-vertex light values in the mesh. Craft rebuilds the whole light array for a chunk on every change rather than updating it in place.

## Implementation sequence

1. When a lamp or block changes, mark the chunk dirty, and its neighbours if lamps could reach them.
2. For each dirty chunk, gather opaque flags for it and its neighbours into one array.
3. Zero the light array; flood fill from every lamp in the nine chunks.
4. While building faces, read the 3 by 3 by 3 neighbourhood of light values and average four per face corner.
5. Pass the per-vertex light to the shader; combine with daylight and ambient occlusion.

## Pitfalls and failure modes

The recursive depth-first fill visits many cells more than once, since a cell is rewritten whenever a brighter path reaches it; a breadth-first fill with a queue reaches each cell first by its shortest path and writes it once (see test vectors). Deep recursion can also exhaust the stack on platforms with small stacks; level 15 limits each path to about 15 nested calls. Rebuilding from scratch makes removing a lamp simple but costs a full refill of nine chunks; engines that update light in place need a second "darkness" fill to remove light before refilling, which the cited code does not show. Light that should reach further than one chunk needs a bigger neighbourhood. Taxicab falloff gives visible diamond shapes rather than round pools. Sky light needs its own pass; Craft has no sky light fill, and its block shader adds a global daylight value instead.

## Performance notes

The work per lamp grows with the cube of its level: a level 15 lamp in open space lights 4,089 cells. In a JavaScript port of `light_fill` (14 Dec 2026) that lamp made 57,475 calls and 9,579 writes, against 19,818 neighbour checks and 4,089 writes for a breadth-first version giving the same levels. Craft's README notes that chunk buffers are regenerated whole when a block changes. No wall-clock timings were taken for this card.

## Test vectors

From a port of `light_fill` on a 2D slice (one cell deep), run on 14 Dec 2026. A 9 by 5 grid with a lamp of level 6 at (2, 2) and a wall at x = 4 from y = 0 to 3 with a gap at y = 4. Rows from top (y = 4) to bottom: 2 3 4 3 2 1 0 0 0 / 3 4 5 4 # 0 0 0 0 / 4 5 6 5 # 0 0 0 0 / 3 4 5 4 # 0 0 0 0 / 2 3 4 3 # 0 0 0 0. Light reaches (5, 4) through the gap with level 1 and nothing further. The fill made 223 calls and 37 writes for 22 lit cells; a breadth-first fill gave identical levels with 22 writes. In 3D, a level 15 lamp at (15, 15, 15) in open space gives level 10 at (20, 15, 15) and 9 at (18, 18, 15).

## Alternatives

Breadth-first flood fill with queues, including a removal queue so lamps can be removed without a full rebuild. Light propagation volumes or voxel cone tracing (see the voxel cone tracing card) for coloured, softer light. Per-pixel dynamic lights with shadow maps for a few moving lamps. Baking light into the mesh offline for static levels.
