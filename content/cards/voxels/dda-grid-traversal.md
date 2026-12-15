---
id: voxels.dda-grid-traversal
title: Grid ray traversal (DDA)
summary: Step a ray through a uniform voxel grid one cell at a time, always crossing the nearest cell boundary next.
domain: voxels
tags:
  - ray-tracing
  - grid
  - traversal
status: draft
diagram:
  file: dda-grid-traversal.svg
  alt: "A ray crosses a grid from cell (0,0). Each step moves to the neighbouring cell whose boundary is nearest: visited cells (0,0), (1,0), (1,1), (2,1), (3,1) are shaded, with crossing points labelled by their ray distance t."
demo:
  id: dda
  animated: true
references:
  - kind: code
    repo: cg-tuwien/NAADF
    commit: 3ea3bb6a836aa4a30277c055f812d65a9d7d6766
    path: NAADF/Content/shaders/render/rayTracing.fxh
    lines:
      - 73
      - 113
    sha256: 17dc1ec5f47642420b3364611bb70dc3509e905ee6666b7448529918f149279e
    licence: MIT
    note: Integer-origin ray stepping over a hierarchical grid with a step cap.
  - kind: doc
    title: A Fast Voxel Traversal Algorithm for Ray Tracing (Amanatides and Woo, 1987)
    url: https://www.eecs.yorku.ca/~amana/research/grid.pdf
related:
  - voxels.distance-field-skipping
  - voxels.sparse-brick-map
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: engine-research-2026-12-13
updated: 2026-12-13
leave_alone:
  - "The voxel storage layout and chunk indexing. Traversal only reads cells through a lookup."
  - "The camera and picking code's ray conventions (origin, direction, units), which the traversal takes as given."
---

## Inputs and assumptions

A ray origin and direction in grid units. Cells are unit cubes. The direction may have zero components.

## Reference mechanism

For each axis keep tMax, the ray distance to the next cell boundary on that axis, and tDelta, the distance between boundaries (1/|dir|). Each step picks the axis with the smallest tMax, moves the cell index by the sign of the direction on that axis, and adds tDelta to that tMax. The visit order is exact: no cell the ray passes through is skipped.

## Data contract

In: origin (float3), dir (float3, non-zero length), max steps. Out: first solid cell index, hit distance t, and the face normal (the axis last stepped, negated sign).

## Implementation sequence

1. Compute the starting cell with floor().
2. Set step = sign(dir), tDelta = 1/abs(dir) (infinity for zero).
3. Set tMax per axis from the fractional position to the next boundary.
4. Loop: test the cell, pick the smallest tMax, advance, stop at a hit or the step cap.

## Pitfalls and failure modes

Zero direction components need infinity, not a divide-by-zero. Long rays from a float origin lose precision; NAADF splits the origin into an integer cell and a fraction for this reason. Ties between axes must be broken consistently or edges flicker.

## Performance notes

One compare chain per step. Cost grows with distance travelled in cells, which is why sparse structures skip empty space first.

## Test vectors

Origin (0.5, 0.5, 0.5), direction (1, 0.5, 0), cells visited: (0,0,0), (1,0,0), (1,1,0), (2,1,0), (3,1,0). The step from (1,0,0) to (1,1,0) happens at t = 1.0.

## Alternatives

Use a sparse hierarchy (octree, 64-tree, brick map) when most of the grid is empty. Use a distance field when you can afford to store one.
