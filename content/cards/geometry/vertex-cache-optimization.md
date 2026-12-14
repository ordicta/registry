---
id: geometry.vertex-cache-optimization
title: Vertex cache optimisation
summary: Reorder a mesh's triangles so each one reuses vertices the GPU shaded moments ago, cutting vertex shader work without changing the mesh. A greedy pass scores vertices by how recently they were used and how few triangles they have left.
domain: geometry
tags:
  - vertex-cache
  - index-buffer
  - mesh-optimisation
  - acmr
  - meshoptimizer
status: draft
diagram:
  file: vertex-cache-optimization.svg
  alt: "Left top, a strip of triangles numbered in draw order beside boxes standing for the vertex cache; triangles that reuse cached vertices are blue, ones needing new vertices orange. Left bottom, two graphs of meshoptimizer's vertex score: by position in the 16-entry cache, and a bonus that is largest when a vertex has one or two triangles left. Right, the greedy loop: pick the best triangle touching cached vertices, emit it, update the cache, rescore only cached vertices; at a dead end take the next unused input triangle."
demo:
  id: vcache
  animated: true
references:
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/vcacheoptimizer.cpp
    lines:
      - 13
      - 32
    sha256: 3957bc3be885273be174501187e874677c409b186ed9304d717ed787566c2f22
    licence: MIT
    note: Score tables. Up to 16 cache positions and valence capped at 8; one table tuned to minimise ACMR on GPUs with cache profiles like NVidia and AMD, another tuned to minimise encoded index buffer size.
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/vcacheoptimizer.cpp
    lines:
      - 144
      - 151
    sha256: bd2b559bbe398ca1c5f207efc644688546c30cffccfcf48031fce55c23aec5f7
    licence: MIT
    note: vertexScore. Cache-position score (position -1 means not in the cache) plus the bonus for the number of triangles the vertex still has left, clamped to 8.
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/vcacheoptimizer.cpp
    lines:
      - 194
      - 223
    sha256: 918c31cf5f0dfe505fdc13d45c211ea133619d62f5a957f28cc4819f97a93b14
    licence: MIT
    note: Setup. Per-vertex triangle adjacency, live triangle counts (aliasing the adjacency counts), initial vertex scores with no cache position, and triangle scores as the sum of their three vertices.
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/vcacheoptimizer.cpp
    lines:
      - 233
      - 270
    sha256: eb09110f70f0697d0f1c18c445d99a6b18ae43d1f74db1a4833644583dde64be
    licence: MIT
    note: Emit the current triangle, mark it done, and build the new cache - its three vertices first, then the old entries that are not among them.
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/vcacheoptimizer.cpp
    lines:
      - 293
      - 341
    sha256: 207f07be24bff2c0a69778862bba6818557c899e38324ed860bec31c3776916a
    licence: MIT
    note: Rescore only vertices in the new cache that still have triangles (positions past 16 score as not cached), add each change to their triangles, keep the highest-scoring triangle; at a dead end take the next unemitted triangle in input order.
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/indexanalyzer.cpp
    lines:
      - 7
      - 73
    sha256: 045650bfc3b572dd6c45588424a14d3111f51331439dbeb658c38d7501b842c5
    licence: MIT
    note: meshopt_analyzeVertexCache. Simulates a FIFO cache with timestamps, optionally flushing per warp or primitive group; ACMR = vertices transformed / triangles, ATVR = vertices transformed / vertices used.
  - kind: doc
    title: Forsyth, Linear-Speed Vertex Cache Optimisation (2006)
    url: https://tomforsyth1000.github.io/papers/fast_vert_cache_opt.html
  - kind: doc
    title: meshoptimizer README (vertex cache optimization)
    url: https://github.com/zeux/meshoptimizer/blob/67a14bf4845963b35b67f857234ab3baf62260d9/README.md
related:
  - geometry.meshlet-building
  - geometry.mesh-simplification
  - rendering.gpu-driven-indirect-draws
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

An indexed triangle list (three vertex indices per triangle) and the vertex count. The vertex buffer should already have duplicate vertices merged so that shared corners really share one index (the meshoptimizer README lists indexing as the first step). Only the triangle order changes; the triangles themselves and the vertex data stay the same.

## Reference mechanism

When a GPU draws indexed triangles it runs the vertex shader for each vertex and can reuse a recent result if the same index comes up again soon. Forsyth's paper measures this as the average cache miss ratio (ACMR): vertices processed divided by triangles. Random order gives close to 3; good orders get well below 1. The meshoptimizer README notes that older GPUs had a small fixed post-transform cache of 16 to 32 vertices, while modern GPUs reuse vertices by batching invocations into thread groups, so the optimiser aims for good locality that works across GPUs rather than one exact cache.

Forsyth's algorithm is greedy and runs in linear time. It models an LRU cache and gives every vertex a score: higher the more recently it was used, with the three vertices of the last triangle given a slightly lower fixed score so the order does not just crawl along a thin strip, plus a bonus when the vertex has few triangles left, so isolated leftovers are picked up along the way instead of at the end. A triangle's score is the sum of its vertices' scores; the best triangle goes next. The paper notes that its printed score table was mistyped and that its code listing is the correct reference.

meshoptimizer's `meshopt_optimizeVertexCache`, whose source credits Forsyth (2006) and Sander, Nehab and Barczak (2007), replaces the formulas with two lookup tables: a score per position in a 16-entry modelled cache and a bonus per remaining triangle count up to 8. It builds per-vertex triangle lists, scores every vertex as uncached and every triangle as the sum of its three vertices, and starts from triangle 0. After emitting a triangle it puts its three vertices at the front of the cache followed by the old entries, removes the triangle from its vertices' lists, then rescores only the vertices in the cache; each score change is added to that vertex's remaining triangles, and the highest triangle seen becomes the next one. When no cached vertex has triangles left, it continues from the next unused triangle in input order.

## Data contract

In: `indices` (count divisible by 3), `index_count`, `vertex_count`. Out: `destination`, the same triangles in a new order (it can be the same buffer as the input). `meshopt_analyzeVertexCache(indices, index_count, vertex_count, cache_size, warp_size, primgroup_size)` returns vertices transformed, warps executed, ACMR and ATVR (vertices transformed per vertex used; 1.0 is perfect).

## Implementation sequence

1. Build, for each vertex, the list of triangles that use it.
2. Score each vertex from the tables (not cached, its triangle count) and each triangle as the sum of its vertices.
3. Emit the current triangle; move its vertices to the front of the modelled cache.
4. Remove the triangle from its vertices' lists, which also lowers their remaining counts.
5. Rescore cached vertices, push the changes onto their triangles, and pick the best triangle among them.
6. If none, take the next unused triangle in input order; repeat until all are emitted.
7. Optionally check the result with a cache simulation (ACMR, ATVR).

## Pitfalls and failure modes

Unmerged duplicate vertices hide sharing, so the optimiser cannot help. Reordering triangles changes draw order, which matters for transparent surfaces drawn without sorting. The vertex buffer order is left alone; the README follows this step with vertex fetch optimisation to reorder vertex memory, and overdraw optimisation can trade some cache efficiency for less overdraw. The score tables are tuned for current desktop GPUs; `meshopt_optimizeVertexCacheFifo` targets a fixed FIFO cache instead (recommended size 16), which the README says is generally slower to render on most GPUs but runs about twice as fast. ACMR numbers depend on the cache model used to measure them, so compare like with like.

## Performance notes

The pass touches each triangle a fixed number of times plus the cache entries per step, so it is linear in practice, as in Forsyth's paper. A regular grid has about two triangles per vertex, so no order can go much below 0.5 vertices per triangle on it. No timings were taken for this card.

## Test vectors

From a JavaScript port of the pinned loop and tables, measured with a 16-entry FIFO cache as `meshopt_analyzeVertexCache` does (no warp or group limits), run on 14 Dec 2026. Grid meshes of quads split into two triangles, rows in order: 16 x 8 (256 triangles) ACMR 1.063, 32 x 32 1.031, 100 x 100 1.010. The same grids with triangles shuffled: 2.727, 2.970, 2.996. After optimising the shuffled order: 0.676, 0.644 (ATVR 1.210), 0.635. The optimised list holds exactly the same set of triangles as the input.

## Alternatives

Tipsy (Sander, Nehab and Barczak), also credited in the meshoptimizer source, which targets a known cache size and can also reduce overdraw. Hoppe's method for a known cache size and policy, and universal orderings (Bogomjakov), both discussed by Forsyth. Triangle strips, the older way to share vertices. Meshlet building (see geometry.meshlet-building) for mesh-shader pipelines, where locality inside each meshlet matters more than a global order.
