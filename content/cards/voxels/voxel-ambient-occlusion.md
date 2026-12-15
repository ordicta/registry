---
id: voxels.voxel-ambient-occlusion
title: Per-vertex voxel ambient occlusion
summary: Darken each face corner of a block mesh based on which of its three neighbouring blocks are solid.
domain: voxels
tags:
  - ambient-occlusion
  - meshing
  - minecraft-style
status: draft
diagram:
  file: voxel-ambient-occlusion.svg
  alt: A face corner with its two side blocks and the diagonal corner block. If both sides are solid the corner level is 0; otherwise it is 3 minus the number of solid blocks among side1, side2 and corner. A table shows levels 3, 2, 1 and 0 with matching shading.
references:
  - kind: code
    repo: fogleman/Craft
    commit: d6888a6e1e54340358ce25b1220f410541360b6b
    path: src/main.c
    lines:
      - 879
      - 909
    sha256: 9589fa2433d04e6acb1a5a443513a7afd46515e16c502da85436f98ca18d0b75
    licence: MIT
    note: Computes the four corner values for each face from neighbour occupancy.
  - kind: doc
    title: Ambient occlusion for Minecraft-like worlds (Mikola Lysenko, 0fps, 2013)
    url: https://0fps.net/2013/07/03/ambient-occlusion-for-minecraft-like-worlds/
related:
  - voxels.binary-greedy-meshing
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: engine-research-2026-12-13
updated: 2026-12-13
leave_alone:
  - "Block occupancy data. AO only reads neighbours."
  - "Lighting beyond ambient, such as sun and torches, which is added separately."
---

## Inputs and assumptions

Block occupancy around each exposed face.

## Reference mechanism

For a face corner look at side1, side2 and the diagonal corner block on the face's outer layer. If both sides are solid the corner gets the darkest value; otherwise the value is 3 minus the number of solid blocks among the three. The four values are interpolated across the face. Quads are split along the diagonal that matches the brighter pair so shading stays symmetric.

## Data contract

In: 3x3 neighbourhood of occupancy per face. Out: four AO levels 0-3 per face.

## Implementation sequence

1. For each exposed face gather the 8 surrounding cells on its outer layer.
2. Compute the four corner levels.
3. Flip the quad diagonal when a0+a3 > a1+a2 (or the reverse, per convention).
4. Pass AO as a vertex attribute.

## Pitfalls and failure modes

Greedy meshing merges faces with different AO unless AO is part of the merge key. Forgetting the diagonal flip causes visible creases.

## Performance notes

Free at render time; cost is in meshing.

## Test vectors

side1 = 1, side2 = 1, corner = any: level 0. side1 = 0, side2 = 1, corner = 1: level 1. All clear: level 3.

## Alternatives

Screen-space AO for non-blocky scenes; traced AO for higher quality.
