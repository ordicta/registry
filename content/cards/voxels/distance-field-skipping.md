---
id: voxels.distance-field-skipping
title: Axis-aligned distance fields for empty space
summary: Store, per empty cell, how far a ray can safely jump in each axis direction, so traversal skips empty space in one step.
domain: voxels
tags:
  - distance-field
  - empty-space-skipping
  - naadf
status: draft
diagram:
  file: distance-field-skipping.svg
  alt: A grid with solid cells. At the ray's current empty cell a stored empty box is drawn; the ray jumps straight to the box exit, then reads the next cell's box, crossing open space in a few large steps before hitting a solid cell.
references:
  - kind: code
    repo: cg-tuwien/NAADF
    commit: 3ea3bb6a836aa4a30277c055f812d65a9d7d6766
    path: NAADF/Content/shaders/render/rayTracing.fxh
    lines:
      - 73
      - 148
    sha256: 541288eb085b5b0c92a92c9b912efa6513c683c843949abcf0b00eb5169a2450
    licence: MIT
    note: Traversal loop that reads per-cell skip distances before stepping.
  - kind: doc
    title: NAADF (Ulschmid et al., 2026), Computer Graphics Forum, CC BY 4.0
    url: https://onlinelibrary.wiley.com/doi/full/10.1111/cgf.70413
related:
  - voxels.dda-grid-traversal
  - voxels.sparse-brick-map
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: engine-research-2026-12-13
updated: 2026-12-13
leave_alone:
  - "The voxel data itself. Distance fields are a separate acceleration structure rebuilt from it."
  - "The hit result format that shading and picking read."
---

## Inputs and assumptions

A hierarchical voxel grid. Empty cells carry distance values to the nearest solid cell along each signed axis.

## Reference mechanism

Instead of one radius per cell, the cell stores bounds of an empty box around it. A ray intersects that box and jumps to its exit in one step. The research notes that local empty boxes are cheap to maintain, while global updates after edits are the expensive part.

## Data contract

Per empty cell: six small integers (box extents) or a packed equivalent. Ray state: integer cell plus fractional offset.

## Implementation sequence

1. Compute empty boxes per chunk after load or edit.
2. In traversal, read the box, intersect with rayAABB, move to the exit.
3. Fall back to plain stepping inside solid regions.

## Pitfalls and failure modes

Edits invalidate boxes in neighbouring cells. Large boxes near grazing angles can step past thin features if bounds are off by one.

## Performance notes

Authors report timings in the paper tables on their hardware. Measure skip counts per ray before and after on your own scenes.

## Test vectors

None yet.

## Alternatives

Brick masks for frequent edits; octree for memory.
