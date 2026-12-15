---
id: geometry.approximate-convex-decomposition
title: Approximate convex decomposition into collision hulls
summary: Turn a concave mesh into a few convex hulls for physics by voxelising it, splitting any voxel block whose hull is much bigger than its voxels, then merging hulls cheapest first until a budget is met.
domain: geometry
tags:
  - convex-hull
  - collision
  - voxelisation
  - physics-shapes
  - mesh-processing
status: draft
diagram:
  file: approximate-convex-decomposition.svg
  alt: "Left, top row: a U-shaped solid drawn as voxels with one dashed convex hull around all of it; the hull spans the empty gap, labelled error 60 percent, split. Middle row: the same shape cut across its longest axis into blocks, each with its own tight hull, labelled errors under 1 percent, stop. Bottom row: the small hulls merged pairwise into three hulls, the cheapest merges first, labelled merge cost equals added empty volume over total. Right, the steps."
demo:
  id: vhacd
  animated: true
references:
  - kind: code
    repo: kmammou/v-hacd
    commit: f900e42361491f525262d4825e758845e4969897
    path: include/VHACD.h
    lines:
      - 386
      - 395
    sha256: c86de29424ad9ea71c4862d692763f9432e9049a222187d9953de60b25383078
    licence: BSD-3-Clause
    note: Parameters and defaults - at most 64 hulls, 400000 voxels, 1 percent allowed volume error, recursion depth 10, shrink wrap on, flood fill, 64 vertices per hull, minimum edge length 2 voxels, best-plane search off, and run asynchronously on extra cores by default.
  - kind: code
    repo: kmammou/v-hacd
    commit: f900e42361491f525262d4825e758845e4969897
    path: include/VHACD.h
    lines:
      - 6178
      - 6183
    sha256: 1b323d3e4a212639b12a464715708ce80c956a3c4c3efbb81207e81081bf5221
    licence: BSD-3-Clause
    note: Volume error - voxel count times one voxel's volume against the hull volume, as a percentage of the voxel volume.
  - kind: code
    repo: kmammou/v-hacd
    commit: f900e42361491f525262d4825e758845e4969897
    path: include/VHACD.h
    lines:
      - 6186
      - 6213
    sha256: 90c7feb8ce16629e3fddee1cc5117013d9060a2e0cbf2309e6beed7e1720f689
    licence: BSD-3-Clause
    note: VoxelHull::IsComplete - stop splitting when there is no hull, the error is under the limit, the depth limit is passed, or the block is at most the minimum edge length on all three axes.
  - kind: code
    repo: kmammou/v-hacd
    commit: f900e42361491f525262d4825e758845e4969897
    path: include/VHACD.h
    lines:
      - 6329
      - 6367
    sha256: 1dddca96b0e2b2dd4f11a0ea63967102fec2ef5314de43358152c45f18c28998
    licence: BSD-3-Clause
    note: VoxelHull::ComputeSplitPlane - split across the longest axis of the voxel block, at its middle unless the optional concavity search finds a better slice.
  - kind: code
    repo: kmammou/v-hacd
    commit: f900e42361491f525262d4825e758845e4969897
    path: include/VHACD.h
    lines:
      - 7761
      - 7766
    sha256: dbf6438033b7e4204f22388a73ed75861fcf1bd15f472ec66a04111bdcb6a4b3
    licence: BSD-3-Clause
    note: ComputeConcavity - the merge cost is the gap between the two hulls' separate volumes and their combined hull's volume, divided by the volume of the whole mesh's hull.
  - kind: code
    repo: kmammou/v-hacd
    commit: f900e42361491f525262d4825e758845e4969897
    path: include/VHACD.h
    lines:
      - 7768
      - 7794
    sha256: a44149319bf8202a68189841bec1b5eaf7970a7911e80570a593e0a9d65d2c91
    licence: BSD-3-Clause
    note: DoFastCost - hulls whose bounding boxes do not touch are costed with the union box volume instead of building a combined hull.
  - kind: code
    repo: kmammou/v-hacd
    commit: f900e42361491f525262d4825e758845e4969897
    path: include/VHACD.h
    lines:
      - 7568
      - 7598
    sha256: 8aaf37b70188f42c1cb474885e31081001a766f2784b0ea23db975334d1297ac
    licence: BSD-3-Clause
    note: Merge loop - pop the cheapest pair from a priority queue, skip pairs whose hulls were already merged, build the combined hull, remove the two old ones and cost the new hull against the rest.
  - kind: code
    repo: kmammou/v-hacd
    commit: f900e42361491f525262d4825e758845e4969897
    path: include/VHACD.h
    lines:
      - 294
      - 300
    sha256: d5c08f6f289f070147885c0cddca51f109f24eebc51621cf53ca624f7442404a
    licence: BSD-3-Clause
    note: FillMode - flood fill (default; meshes with holes can come out hollow), surface only, or ray casting to tell inside from outside.
  - kind: code
    repo: kmammou/v-hacd
    commit: f900e42361491f525262d4825e758845e4969897
    path: include/VHACD.h
    lines:
      - 5637
      - 5669
    sha256: f09845b4c4f323cb4ee708a2e89cc924ebaa35b09ef59045fd1cf08b3e739195
    licence: BSD-3-Clause
    note: ShrinkWrap - each hull point within the distance threshold of the source mesh is moved to the closest point on it, then the hull is rebuilt with the vertex limit.
  - kind: doc
    title: V-HACD repository README (Khaled Mamou and contributors), including the version 4 design notes and the end-of-life notice
    url: https://github.com/kmammou/v-hacd
related:
  - geometry.quickhull
  - physics.gjk-closest-point
  - physics.separating-axis-test
  - voxels.triangle-mesh-voxelisation
  - physics.mesh-fracture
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

A triangle mesh that may be concave (a chair, a cup, a cave piece) and a budget: how many convex hulls the physics engine may use for it and how many vertices each may have. Physics engines collide convex shapes quickly (GJK, SAT), but one convex hull around a concave object fills in every hollow, so a cup would have no inside. Splitting the shape exactly into convex parts is impractical, so the goal is an approximate split: a few hulls that each hug their part closely. The reference is V-HACD version 4, a single-header C++ library under BSD-3. Its README now marks the project as archived and points new work at CoACD; version 4's own notes say it no longer hunts for a minimal answer and instead returns roughly the number of hulls asked for.

## Reference mechanism

First the mesh is turned into voxels at the requested resolution, and the inside is filled (flood fill by default), so the solid is known, not only its surface.

Then a recursive split. Each block of voxels gets a convex hull built around its voxels. The block's volume error compares that hull's volume with the volume of the voxels themselves (voxel count times one voxel's volume), as a percentage. A block is finished when the error is under the allowed percentage (1 by default), when the recursion depth limit is passed, or when the block has become tiny on every axis. Otherwise it is cut in two across its longest axis, at the middle by default (an experimental option looks for a better slice along concave features), and both halves are processed the same way. A hollow area makes the hull much bigger than the voxels, so cutting continues there; solid convex areas stop early.

Splitting produces many small hulls, usually more than the budget. So a merge phase follows. For every pair of hulls it computes a cost: the combined hull's volume minus the two separate volumes, divided by the volume of the whole mesh's hull, meaning how much empty space joining them would add. Pairs whose bounding boxes do not even touch get a cheap estimate from the box around both. Pairs go into a priority queue; the cheapest is merged, stale pairs that refer to already-merged hulls are skipped, and the new hull is costed against the rest. This repeats until the hull count fits the budget. Finally, with shrink wrap on, each hull point that lies within about a voxel of the source mesh is moved to the closest point on the mesh, and the hull is rebuilt under the vertex limit, so hulls do not bulge out by the voxel size.

## Data contract

In: vertex positions and triangle indices, and parameters: maximum hull count, voxel resolution, allowed volume error percentage, maximum recursion depth, minimum block edge length in voxels, maximum vertices per hull, fill mode, shrink wrap. Out: a list of convex hulls, each with its points, triangles, volume, centre and bounds. Run offline or on a worker; by default the library runs asynchronously, using extra cores.

## Implementation sequence

1. Voxelise the mesh at the chosen resolution and fill the inside.
2. Put the whole voxel block on a work list.
3. For each block, build the hull of its voxels and measure the volume error.
4. If it is not finished, cut it across its longest axis and add both halves to the list.
5. Collect the hulls of finished blocks.
6. Cost every pair (cheap box estimate when bounds do not overlap) and push them into a priority queue.
7. Merge the cheapest valid pair, cost the new hull against the others, and repeat until under the hull budget.
8. Reduce each hull to the vertex limit and shrink-wrap it onto the source mesh; store the hulls with the asset.

## Pitfalls and failure modes

Meshes with holes break the inside fill: flood fill leaks through a gap and the object comes out hollow or as a thin shell; the library also offers a surface-only mode and a ray-casting fill. Too low a voxel resolution loses thin parts such as handles; too high costs memory and time. Asking for few hulls on a very concave shape gives bulky hulls that block openings, because merging is forced. Without shrink wrap, hulls sit slightly outside the mesh. Per-hull vertex limits that are too low round off corners. Version 4 returns many hulls even for simple shapes unless the budget says otherwise, so set the budget per asset. The project is archived, so fixes go to its successor.

## Performance notes

An offline step for assets, not a per-frame operation; cost grows with voxel resolution and with the square of the number of hulls before merging, because every pair is costed once and the bounding-box shortcut skips the expensive combined hulls for distant pairs. The library runs the cost tasks on a thread pool when threading is enabled. No timings were taken for this card.

## Test vectors

Computed from the cited formulas. A block with 1000 voxels of volume 0.001 each has voxel volume 1.0; if its hull has volume 1.1 the error is 10 percent, over the default 1 percent, so it is split. A block 2 by 2 by 2 voxels is finished regardless of error, because it is at the minimum edge length of 2 on every axis. Two hulls of volume 2 and 1 whose combined hull has volume 3.5, in a mesh whose overall hull has volume 10, cost (3.5 - 3) / 10 = 0.05 to merge; a pair costing 0.2 waits until that one is done.

## Alternatives

A single convex hull, fine for rounded props. Hand-built compound shapes of boxes, spheres and capsules, which are cheaper to collide and often enough for gameplay. CoACD (collision-aware approximate convex decomposition), which the V-HACD README recommends and describes as choosing the hull count from an error threshold. Triangle mesh colliders for static level geometry, which need no decomposition but cannot be used for moving bodies in most engines.
