---
id: voxels.marching-cubes
title: Marching cubes (smooth surfaces from a voxel field)
summary: Turn a grid of density values into a smooth triangle mesh by looking at each little cube of eight samples and filling in the triangles from a lookup table.
domain: voxels
tags:
  - isosurface
  - meshing
  - metaballs
  - smooth-terrain
  - lookup-table
status: draft
diagram:
  file: marching-cubes.svg
  alt: Left, one cube of the grid with its eight corners numbered; corners below the surface level are filled and give an 8-bit case number. Middle, the case number looks up a 12-bit edge mask in the edge table and the triangle list in the triangle table. Right, the surface crosses each flagged edge at a point found by linear interpolation between the two corner values, and the triangles join those points.
demo:
  id: mcubes
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/jsm/objects/MarchingCubes.js
    lines:
      - 238
      - 260
    sha256: ba1204fce85b8f81dfbf0d8658e6a0a82ef39237550119cd2f16dc78e2f7f9ae
    licence: MIT
    note: Reads the eight corner values, sets one bit per corner that is below the surface level, and skips the cube when the edge table says no edge is crossed.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/jsm/objects/MarchingCubes.js
    lines:
      - 147
      - 155
    sha256: 887cf906598a032e29b3b69a559d1cbc21f063323000ff1bd52e8a40816a3ad4
    licence: MIT
    note: Places the vertex on an x edge by linear interpolation, mu = (level - v1) / (v2 - v1), and blends the cached normals by the same amount.
  - kind: doc
    title: Bourke, Polygonising a scalar field (1994)
    url: https://paulbourke.net/geometry/polygonise/
related:
  - procedural.transvoxel
  - voxels.binary-greedy-meshing
  - procedural.fractal-noise
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The scalar field. Meshing reads it and outputs a new mesh."
  - "Edit tools that change the field, which keep writing the same values."
---

## Inputs and assumptions

A 3D grid of numbers (density, distance or "how much rock is here") and a surface level. Points below the level count as one side of the surface and points above it as the other. Used for smooth voxel terrain, caves, metaballs and medical scans, where blocky cubes would look wrong.

## Reference mechanism

The grid is walked one small cube at a time; each cube has eight corner samples. Bourke's write-up describes building an 8-bit index with one bit per corner that is under the surface, giving 256 possible cases. Looking that index up in an edge table returns a 12-bit number, one bit per cube edge the surface crosses. On each crossed edge the vertex is placed by linear interpolation between the two corner values, and a triangle table lists how to join those vertices into triangles.

The cited three.js code does exactly this per cube: it sets bit 1, 2, 8, 4, 16, 32, 128 or 64 for each corner whose value is below the isolation level (the corner numbering follows its table, not plain x/y/z order), returns early when the edge table entry is zero, and for each crossed edge computes mu = (level - v1) / (v2 - v1) to place the vertex and blend the normal.

## Data contract

In: a scalar field of size nx * ny * nz, the cell size, the surface level. Out: a list of triangles (positions, optionally normals from the field gradient). Each cube is independent, so cubes can be processed in parallel.

## Implementation sequence

1. Sample the field at every grid corner (keep it in a flat array).
2. For each cube, build the 8-bit case index from its corners.
3. Skip cubes whose edge-table entry is zero (fully inside or fully outside).
4. Interpolate a vertex on each crossed edge; share vertices between neighbouring cubes if you want an indexed mesh.
5. Emit triangles from the triangle table; take normals from the field gradient for smooth shading.

## Pitfalls and failure modes

Some cases are ambiguous (a face with two diagonal corners inside), and the classic tables can leave small holes between neighbouring cubes; tables or methods that resolve ambiguity fix this. Corner numbering must match the tables you copy, or the mesh comes out scrambled. Dividing by (v2 - v1) when the two values are equal needs a guard. Joining chunks of different resolution leaves cracks; that is what Transvoxel solves.

## Performance notes

Work grows with the number of cubes, but most cubes are empty and exit after one table read. Sharing vertices between neighbouring cubes gives an indexed mesh with fewer duplicate vertices. No measured numbers were taken for this card.

## Test vectors

All eight corners below the level: index 255, edge mask 0, no triangles. All above: index 0, no triangles. Only one corner below: one triangle cutting off that corner. Corner values 0 and 1 with level 0.25: the vertex lands a quarter of the way along the edge.

## Alternatives

Surface nets and dual contouring (one vertex per cube, can keep sharp edges). Transvoxel for joining chunks of different detail. Greedy meshing when you want blocky voxels.
