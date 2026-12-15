---
id: geometry.shadow-index-buffer
title: Shadow index buffers for depth-only passes
summary: Build a second index buffer that points vertices sharing a position at one vertex, so shadow maps and depth pre-passes load fewer vertices while the normal pass keeps its split vertices.
domain: geometry
tags:
  - index-buffer
  - shadow-maps
  - depth-prepass
  - vertex-cache
  - mesh-optimisation
status: draft
diagram:
  file: shadow-index-buffer.svg
  alt: "Left, top: two quads that share an edge, each with its own four vertices because their normals differ, so the two shared corners are stored twice: vertices 0 to 7. The original index buffer is 0 1 2 0 2 3 4 5 6 4 6 7. Middle: a hash table keyed on the position bytes maps vertex 4 to 1 and vertex 7 to 2, the first vertex seen at each position. Bottom: the shadow index buffer 0 1 2 0 2 3 1 5 6 1 6 2 uses six distinct vertices instead of eight and is used only for depth and shadow passes, with the same vertex data. Right, the steps."
demo:
  id: shadowidx
  animated: true
references:
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/indexgenerator.cpp
    lines:
      - 311
      - 337
    sha256: 0d8d6696c1c22c8da518c2e88d37cf697ee72ef13fdc87c4866ff6af11f59b52
    licence: MIT
    note: generateShadowBuffer - walk the indices in order; the first time a vertex is met, look it up in a hash table of earlier vertices and remember the match (or itself); write the remembered index for every occurrence.
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/indexgenerator.cpp
    lines:
      - 46
      - 61
    sha256: 5fddc575151cea63ce6a01b8d9ce1eb539c951cf1023020080ba2d27b3723e85
    licence: MIT
    note: VertexHasher - hash the first vertex_size bytes of a vertex and compare two vertices with memcmp over the same bytes, so equality is exact byte equality.
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/indexgenerator.cpp
    lines:
      - 211
      - 235
    sha256: 42703f6660962bacd577891d05f49342ee1c067e3e2e1b6a8b4da33991370fa8
    licence: MIT
    note: hashLookup - power-of-two open-addressing table with quadratic probing; returns the empty slot or the slot holding an equal vertex.
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/indexgenerator.cpp
    lines:
      - 530
      - 542
    sha256: 776b82718da53ef2c29a4af3b546c2c4ebf36a8986823e7772a786f45ff2b36e
    licence: MIT
    note: meshopt_generateShadowIndexBuffer - checks that the index count is a multiple of three and the key size is 1 to 256 bytes within the stride, then runs the shadow buffer pass with the byte hasher.
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/meshoptimizer.h
    lines:
      - 128
      - 135
    sha256: 257ea378368a4004a13d6ed30c49358422c66f7a65e6ae0853db55d00afa038c
    licence: MIT
    note: API notes - vertices equal in their first vertex_size bytes map to the first such vertex; padding counts, so it should be zeroed; the result is meant for depth pre-pass or shadow map rendering.
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: README.md
    lines:
      - 161
      - 181
    sha256: bd4dba127bf6ba726062074d73291baca244080e04992686fe844d5427aef664
    licence: MIT
    note: Shadow indexing section - run it after other optimisations because the vertex data is shared, optionally re-run vertex cache optimisation on the result, and add UVs or skinning data to the key when the depth pass needs them.
  - kind: doc
    title: meshoptimizer documentation site
    url: https://meshoptimizer.org/
related:
  - geometry.vertex-cache-optimization
  - geometry.overdraw-optimization
  - tooling.gltf-vertex-welding
  - rendering.cascaded-shadow-maps
  - rendering.point-light-cube-shadows
  - geometry.meshlet-building
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

An indexed triangle mesh whose vertex buffer has split vertices: the same position stored several times because the copies differ in normal, UV, tangent or colour. Hard edges, UV seams and lightmap seams all cause this; a flat-shaded cube has 24 vertices for 8 corners. The mesh is also drawn by passes that only need positions: shadow maps (often several per light) and a depth pre-pass. The reference is meshoptimizer, an MIT-licensed mesh processing library.

## Reference mechanism

A depth-only pass reads positions and nothing else, so for that pass the split copies are needless: the GPU transforms the same position several times and fetches more vertex data than it must. The shadow index buffer is a second index buffer over the same vertex buffer. It lists the same triangles in the same order, but every vertex index is replaced by the index of the first vertex that has the same position. The main pass keeps the original indices; depth and shadow passes use the new ones.

meshoptimizer builds it in one walk over the original indices. It keeps a remap entry per vertex, initially empty, and a hash table of representative vertices. When an index is met for the first time, the vertex's key bytes (the first vertex_size bytes, normally the three position floats) are looked up in the table. If an earlier vertex with identical bytes is there, that vertex becomes this one's representative; if not, the vertex is stored as its own representative. The remapped index is written for every occurrence. Equality is exact byte comparison (memcmp), not a distance tolerance. The hash table has a power-of-two size of at least 1.25 times the vertex count and resolves collisions with quadratic probing.

A variant takes several streams as the key, for vertex layouts where the needed data is not contiguous, for example positions plus UVs for alpha-tested leaves, or positions plus bone weights for skinned meshes, whose depth pass still has to animate. The library's notes suggest optimising the new index buffer for the vertex cache afterwards, and point out that a mesh with few seams gains little.

## Data contract

In: the original index buffer (count a multiple of three), the vertex buffer, the key size in bytes (1 to 256) and the vertex stride. Out: a new index buffer of the same length that indexes the same vertex buffer. Each output index points at the first vertex (in index order of first use) with identical key bytes. Nothing in the vertex buffer changes.

## Implementation sequence

1. Finish other mesh optimisations first (vertex cache, overdraw, vertex fetch), since they reorder the shared vertex data.
2. Choose the key: positions only, or positions plus anything the depth shader reads.
3. Generate the shadow index buffer; optionally re-run vertex cache optimisation on it.
4. Upload it next to the original index buffer.
5. Bind it for shadow and depth pre-pass draws only, with a position-only vertex layout if the format allows.

## Pitfalls and failure modes

Equality is bitwise: positions that differ in the last bit (from separate exports or quantisation) are not merged, and 0.0 and -0.0 count as different; weld or quantise positions first if needed. Padding bytes inside the key must be zeroed or equal vertices may not match. If the depth pass reads anything beyond the key, such as UVs for alpha testing or skin weights, merging on positions alone gives wrong results; add those to the key. Running other optimisations after generating it would invalidate it. Memory grows by one index buffer per mesh, which only pays off when seams are common.

## Performance notes

Generation is one pass over the indices with a hash lookup per distinct vertex; it is done once at import. The saving at draw time depends on how many vertices were split: a flat-shaded cube goes from 24 to 8 transformed vertices, while a smooth mesh with few seams barely changes. Shadow passes for several cascades or cube faces multiply the saving. No timings were taken for this card.

## Test vectors

Computed with a JavaScript port of the cited walk. A cube with flat normals stored as 24 vertices (4 per face) and 36 indices: the original buffer uses 24 distinct vertices, the shadow buffer 8; through a 16-entry first-in first-out cache, vertex loads drop from 24 to 8. Two quads sharing an edge with indices 0 1 2 0 2 3 4 5 6 4 6 7, where vertex 4 has the same position as 1 and 7 the same as 2: the shadow buffer is 0 1 2 0 2 3 1 5 6 1 6 2. A 5 by 4 grid of flat-shaded quads (80 vertices, 40 triangles) uses 30 distinct vertices in its shadow buffer.

## Alternatives

Welding vertices by position for the whole mesh, which loses the hard edges and seams the main pass needs. A separate position-only mesh for shadows, which also allows a simplified shadow LOD. Position-only vertex streams with the original indices, which saves bandwidth but not repeated transforms. Meshlet or cluster pipelines that deduplicate per cluster.
