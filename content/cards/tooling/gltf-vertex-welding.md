---
id: tooling.gltf-vertex-welding
title: "Welding duplicate vertices in glTF meshes"
summary: "Turn a duplicated mesh into an indexed one: walk vertices in order, look each up in a hash table keyed by all its attributes, reuse an earlier identical vertex when one exists, and compact the arrays so each distinct vertex is stored once."
domain: tooling
tags:
  - gltf
  - welding
  - indexing
  - mesh-optimization
  - asset-pipeline
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: gltf-vertex-welding.svg
  alt: "Outline of Welding duplicate vertices in glTF meshes. Left: the 5 steps of the implementation sequence in order, from \"Read the primitive's vertices and indices\" to \"Compact attributes and write indices\". Right: the implementation it describes: glTF-Transform weld (donmccurdy/glTF-Transform). Bottom: the main cost note."
references:
  - kind: code
    repo: donmccurdy/glTF-Transform
    commit: c5cfdeb0d57162b4d920104d2e8c203331f2810b
    path: "packages/functions/src/weld.ts"
    lines: [150, 165]
    sha256: a27699fcdc8541304794f2fa02c4c312074613bb461ab087061c34ce0f581833
    licence: MIT
    note: "Welding loop: look up each source vertex in the hash table and map it to a new or existing destination index."
implementations:
  - id: gltf-transform-weld
    variant: "glTF-Transform weld"
    repo: donmccurdy/glTF-Transform
    commit: c5cfdeb0d57162b4d920104d2e8c203331f2810b
    tech: "TypeScript, glTF"
    licence: MIT
    summary: "A transform that welds identical vertices of each mesh primitive using a hash table and rewrites indices and attributes."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: donmccurdy/glTF-Transform
        commit: c5cfdeb0d57162b4d920104d2e8c203331f2810b
        path: "packages/functions/src/weld.ts"
        lines: [150, 165]
        sha256: a27699fcdc8541304794f2fa02c4c312074613bb461ab087061c34ce0f581833
        licence: MIT
        note: "Welding loop: look up each source vertex in the hash table and map it to a new or existing destination index."
related:
  - geometry.vertex-cache-optimization
  - geometry.mesh-compression-edgebreaker
discovered_via:
  name: "@jgrebski's open-source game dev index"
  url: https://directedgames.com/build/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: jgrebski-index-2026-12-15
updated: 2026-12-15
---

## Inputs and assumptions

The host application's scene, data or state, and its update or render loop.

## Reference mechanism

A primitive may store vertices without indices, or repeat identical vertices. Welding skips primitives that already have indices unless overwriting is requested, and skips point primitives.

A vertex stream reads all attributes of a vertex. A hash table sized to a power of two holds source indices. Walking the indices in order, each source vertex not yet mapped is looked up: if no identical vertex is stored, it is added and given the next destination index; if one exists, the source vertex maps to that vertex's destination index.

Finally the primitive is compacted with the map, keeping one copy of each distinct vertex and writing indices that refer to them.

## Data contract

Inputs: the data named above. Settings: the tunable values named above. State: cached results and flags. Output: the result the application draws, sends or plays.

## Implementation sequence

1. Read the primitive's vertices and indices.
2. Create a hash table and a map from old to new indices.
3. For each vertex, look up an identical earlier vertex.
4. Assign a new index or reuse the existing one.
5. Compact attributes and write indices.

## Pitfalls and failure modes

Vertices on a hard edge differ in normals and must stay separate. A hash table that is too small slows lookups. Floating point noise can prevent welding.

## Performance notes

Hash lookups make welding linear in vertex count.

## Test vectors

A cube stored as 36 separate vertices becomes 24 after welding. Indexed output draws the same shape.

## Alternatives

Tolerance-based welding. Meshoptimizer indexing.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: donmccurdy/glTF-Transform (MIT), read at the pinned commit above. This card is the registry's own description of that code.
