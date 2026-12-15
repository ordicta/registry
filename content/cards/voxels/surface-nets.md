---
id: voxels.surface-nets
title: Naive surface nets for smooth voxel meshes
summary: Mesh a density field by putting one vertex in each grid cell the surface crosses, at the average of its edge crossings, and joining the four cells around every crossed edge into a quad.
domain: voxels
tags:
  - isosurface
  - meshing
  - dual-method
  - smooth-terrain
  - signed-distance
status: draft
diagram:
  file: surface-nets.svg
  alt: "Left, a 2D slice of a sampled grid: corner dots filled where the density is negative (inside) and hollow where it is positive. The surface crosses some cell edges, marked with small crosses at the interpolated zero. Each cell the surface passes through gets one vertex at the average of its crossings, and vertices of neighbouring cells are joined across every crossed edge, forming a smooth closed outline. Below, the per-edge rule t = f0 / (f0 - f1). Right, the steps of the isosurface library's surfaceNets function."
demo:
  id: surfnets
  animated: true
references:
  - kind: code
    repo: mikolalysenko/isosurface
    commit: 22eba3c8c646a478a79a3871223bab0608fb1c04
    path: lib/surfacenets.js
    lines:
      - 12
      - 43
    sha256: 065a6e83c38ca360817c2b0ff21324499ee03d17f6784b0da999874890849d5a
    licence: MIT
    note: Lookup tables built once - the 12 cube edges as corner pairs, and for each of the 256 inside/outside corner patterns a 12-bit mask of the edges whose ends disagree.
  - kind: code
    repo: mikolalysenko/isosurface
    commit: 22eba3c8c646a478a79a3871223bab0608fb1c04
    path: lib/surfacenets.js
    lines:
      - 83
      - 92
    sha256: ab7020ca4ef492ca6bccf9cce5568d8309957703aa237bab342ac5918d533d8a
    licence: MIT
    note: The march over cells, slice by slice, with a two-slice ring buffer of vertex indices so neighbours on the previous row and slice can be found by a fixed offset.
  - kind: code
    repo: mikolalysenko/isosurface
    commit: 22eba3c8c646a478a79a3871223bab0608fb1c04
    path: lib/surfacenets.js
    lines:
      - 94
      - 161
    sha256: 67ddc5ee7f5ef9c402645580375c80019b67454c554cbe06f70d7c77907b9c44
    licence: MIT
    note: Per cell - sample the 8 corners, build the sign mask, skip cells fully inside or outside, find each crossed edge's zero by linear interpolation and average them into the cell's one vertex.
  - kind: code
    repo: mikolalysenko/isosurface
    commit: 22eba3c8c646a478a79a3871223bab0608fb1c04
    path: lib/surfacenets.js
    lines:
      - 163
      - 192
    sha256: e99f3e159e5e83781a3bc1e6e96a601bd366dcdb1c2824cf4e8cef205260cf34
    licence: MIT
    note: Faces - for each of the three edges leaving the cell's lowest corner that the surface crosses, join this cell's vertex with the three earlier neighbours around that edge as two triangles, flipping the winding by the corner's sign.
  - kind: doc
    title: Mikola Lysenko, Smooth Voxel Terrain (Part 2), 0 FPS
    url: https://0fps.net/2012/07/12/smooth-voxel-terrain-part-2/
  - kind: doc
    title: Sarah F. F. Gibson, Constrained Elastic SurfaceNets, MERL TR99-24
    url: https://www.merl.com/publications/TR99-24
related:
  - voxels.marching-cubes
  - voxels.dual-contouring
  - procedural.transvoxel
  - procedural.marching-squares
  - voxels.binary-greedy-meshing
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A density function sampled on a regular 3D grid: a number per grid point that is negative inside the solid and positive outside (a signed distance works, so does any smooth field such as summed metaballs). The surface is where the value crosses zero. The grid points split space into cubes, called cells here. The goal is a smooth, closed triangle mesh for rendering or collision, without the stair-stepped look of greedy-meshed voxels. The method assumes the field changes roughly linearly between neighbouring samples; features smaller than one cell are lost.

## Reference mechanism

Surface nets is a "dual" method. Marching cubes (see its card) puts vertices on the edges the surface crosses and needs a large table of triangle patterns per cell. Surface nets does the opposite: one vertex per cell that the surface passes through, and one quad for every grid edge the surface crosses. Mikola Lysenko's isosurface library, explained in his Smooth Voxel Terrain article, shows the simple, widely copied form, based on Sarah Gibson's Constrained Elastic SurfaceNets report.

Before meshing, the library builds two small tables. The first lists the 12 edges of a cube as pairs of corner numbers (corners are numbered 0 to 7 by their x, y, z bits). The second maps each of the 256 possible inside/outside patterns of the 8 corners to a 12-bit mask of which edges have one corner inside and one outside.

The mesher then walks every cell. It samples the 8 corners and builds an 8-bit sign mask. A mask of all zeros or all ones means the cell is entirely outside or inside, so it is skipped. Otherwise, for each crossed edge from the table, it finds the zero crossing along that edge by linear interpolation of the two corner values, and it sums those crossing points. The cell's vertex is the average of the crossings, placed in world space with the grid's scale and offset. This averaging is what makes the mesh smooth: the vertex sits roughly in the middle of the surface patch inside the cell rather than on a cell edge.

Faces come from edges. Each cell looks only at the three edges that leave its lowest corner (along x, y and z). If the surface crosses one of them, the four cells that share that edge all have vertices, and three of them have already been visited. The library keeps vertex indices for the current and previous slice in a small ring buffer laid out with one padding cell per row, so each neighbour is a fixed offset away. It emits two triangles joining the four vertices, and chooses the winding from the sign of the lowest corner so the triangles face outward. Cells on the low boundary of the grid skip faces, because their neighbours do not exist.

## Data contract

Input: dims (cells per axis), a function or array of samples f(x, y, z), and bounds (low and high corner in world space). Output: positions (one per surface cell) and triangles as index triples. Optional: per-vertex normals from the field's gradient at the vertex. Inside is f below 0.

## Implementation sequence

1. Build the 12-edge table and the 256-entry edge mask table once.
2. Walk cells slice by slice; read the 8 corner samples (reuse shared corners from the previous row and slice in a production mesher) and build the sign mask.
3. Skip cells whose mask is 0 or 255.
4. For each crossed edge, interpolate t = f0 / (f0 - f1) and add the crossing point, in cell-local coordinates, to a sum; divide by the number of crossings.
5. Convert to world space and store the vertex index for this cell in a ring buffer of two slices.
6. For each of the cell's three low edges that is crossed, and only when the cell is not on the low boundary, emit two triangles from this cell and its three earlier neighbours around the edge, winding by the sign of the low corner.
7. Compute normals from the field gradient (central differences) rather than from triangles, for smooth shading.
8. For chunked worlds, give each chunk one extra layer of samples from its neighbours so the meshes meet.

## Pitfalls and failure modes

Sharp edges and corners are rounded off, because the vertex is an average and ignores the surface direction; use dual contouring when crisp edges matter. A cell can receive surface pieces from two separate sheets (for example a thin wall), and averaging them pulls the single vertex into the middle, which can create non-manifold vertices that Lysenko's article warns about. In the cited library, the grid scale is the bounds size divided by dims, yet only dims samples per axis are taken, so the upper bound itself is never sampled: with bounds of -4 to 4 and dims 8 the samples run from -4 to 3. The library calls the density function 8 times per cell, so shared corners are evaluated up to 8 times; cache samples in a real engine. Chunks meshed independently leave seams unless they share a border of samples. Edges where both ends have nearly equal values are skipped in the interpolation (a tolerance of 1e-6), which still counts them as crossings when dividing, slightly biasing the average towards the cell's lowest corner.

## Performance notes

Work is one pass over the cells, with most cells skipped by the cheap all-in or all-out mask test, so cost grows with the number of cells plus the surface area. Output is about one vertex per surface cell and two triangles per crossed edge, which is fewer vertices than marching cubes for the same grid because vertices are shared by construction. The method runs well on worker threads or compute shaders since each cell is independent apart from the face pass. No timings were taken for this card.

## Test vectors

Run on 15 Dec 2026 with the cited library at the pinned commit (Node). A plane x = 1.5 on dims [4, 4, 4] with default bounds gives 9 vertices, all at x = 1.5 with y and z at 0.5, 1.5 and 2.5, and 8 triangles (4 quads; the boundary row and column add none). A sphere of radius 3 on dims [8, 8, 8] with bounds -4 to 4 gives 152 vertices and 300 triangles; vertices minus edges plus faces is 152 - 450 + 300 = 2, so the mesh is closed. A sphere of radius 10 on dims [32, 32, 32] with bounds -11 to 11 (the library's README example, at lower resolution) gives 3992 vertices and 7980 triangles, with every vertex between 9.982 and 9.999 from the centre.

## Alternatives

Marching cubes, which puts vertices on edges and has well-known tables but more vertices and some ambiguous cases. Dual contouring, which places each cell's vertex by solving for the point that best fits the surface normals, keeping sharp features at the cost of needing normals and a small solve. Transvoxel for joining meshes of different detail levels. Greedy meshing when the blocky look is wanted.
