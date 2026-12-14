---
id: terrain.cdlod-quadtree
title: Quadtree terrain with distance-based morphing
summary: Pick terrain patches from a quadtree by distance ranges that double per level, draw them all with one small grid, and morph vertices toward the coarser grid near each range limit so levels meet without cracks.
domain: terrain
tags:
  - terrain
  - lod
  - quadtree
  - cdlod
  - geomorphing
  - discovered-via-blueprintbin
status: draft
diagram:
  file: cdlod-quadtree.svg
  alt: 'Outline of Quadtree terrain with distance-based morphing. Left: the 6 steps of the implementation sequence in order, from "Precompute min and max heights for every node at every level" to "Sample height with a filter width that grows with the morph so detail fades smoothly". Right: the implementation it describes: lightweightvk grass field terrain (corporateshark/lightweightvk_ai). Bottom: the main cost note.'
references:
  - kind: code
    repo: corporateshark/lightweightvk_ai
    commit: e077457f78351d70b6c51c20d8af9a565775c576
    path: samples/001_GrassField.cpp
    lines:
      - 1211
      - 1233
    sha256: b02f06d22eb6b2fbc5eb3c411cbf11e82db69eb147a4df646e88833f0debfd8a
    licence: MIT
    note: morphStart in 001_GrassField.cpp
  - kind: code
    repo: corporateshark/lightweightvk_ai
    commit: e077457f78351d70b6c51c20d8af9a565775c576
    path: samples/001_GrassField.cpp
    lines:
      - 5391
      - 5403
    sha256: 77a69c12711d325cb02ac15f7d3c43b32dce7f7d8ddec433d0ed7ff95b681af0
    licence: MIT
    note: minMax in 001_GrassField.cpp
  - kind: code
    repo: corporateshark/lightweightvk_ai
    commit: e077457f78351d70b6c51c20d8af9a565775c576
    path: samples/001_GrassField.cpp
    lines:
      - 5411
      - 5455
    sha256: b605479fd76b9655db1d8a0f1fe33005b5619cc976e56ea3dbf6609a2593bce0
    licence: MIT
    note: selectNode in 001_GrassField.cpp
implementations:
  - id: corporateshark-lightweightvk-ai
    variant: lightweightvk grass field terrain
    repo: corporateshark/lightweightvk_ai
    commit: e077457f78351d70b6c51c20d8af9a565775c576
    tech: C++ / Vulkan / GLSL
    licence: MIT
    summary: The lightweightvk grass sample walks a min-max height quadtree on the CPU, keeps a node when it is outside half of its level's range or at the finest level, culls nodes against the frustum, and draws all chosen patches instanced with a vertex shader that collapses odd vertices onto even ones near the range limit.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 103
          - 107
        sha256: a9c41311a098e713b4d7c5235eaf0f615602f8b9a8c345157e96eea08ee88325
        licence: MIT
        note: kPatchQuads in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 827
          - 835
        sha256: 314ae380fd523286228f03e03667c44c5e7045f31a9a32753f3bcfb1451d81ba
        licence: MIT
        note: terrainHeight in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 1211
          - 1233
        sha256: b02f06d22eb6b2fbc5eb3c411cbf11e82db69eb147a4df646e88833f0debfd8a
        licence: MIT
        note: morphStart in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 5391
          - 5403
        sha256: 77a69c12711d325cb02ac15f7d3c43b32dce7f7d8ddec433d0ed7ff95b681af0
        licence: MIT
        note: minMax in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 5411
          - 5455
        sha256: b605479fd76b9655db1d8a0f1fe33005b5619cc976e56ea3dbf6609a2593bce0
        licence: MIT
        note: selectNode in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 7589
          - 7589
        sha256: 8eff75ec810082fdedc2739af3d3c8202f47995637dadf3150c087a2a42dc1be
        licence: MIT
        note: terrainLodBase in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 8305
          - 8306
        sha256: 1f284c2ed030ab2deb8c80e86cdd22f956202746fb8834e17e3cb587d4c0d37f
        licence: MIT
        note: quadtree in 001_GrassField.cpp
related:
  - terrain.geometry-clipmaps
  - rendering.frustum-culling
  - geometry.mesh-simplification
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A height function or height map with a precomputed min and max height per quadtree node, a leaf node size, the number of levels, a base LOD range, the camera position and frustum, and a patch grid resolution.

## Reference mechanism

Every node at level L covers leaf size times 2 to the L metres and has a range equal to the base range times 2 to the L. Selection starts at the coarsest nodes and recurses. A node's bounding box comes from its footprint and the stored min and max heights, and the distance from the camera to that box (not to its centre) is compared with the range. A child that is beyond its own range returns false, telling the parent to cover that area itself. Nodes outside the frustum are dropped but count as handled. A node is emitted as a patch when it is at the finest level or when the camera is outside half of its range, because then its children would not be needed. All patches use one grid of N by N quads; only origin and level vary, so the whole terrain is a single instanced draw. In the vertex shader the grid spacing is the node size divided by N, and a morph factor climbs linearly, from zero at a start distance part way through the range to one just inside the range. Odd grid vertices slide by that factor onto their even neighbours, so at full morph the patch is exactly the next coarser grid, matching the neighbouring coarser patch with no seam. The height is also sampled with a filter width matching the effective spacing so the surface does not shimmer as vertices slide.

## Data contract

Node: origin (2D), level. Per frame: camera position, LOD base range, view-projection. Per level: min-max height array. Shader: grid index from vertex id, morph start = mix(half range, range, 0.65), morph end = 0.98 range, morph k in [0, 1].

## Implementation sequence

1. Precompute min and max heights for every node at every level.
2. Recursively select nodes by box distance against doubling ranges, culling against the frustum.
3. Emit a node when it is at the finest level or the camera is beyond half its range; otherwise recurse into children.
4. Draw all nodes as instances of one grid patch.
5. In the vertex shader compute the morph factor from distance and slide odd vertices onto even neighbours.
6. Sample height with a filter width that grows with the morph so detail fades smoothly.

## Pitfalls and failure modes

Using the node centre instead of the box distance lets a big node be selected while the camera is inside it. Ranges that grow by less than a factor of 2 break the guarantee that neighbours differ by at most one level, and cracks appear. Morphing must use the same distance measure as selection. Very steep terrain makes the min-max boxes tall, so more nodes are selected than needed.

## Performance notes

Selection is a few hundred node visits per frame on the CPU; drawing is one instanced call with a fixed patch mesh. No numbers were measured for this card.

## Test vectors

With leaf size 16 m and base range 64 m, a level 2 node is 64 m wide with a 256 m range. A vertex at grid index (3, 4) with morph 1 moves one spacing in x and none in z. A camera 10 m from the terrain selects level 0 patches around it.

## Alternatives

Geometry clipmaps use nested rings centred on the camera and update a texture rather than selecting nodes. Tessellation shaders refine patches on the GPU by screen-space edge length. Chunked LOD with precomputed simplified meshes needs skirts to hide cracks.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: corporateshark/lightweightvk_ai (MIT), read at the pinned commits above. This card is the registry's own description of that code.
