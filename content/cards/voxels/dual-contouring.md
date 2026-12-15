---
id: voxels.dual-contouring
title: Dual contouring
summary: Turn a solid-or-empty field into a mesh by putting one vertex in each grid cell the surface passes through, where it best fits the surface's slope, then joining the four cells around every crossed edge into a quad.
domain: voxels
tags:
  - dual-contouring
  - isosurface
  - meshing
  - hermite-data
  - qef
  - sharp-features
status: draft
diagram:
  file: dual-contouring.svg
  alt: A two-dimensional grid with a square shape whose corner sits inside one cell. Edges where the inside and outside change are marked with a crossing point and an arrow showing the surface direction there. In each crossed cell, one vertex is placed where the lines through those crossing points meet, which puts a vertex right on the square's corner. Neighbouring cell vertices are joined across every crossed edge. A side note shows the same idea in 3D, where the four cells around a crossed edge give one quad.
demo:
  id: dualcontour
  animated: true
references:
  - kind: code
    repo: nickgildea/fast_dual_contouring
    commit: 2dbe5c22900bf69e4ae3f4dcfb54e126e8a0f22f
    path: fast_dc.cpp
    lines:
      - 197
      - 251
    sha256: 252482b62301857ae5cc737401be09500c16fd0fd07b86db74d60fb6bd991cb4
    licence: Unlicense
    note: Finds crossed edges. For each grid point and axis it checks for a sign change, takes the crossing as the smallest absolute density among 16 samples along the edge, estimates the normal by central differences, stores the winding and marks the four cells sharing the edge.
  - kind: code
    repo: nickgildea/fast_dual_contouring
    commit: 2dbe5c22900bf69e4ae3f4dcfb54e126e8a0f22f
    path: fast_dc.cpp
    lines:
      - 255
      - 305
    sha256: ae5ff9490cdde59de415e48df2bdd283e19643d45104ca26add0174487d28a9c
    licence: Unlicense
    note: One vertex per active cell. Gathers the crossing points and normals from up to 12 cell edges, solves a quadratic error function (QEF) for the vertex position and averages the normals for shading.
  - kind: code
    repo: nickgildea/fast_dual_contouring
    commit: 2dbe5c22900bf69e4ae3f4dcfb54e126e8a0f22f
    path: fast_dc.cpp
    lines:
      - 309
      - 378
    sha256: 19901961b712787ad8118b7e271b36c39dc87aed3a6690a0af3ab8aef0440e70
    licence: Unlicense
    note: Builds faces. For each active edge it looks up the vertices of the four cells sharing it and, only if all four exist, emits two triangles whose order depends on which side of the edge is solid.
  - kind: doc
    title: Tao Ju, Frank Losasso, Scott Schaefer and Joe Warren, Dual Contouring of Hermite Data (SIGGRAPH 2002)
    url: https://www.cs.rice.edu/~jwarren/papers/dualcontour.pdf
  - kind: doc
    title: Boris the Brave, Dual Contouring Tutorial
    url: https://www.boristhebrave.com/2018/04/15/dual-contouring-tutorial/
related:
  - voxels.marching-cubes
  - procedural.transvoxel
  - geometry.mesh-simplification
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The density field or voxel data. Meshing reads it and outputs a new mesh."
  - "Collision, which can keep using the voxels or its own mesh until the new one is checked."
---

## Inputs and assumptions

A density or signed distance function (negative inside, positive outside, or the reverse) that you can sample anywhere, or voxel data with stored crossing points and normals. "Hermite data" just means: where the surface crosses each grid edge, and which way the surface faces there. A regular grid or an octree of cells.

## Reference mechanism

Ju, Losasso, Schaefer and Warren's 2002 paper gives the method in two rules: for each cube with a sign change, make one vertex at the point that minimises a quadratic error function built from the crossing points and normals; for each edge with a sign change, make a quad joining the vertices of the four cubes that share it. The quadratic error function adds up, for each crossing, the squared distance from the vertex to the plane through that crossing with that normal, so the best point sits where those planes meet. Because the vertex can go anywhere inside the cell, sharp edges and corners survive, which marching cubes cuts off. The paper notes that nearly flat areas give an almost singular system and the answer can land far outside the cube, so it solves with a pseudo-inverse that drops small singular values (they typically truncate below 0.1) and pulls the answer towards the average of the crossing points. Boris the Brave's tutorial makes the same warning from practice and suggests limiting the solution to the cell and adding a small pull towards the cell centre. The cited C++ follows the two rules directly: one pass over every grid point and axis finds crossed edges and marks their four cells; a second pass solves one QEF per marked cell; a third pass joins the four cell vertices around each crossed edge into two triangles, flipping the order by which end of the edge is solid.

## Data contract

In: density f(p) (or sampled grid plus crossings and normals), grid size and spacing, iso level (usually 0). Out: a vertex list (one vertex per crossed cell, with position and averaged normal) and a triangle list (two per crossed edge whose four cells are all present). Face winding follows the sign at the edge's first end so normals point out of the solid.

## Implementation sequence

1. Sample the density at grid corners.
2. For each grid edge with a sign change, find the crossing (interpolate, or search along the edge) and the normal (gradient by central differences).
3. Mark the four cells around each crossed edge as active.
4. For each active cell, build the QEF from its crossings and normals and solve it, keeping the result inside the cell (clamp, or bias towards the mass point).
5. For each crossed edge, emit a quad from the four cell vertices, choosing the winding from the edge's sign direction.
6. Optionally collapse cells in an octree where the QEF error is small to get fewer, larger faces.

## Pitfalls and failure modes

Solving the QEF without care puts vertices outside their cells on flat or almost flat surfaces, which folds triangles; use a truncated pseudo-inverse, a centre bias or clamping. The output can intersect itself and is not guaranteed to be a clean two-sided surface where thin features fall inside one cell. Bad normals (for example from a blocky density) produce stray spikes. At the edge of a chunk the quads need cells from the neighbouring chunk, so mesh with one cell of overlap. The cited code finds crossings by sampling 16 points along each edge, which is simple but limits precision to a sixteenth of a cell.

## Performance notes

Work is proportional to the number of crossed edges, not the volume, once crossings are found; the sampling pass touches every grid point. The cited code stores active cells and edges in hash maps keyed by packed 10-bit coordinates. No measured numbers were taken for this card.

## Test vectors

A sphere of radius 5 on a grid with spacing 1 gives a closed mesh whose vertices are all close to distance 5 from the centre. An axis-aligned cube with corners in the middle of cells keeps its corners as single vertices (marching cubes would cut them off). A density that never changes sign gives an empty mesh.

## Alternatives

Marching cubes (see its card): simpler per cell, no normals needed, but rounds off sharp features. Surface nets: same dual layout but puts each vertex at the average of the crossings, which is smooth and robust but loses sharp edges. Transvoxel for joining levels of detail on marching-cubes meshes. Greedy meshing for blocky voxel art.
