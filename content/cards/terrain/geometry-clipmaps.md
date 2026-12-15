---
id: terrain.geometry-clipmaps
title: Geometry clipmaps
summary: Draw a huge terrain as a set of square grid rings centred on the camera, each ring twice as coarse as the one inside it, and slide the rings along as the camera moves so detail is always densest underfoot.
domain: terrain
tags:
  - terrain-lod
  - clipmap
  - heightmap
  - nested-grids
  - instancing
status: draft
diagram:
  file: geometry-clipmaps.svg
  alt: "A top-down view of nested square grids centred on a camera dot. The innermost level is a dense square; around it are three rings, each with cells twice as large as the ring inside. A thin L-shaped strip sits on two sides of each inner boundary because the finer level is never exactly centred, and a shaded band along each outer edge marks where heights blend to the coarser level. Notes give the GPU Gems 2 numbers: n = 255, 12 blocks of 64 by 64 vertices per ring, about 4 of 12 drawn after frustum culling."
demo:
  id: clipmap
  animated: true
references:
  - kind: code
    repo: TokisanGames/Terrain3D
    commit: 59ab115e145c98872286fcc1acda2d5060c971b0
    path: src/terrain_3d_mesher.cpp
    lines:
      - 331
      - 350
    sha256: 7d644d546222b831da02ec94bbbcb7fe54c6935bd3e4e2ec80deaa9fa7dc53b0
    licence: MIT
    note: Recentres the clipmap. The camera position is floored to the vertex grid; each level then snaps to a step of 2^(level+1) vertex spacings and is scaled by 2^level, and the offset inside the next coarser level picks where the edge strips go.
  - kind: code
    repo: TokisanGames/Terrain3D
    commit: 59ab115e145c98872286fcc1acda2d5060c971b0
    path: src/terrain_3d_mesher.cpp
    lines:
      - 323
      - 329
    sha256: 053ad286a460b50ff0c8ca201a42a713783d3f1175757dbe19d087199915677c
    licence: MIT
    note: Skips the update unless the camera has moved at least one vertex spacing on x or z since the last recentre.
  - kind: code
    repo: TokisanGames/Terrain3D
    commit: 59ab115e145c98872286fcc1acda2d5060c971b0
    path: src/terrain_3d_mesher.cpp
    lines:
      - 12
      - 37
    sha256: 28524db3dd6d80d9f40987eda43c7034f3cf96cf4ee142e5b463d44f823e5de1
    licence: MIT
    note: Builds the few flat mesh pieces the whole clipmap is made from once - square tiles, two-wide edge strips that bridge levels, fills, and trims for the finest level - which are then instanced at every level.
  - kind: code
    repo: TokisanGames/Terrain3D
    commit: 59ab115e145c98872286fcc1acda2d5060c971b0
    path: src/terrain_3d_mesher.cpp
    lines:
      - 118
      - 126
    sha256: 3a5332f53c5f99e687f585939a753d0cc156e9287a9cd09a03b23d0aea4aacfd
    licence: MIT
    note: Instance counts per level - 16 tiles for the finest level, which is a full square, and 12 for every coarser level, which is a ring around a hole.
  - kind: doc
    title: Frank Losasso and Hugues Hoppe, Geometry Clipmaps - Terrain Rendering Using Nested Regular Grids (SIGGRAPH 2004)
    url: https://hhoppe.com/geomclipmap.pdf
  - kind: doc
    title: Arul Asirvatham and Hugues Hoppe, Terrain Rendering Using GPU-Based Geometry Clipmaps (GPU Gems 2, chapter 2)
    url: https://developer.nvidia.com/gpugems/gpugems2/part-i-geometric-complexity/chapter-2-terrain-rendering-using-gpu-based-geometry
implementations:
  - id: felixpy-tailfin
    variant: "Tailfin: eight rings baked into one mesh, snapped and morphed in the vertex shader"
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    tech: TypeScript, Three.js WebGPU (TSL)
    licence: MIT
    summary: Tailfin bakes eight square rings (216 cells a side, 11.5 m cells doubling to 1472 m) into one static mesh whose vertices carry cell size, morph flag, trim type and level. The vertex shader snaps each ring to twice its cell size, shifts two trim strips by a cell, morphs the outer 28 percent of each ring to even grid positions and drops the surface for planet curvature.
    references:
      - kind: code
        repo: felixpy/tailfin
        commit: 522c6550e0181cd64bef41434d4a724f6037a105
        path: src/world/world-constants.ts
        lines:
          - 83
          - 87
        sha256: ed379341b62e59cdbf9919e7fb8398136d6d293c331ef009887edd121a7232b2
        licence: MIT
        note: "The clipmap parameters: 8 rings, 108 half-cells, 11.5 m base cell, a 720 m forward bias."
      - kind: code
        repo: felixpy/tailfin
        commit: 522c6550e0181cd64bef41434d4a724f6037a105
        path: src/world/terrain/terrain-geometry.ts
        lines:
          - 50
          - 66
        sha256: 3a1576a9159373fe93d22bdb7ab35fff15b9a2d31ce4ce6f828de0b57b1a6caa
        licence: MIT
        note: Counts the quads and vertices for all rings so one buffer can hold the whole clipmap, with separate vertices for the trim strips.
      - kind: code
        repo: felixpy/tailfin
        commit: 522c6550e0181cd64bef41434d4a724f6037a105
        path: src/world/terrain/terrain-geometry.ts
        lines:
          - 111
          - 141
        sha256: 66ea3eab7a30b2eeab4c90bb201f174519d84b48f9c00b9e623bb4d0d0c0ffc4
        licence: MIT
        note: "Builds the rings: level 0 is a full square, every coarser level is a square with the inner quarter left out, and two one-cell trim strips are added per level."
      - kind: code
        repo: felixpy/tailfin
        commit: 522c6550e0181cd64bef41434d4a724f6037a105
        path: src/world/terrain/terrain-dem-sampler.ts
        lines:
          - 174
          - 211
        sha256: 885d89d1ef45cc7392ad46b56b0031bb6a0a1a9d5f96ac5371ccb458884005d4
        licence: MIT
        note: "The vertex stage: a ring origin snapped to twice the cell size, a one-cell parity shift derived from the camera, applied to the trim strips."
      - kind: code
        repo: felixpy/tailfin
        commit: 522c6550e0181cd64bef41434d4a724f6037a105
        path: src/world/terrain/terrain-dem-sampler.ts
        lines:
          - 213
          - 237
        sha256: 6b32a342004f3c089f4fa23ef8cfe3d430c32f6c401d03776dd5e6954d904f1a
        licence: MIT
        note: Morph to even grid positions over the outer part of each ring, an outermost ring stretched to the ocean radius, height from the elevation windows, and a planet-curvature drop.
related:
  - terrain.particle-hydraulic-erosion
  - terrain.drainage-graph-erosion
  - rendering.frustum-culling
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The height data. Clipmaps only choose which samples to draw at each level."
  - "Collision and gameplay height queries, which read full-resolution heights, not the rendered mesh."
---

## Inputs and assumptions

A terrain stored as a height map (a 2D grid of heights), possibly far larger than can be drawn at full detail, and a camera that moves over it. The terrain is a height field: one height per x, z, so no overhangs or caves.

## Reference mechanism

Losasso and Hoppe's 2004 paper caches the terrain in a set of nested regular grids centred on the viewer, each level covering twice the area of the one inside it at half the detail, so triangles stay roughly the same size on screen. As the viewer moves the levels shift and are refilled incrementally, and the array for each level is addressed toroidally (wrapping round) so only the newly exposed strip has to be written. Gaps between levels are hidden by a transition region near the outer edge of each level, where each vertex blends its height towards the coarser level's height: z' = (1 - a) z + a zc, with a rising from 0 to 1 across a band whose width the authors found works well at n/10 grid units. Zero-area triangles along the borders remove T-junctions (places where a vertex of one level sits on an edge of the next, which leaves pixel cracks). The paper's main dataset is a 40 GB height map of the United States, compressed so it fits in memory.

The GPU Gems 2 chapter by Asirvatham and Hoppe moves nearly all of this to the GPU: heights live in a texture read by the vertex shader, and the grid shapes are a few constant "footprints" reused across levels. With grid size n = 2^k - 1 (255 in most of their examples) each ring is mostly 12 blocks of m x m vertices, where m = (n + 1) / 4, plus thin fix-up strips, an L-shaped strip that sits on one of four sides because the finer level is never exactly centred, and the degenerate triangles on the outer edge. The finest level fills its centre with four more blocks and another L-shaped strip. With n = 255, triangles are about 5 pixels wide in a 1024 x 768 window, and frustum culling means on average only 4 of the 12 blocks per level are drawn.

Terrain3D, a terrain plugin for the Godot engine, follows the same plan. It builds the mesh pieces once (tiles, two-wide edge strips, fills, trims) and instances them: 16 tiles at the finest level and 12 at each coarser one. When the camera has moved at least one vertex spacing, each level snaps its centre to a step of 2^(level+1) vertex spacings and is scaled by 2^level, and where the level sits inside its coarser neighbour decides on which sides the edge strips are placed.

## Data contract

In: a height map (or a tiled set of height maps) and the camera position. Out: per level a transform (offset and scale) for each of a handful of shared mesh pieces; heights and normals are fetched in the vertex shader. Level l has vertex spacing 2^l times the finest spacing.

## Implementation sequence

1. Choose the grid size n (an odd number such as 255) and the number of levels.
2. Build the shared pieces once: an m x m block, edge strips, fill strips, L-shaped trim, and the finest level's centre pieces.
3. Each frame (or when the camera moves one vertex spacing), snap each level's centre to its own grid step, which is twice that level's vertex spacing so it lines up with the coarser level.
4. Place the 12 blocks of each ring (16 for the finest level) and the strips; choose the L-strip side from the finer level's offset.
5. In the vertex shader, read the height for the vertex's world x, z, plus the coarser level's height, and blend them near the outer edge.
6. Cull blocks outside the view frustum.

## Pitfalls and failure modes

Without the height blend near level borders, cracks and popping show up as the camera moves. Snapping levels to the wrong step makes the rings jitter or overlap. The method assumes a height field, so caves and overhangs need another method. Fast flight can outrun the refill; the paper updates coarse levels first and lets fine levels fall behind, so nearby detail is temporarily lost rather than the frame rate. Very tall, thin features can appear late because they are judged by grid distance, not by how much they stand out (the paper notes practical terrains rarely have such features).

## Performance notes

The geometry is the same every frame and fits a few small vertex buffers, so the cost is steady and set by n and the number of levels, not by how big the terrain is. The paper reports interactive flight at 60 frames per second on its 2004 hardware; no measurements were taken for this card.

## Test vectors

n = 255 gives m = (255 + 1) / 4 = 64, matching the 64 x 64 vertex block in GPU Gems 2. Vertex spacing 1, camera at x = 5.3: the floored position is 5; level 0 snaps to round(5 / 2) x 2 = 6, level 1 to round(5 / 4) x 4 = 4, level 2 to round(5 / 8) x 8 = 8 (rounding halves away from zero). Height blend with z = 10, zc = 14: a = 0 gives 10, a = 0.5 gives 12, a = 1 gives 14.

## Alternatives

Quadtree chunked LOD, where tiles split and merge with the camera distance. Continuous LOD meshes that refine triangle by triangle (older CPU-heavy methods the paper compares against). Hardware tessellation of a coarse grid. For voxel or cave terrain, mesh-based methods such as transvoxel (see its card).
