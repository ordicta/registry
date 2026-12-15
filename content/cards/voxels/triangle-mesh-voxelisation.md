---
id: voxels.triangle-mesh-voxelisation
title: Triangle mesh voxelisation
summary: Turn a triangle mesh into voxels by walking each triangle down an octree and keeping only the cells it overlaps, using a 13-axis separating-axis test between the triangle and each cell's box.
domain: voxels
tags:
  - voxelisation
  - triangle-box-overlap
  - octree
  - separating-axis
  - global-illumination
status: draft
diagram:
  file: triangle-mesh-voxelisation.svg
  alt: "Left, a 2D slice of the idea: a triangle drawn over a square region that is split recursively like an octree (a quadtree in this slice). Only the cells the triangle overlaps are split again; empty cells stay large and are skipped. The finest overlapping cells are filled as voxels. An inset lists the 13 separating axes of the triangle-box test: 3 box axes, the triangle's normal, and 9 cross products of the triangle's edges with the box axes. Right, the steps Godot follows when baking a VoxelGI volume."
demo:
  id: trivox
  animated: true
references:
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: core/math/geometry_3d.h
    lines:
      - 733
      - 808
    sha256: 8046ed7a9af532cb25c3d98b14ef8576f385fe50c7cc10b833565a5cf83030b4
    licence: MIT
    note: triangle_box_overlap - move the triangle so the box centre is the origin, test the 9 axes made by crossing each triangle edge with x, y and z first (the comment says this order was faster), then the triangle's bounding box against the box, then the triangle's plane against the box.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: core/math/geometry_3d.h
    lines:
      - 618
      - 638
    sha256: 783fbba1b8c86a8357a39ace304ec2b26a839cad58c06cb5e5cc38b1f65de495
    licence: MIT
    note: planeBoxOverlap - pick the box corners nearest to and furthest along the plane normal; the plane cuts the box only if they lie on opposite sides.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: scene/3d/voxelizer.cpp
    lines:
      - 237
      - 289
    sha256: fc7f30b935062fdc4d240f183b460899509338e4a33297f099de6ead8476220b
    licence: MIT
    note: Octree descent in Voxelizer::_plot_face - for each of the 8 children, halve the cell, skip it if it is outside the grid or the triangle does not overlap it, create the child cell on first use, and recurse.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: scene/3d/voxelizer.cpp
    lines:
      - 82
      - 128
    sha256: 9562d5dc4b6dbdbbb35ae7255def12f1e388ec0befa72283cb9d50c51f8b7f37
    licence: MIT
    note: Leaf cell - choose the axis closest to the triangle's normal, split the cell into a small grid of columns along it, and for each column the triangle overlaps, find the hit point on the triangle to look up its texture colour.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: scene/3d/voxelizer.cpp
    lines:
      - 467
      - 487
    sha256: f3e995043866a17df5ce6f863ebc77bb21b0c9f16e4b3dc9fc7da00939e157ea
    licence: MIT
    note: Per triangle in Voxelizer::plot_mesh - transform vertices to the bake space, transform normals, skip triangles that miss the bake bounds, and start the descent at the root cell of the power-of-two bounds.
  - kind: doc
    title: Godot documentation, Using VoxelGI
    url: https://docs.godotengine.org/en/stable/tutorials/3d/global_illumination/using_voxel_gi.html
  - kind: doc
    title: Jon Hasselgren, Tomas Akenine-Moller and Lennart Ohlsson, Conservative Rasterization (GPU Gems 2, chapter 42)
    url: https://developer.nvidia.com/gpugems/gpugems2/part-v-image-oriented-computing/chapter-42-conservative-rasterization
related:
  - voxels.sparse-voxel-octree-traversal
  - lighting.voxel-cone-tracing
  - physics.separating-axis-test
  - voxels.sparse-voxel-dag
  - voxels.morton-codes
  - geometry.bvh-build-traverse
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Many systems want a mesh as voxels: voxel global illumination, signed distance fields for collision or soft shadows, destructible voxel versions of props, and navigation. Voxelising means finding every grid cell a triangle touches. Sampling points on the triangle misses thin slivers and cells the triangle only clips at a corner. The robust way is an exact overlap test between the triangle and each cell's box, and an octree makes it fast because empty space is rejected in big pieces. Inputs: the triangles in a common space, the voxel bounds (rounded up to a power of two so the octree divides evenly) and the depth. This card covers surface voxelisation (a hollow shell); filling the inside is a separate pass.

## Reference mechanism

Godot's VoxelGI bake uses this approach in its Voxelizer. Each mesh triangle is transformed into bake space and dropped if it does not overlap the bake bounds. It then enters the octree at the root cell. At each level the cell is cut into 8 children; a child is kept only if the triangle overlaps its box, its cell record is created the first time any triangle reaches it, and the descent continues into it. At the finest level the cell's colour is estimated: Godot takes the axis closest to the triangle's normal, splits the cell into a small grid of columns along that axis, and for each column the triangle overlaps it projects a point onto the triangle, finds the texture coordinates there and adds up the material's albedo, emission and normal. The averages are added to the cell, so several triangles in one cell blend.

The overlap test, Geometry3D::triangle_box_overlap, is the separating-axis test whose comments and macros follow Tomas Akenine-Moller's public triangle-box code. Two convex shapes do not overlap only if some axis exists on which their projections are separate. For a triangle and an axis-aligned box, 13 axes are enough: the box's three axes, the triangle's normal, and the nine cross products of each triangle edge with each box axis. The code shifts the triangle so the box is centred on the origin, runs the nine edge tests first, then compares the triangle's bounding box with the box (the three box axes), and finally checks whether the triangle's plane passes through the box by testing the two box corners nearest to and furthest along the normal. Any axis with a gap returns "no overlap" straight away.

## Data contract

Input: triangles with optional UVs and normals, material textures, the bounds, subdivision depth. Octree cell: child indices (or empty), level and integer position, accumulated albedo, emission, normal and coverage. Output after the bake: a sorted cell list that is later written into the textures the renderer samples. For a dense grid instead of an octree, the output is a bit or byte per voxel.

## Implementation sequence

1. Pick bounds, round up to a power-of-two cube, choose the depth (cells across = 2^depth).
2. For each triangle: transform to bake space; reject it if it misses the bounds.
3. Recurse from the root: for each child box, run the triangle-box test; recurse into those that pass.
4. At leaves: mark the voxel, and if needed sample material data at the overlapped part of the triangle.
5. After all triangles: normalise accumulated values by coverage.
6. Optionally flood-fill from outside to mark the solid interior.
7. Write the result into the structure the consumer needs (3D texture, sparse octree, distance field).

## Pitfalls and failure modes

Tests at exactly touching faces depend on whether the comparisons are strict; a triangle lying on a cell boundary may land in both neighbours or neither. Godot comments out a small growth of the test box for numerical safety, so very thin features rely on the exact test. Long thin triangles pass the bounding-box test against many cells they do not touch; the edge-axis tests are what rejects them, so do not skip them for speed. Degenerate triangles have a zero normal and pass the plane test everywhere their bounding box reaches. Surface voxels form a shell one or two cells thick; a ray or flood fill needs a closed (watertight) mesh, or it leaks. Material sampling at the leaf only sees the triangle's own texture; it does not account for what is behind it.

## Performance notes

The octree visits only cells near the surface: in the JavaScript visual on this card, a 576-triangle torus at 32 cells across touched 3,165 distinct octree cells out of 37,449 in a full tree of that depth, producing 2,376 voxels. Godot bakes on the CPU in the editor, so cost matters at bake time only. GPU voxelisers instead draw every triangle with conservative rasterisation from its dominant axis and write voxels from the fragment shader. No timings were taken.

## Test vectors

JavaScript, run on 15 Dec 2026, with the 13-axis test against a box centred at the origin with half-size 0.5. Triangle (-2, -2, 0), (2, -2, 0), (0, 2, 0): overlaps. The same triangle at z = 0.6: no overlap; at z = 0.5 (touching the top face): overlaps. Triangle (1.2, 0, 0), (0, 1.2, 0), (1.5, 1.5, 0): its bounding box and its plane both overlap the box, but the axis from the hypotenuse crossed with z separates them, so the result is no overlap. The triangle (1.2, 0, 0), (0, 1.2, 0), (0, 0, 1.2) cuts the box corner: overlaps; moved by +0.2 on every axis: no overlap. A unit octahedron in a 2 x 2 x 2 box gives 173 surface voxels at 8 across and 722 at 16 across.

## Alternatives

GPU voxelisation with conservative rasterisation (GPU Gems 2 chapter 42) or the hardware's conservative mode, projecting each triangle along its dominant axis: much faster for dynamic scenes. Ray casting through the grid along one axis and toggling inside or outside at each crossing (parity), which gives solid voxels directly for watertight meshes. Point sampling the triangles densely: simple but leaves holes. Signed distance field generation with jump flooding or fast sweeping when distances are needed rather than occupancy.
