---
id: voxels.wide-64-tree
title: 64-ary voxel tree (Tree64)
summary: A sparse tree where each node covers 4x4x4 children with a 64-bit occupancy mask, so rays descend in fewer, wider steps.
domain: voxels
tags:
  - tree64
  - sparse
  - ray-tracing
  - popcount
status: draft
diagram:
  file: wide-64-tree.svg
  alt: A 64-ary node shown as a 4 by 4 slice of its 4x4x4 children with occupied bits shaded. The packed child slot for child i is the first child index plus the popcount of mask bits below i, worked through for an example.
references:
  - kind: code
    repo: dubiousconst282/VoxelRT
    commit: e605812840a9f6abbadf84a436f8602e2972ee43
    path: src/VoxelRT/Shaders/Backends/Tree64/Map.slang
    lines:
      - 39
      - 129
    sha256: 66e3cf80b0c3367a5b275ef70af55596cc9fa50dadb1cd899b7d0df1e05d06df
    licence: MIT
    note: Slang traversal of a 64-wide tree with mask tests and float-exponent scale tricks.
related:
  - voxels.sparse-voxel-octree-traversal
  - voxels.sparse-brick-map
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: engine-research-2026-12-13
updated: 2026-12-13
leave_alone:
  - "The voxel data and material ids. The tree is a storage and traversal structure over them."
  - "The hit result format that shading reads."
---

## Inputs and assumptions

Voxel data grouped into 4x4x4 blocks at every level. Each node holds a 64-bit population mask and the index of its first child.

## Reference mechanism

Children are packed densely, so the slot for child i is firstChild + popcount(mask & ((1<<i)-1)). A ray inside a node checks the mask bit of its current 4x4x4 cell. Set bits descend. Clear bits advance the ray to the cell exit. Leaving the node pops to the level where the position bits change, computed from float exponents as in the octree method.

## Data contract

Node: 64-bit mask, 31-bit child offset, leaf flag. Ray: origin and direction normalised into the root cube.

## Implementation sequence

1. Build bottom-up, packing 4x4x4 groups.
2. Store children contiguously per node.
3. Traverse with a small stack of node indices per level.
4. Optionally stop early at a coarse level for distant or shadow rays.

## Pitfalls and failure modes

64-bit integer support in shaders varies; split into two 32-bit words where needed. Edits force repacking of a node's children.

## Performance notes

The VoxelRT repository benchmarks this against an octree, brick map and flat grid on the author's hardware only.

## Test vectors

Mask 0b1011, child 3: offset = popcount(0b011) = 2.

## Alternatives

Octree for simpler code, brick map for fast edits.
