---
id: geometry.bvh-build-traverse
title: BVH build and ray traversal
summary: Build a bounding volume hierarchy over triangles using the surface area heuristic, then trace rays by visiting the nearer child first.
domain: geometry
tags:
  - bvh
  - ray-tracing
  - sah
status: draft
diagram:
  file: bvh-build-traverse.svg
  alt: "Left: triangles grouped into nested bounding boxes. Right: the matching binary tree. A ray tests both children of a node and visits the nearer hit child first, skipping boxes farther than the closest hit found so far. Splits are chosen by the surface area heuristic."
references:
  - kind: code
    repo: jbikker/tinybvh
    commit: 58439efd892f6738f7ffc4e7fcf3cd50ecb9a3b2
    path: tiny_bvh.h
    lines:
      - 98
      - 138
    sha256: eb3af0ee27b83da20bd32ade7f3b6c4ce5fd7bdc4980ef451c951681944ca445
    licence: MIT
    note: "Single-header BVH library: node layouts, build and intersect declarations."
  - kind: doc
    title: How to build a BVH (Jacco Bikker, article series)
    url: https://jacco.ompf2.com/2022/04/13/how-to-build-a-bvh-part-1-basics/
implementations:
  - id: gkjohnson-three-mesh-bvh
    variant: three-mesh-bvh
    repo: gkjohnson/three-mesh-bvh
    commit: 5f0cba5a1145122961cbeb37b6ce1f504eaab09a
    tech: JavaScript, three.js
    licence: MIT
    summary: "three-mesh-bvh builds a BVH over a three.js geometry and walks it with a generic shapecast. A bounds callback decides for each child box whether to skip it, treat it as fully contained and take its whole triangle range, or descend; an optional score sets which child is visited first. Its bvhcast walks two BVHs together to find overlapping triangle pairs."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: gkjohnson/three-mesh-bvh
        commit: 5f0cba5a1145122961cbeb37b6ce1f504eaab09a
        path: src/core/cast/shapecast.js
        lines:
          - 12
          - 20
        sha256: f4bb9c9f20a308d4f1c12e35e0bd60fbf81e6f0d8588e7b4d31df2bcc8147702
        licence: MIT
        note: shapecast entry point and its callback arguments
      - kind: code
        repo: gkjohnson/three-mesh-bvh
        commit: 5f0cba5a1145122961cbeb37b6ce1f504eaab09a
        path: src/core/cast/shapecast.js
        lines:
          - 108
          - 128
        sha256: 7ce42c0ac5abffbcab576b9b6b9c28653fc54794e96e65be6cac4cff1371d35e
        licence: MIT
        note: child box test, contained ranges and descent in shapecast
      - kind: code
        repo: gkjohnson/three-mesh-bvh
        commit: 5f0cba5a1145122961cbeb37b6ce1f504eaab09a
        path: src/core/MeshBVH.js
        lines:
          - 645
          - 657
        sha256: 512ee50a0b6540867ebb002c1a59e89f89fe0719c436bd13131488ad7046bcd3
        licence: MIT
        note: bvhcast signature and triangle setup
related:
  - voxels.sparse-voxel-octree-traversal
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

Triangle soup or indexed triangles.

## Reference mechanism

Recursively split primitives. The surface area heuristic picks the split minimising (area_left * count_left + area_right * count_right) / area_parent, using binned centroids. Traversal keeps a stack, tests both children's boxes, and descends the nearer hit child first, culling boxes farther than the current closest hit.

## Data contract

Node: AABB plus either two child indices or a primitive range. Ray: origin, direction, inverse direction, tmax.

## Implementation sequence

1. Compute bounds and centroids.
2. Binned SAH split.
3. Flatten nodes into an array.
4. Stack-based traversal; refit for animation.

## Pitfalls and failure modes

Degenerate triangles and zero-width boxes. Refit-only updates degrade quality after big motion.

## Performance notes

Build cost versus trace quality is the main trade-off.

## Test vectors

None yet.

## Alternatives

Voxel hierarchies for voxel scenes; hardware ray tracing APIs.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/), for the extra implementation listed on this card: three-mesh-bvh (gkjohnson/three-mesh-bvh, MIT). The source is the upstream code, read at the pinned commit in that entry. This card is the registry's own description of that code.
