---
id: procedural.transvoxel
title: Transvoxel seams between LOD levels
summary: Extract smooth isosurfaces with marching cubes and stitch chunks of different resolution with special transition cells, so there are no cracks.
domain: procedural
tags:
  - marching-cubes
  - lod
  - isosurface
status: draft
diagram:
  file: transvoxel.svg
  alt: "Left: a coarse chunk next to a finer chunk leaves a crack where their surfaces meet. Right: a thin transition cell samples nine points on the fine face and four on the coarse face and uses its own table to join them without cracks."
references:
  - kind: code
    repo: EricLengyel/Transvoxel
    commit: 51a494f03c5b024cd153b596bcc7152eb3cc93a6
    path: Transvoxel.cpp
    lines:
      - 15
      - 35
    sha256: cbb8b0cc6ac0697f15fb76db5add8f3bde357402c2689449696235f6d3a32ed6
    licence: MIT
    note: Data layout for the regular (marching cubes) cell classes.
  - kind: doc
    title: Transvoxel Algorithm (Eric Lengyel)
    url: https://transvoxel.org/
related:
  - voxels.binary-greedy-meshing
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

A signed density field sampled on a grid, chunked at several resolutions.

## Reference mechanism

Inside chunks, the 8 corner signs of each cell index a table of triangulations (a modified marching cubes table that avoids holes). Where a chunk borders a finer one, a thin transition cell samples 9 points on the fine face and 4 on the coarse face and uses a second table to connect them without cracks.

## Data contract

Tables: regular cell class, vertex data, transition cell class and data. In: densities. Out: triangles with vertex positions on edges.

## Implementation sequence

1. Sample density.
2. Regular cells via tables.
3. Transition cells on faces bordering finer chunks.
4. Reuse vertices along shared edges.

## Pitfalls and failure modes

Normals across LOD borders need the shifted vertex trick from the dissertation.

## Performance notes

Linear in cells.

## Test vectors

None yet.

## Alternatives

Dual contouring for sharp features.
