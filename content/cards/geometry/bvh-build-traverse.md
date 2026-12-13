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
related:
  - voxels.sparse-voxel-octree-traversal
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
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
