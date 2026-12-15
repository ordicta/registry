---
id: geometry.ray-box-slab-test
title: Ray against axis-aligned box with the slab test
summary: Find where a ray enters and leaves an axis-aligned box by crossing three pairs of parallel planes and keeping the latest entry and earliest exit; it hits if the entry comes first and the exit is not behind the origin.
domain: geometry
tags:
  - ray-casting
  - aabb
  - intersection
  - picking
  - bvh
status: draft
diagram:
  file: ray-box-slab-test.svg
  alt: "Left, a 2D box with its x slab (vertical strip) and y slab (horizontal strip) shaded across the panel. Ray 1 from the lower left passes through the box; ray 2 from the upper left passes above it. Below, interval bars for each ray: the x interval, the y interval and, for ray 1, their overlap from the later entry to the earlier exit, the part inside the box. Ray 2's intervals do not overlap, so it misses. Right, the steps of three.js Ray.intersectBox."
demo:
  id: slab
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: src/math/Ray.js
    lines:
      - 449
      - 513
    sha256: e81e98f5803529fb7d9cc7ab4d2ddabd8841f7de427e6687f2980f198d9cba6d
    licence: MIT
    note: intersectBox - take 1 / direction per axis, pick the near and far plane of each slab by the sign of that inverse, narrow [tmin, tmax] axis by axis with an early exit when the ranges stop overlapping, ignore NaN values, and return the entry point, or the exit point if the origin is inside.
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: src/math/Ray.js
    lines:
      - 521
      - 525
    sha256: 75be687caf76e75b0be636a7dd41884e1c12962202b77042392def1f4f1070ec
    licence: MIT
    note: intersectsBox - the yes-or-no form reuses the same test.
  - kind: code
    repo: mrdoob/three.js
    commit: ede1556b8c9f2f5332fa8ccf9be2254db3b54d93
    path: src/objects/Mesh.js
    lines:
      - 275
      - 290
    sha256: c781b515b8d774fa83ea0862d91026edaa36088208cf8a9c66b2a11751affb6d
    licence: MIT
    note: Use in picking - after the bounding-sphere test, the ray is moved into the mesh's local space and rejected early if it misses the geometry's bounding box, before any triangle is tested.
  - kind: doc
    title: Amy Williams, Steve Barrus, R. Keith Morley and Peter Shirley, An Efficient and Robust Ray-Box Intersection Algorithm (Journal of Graphics Tools, 2005)
    url: https://people.csail.mit.edu/amy/papers/box-jgt.pdf
  - kind: doc
    title: Tavian Barnes, Fast, Branchless Ray/Bounding Box Intersections (2011)
    url: https://tavianator.com/2011/ray_box.html
  - kind: doc
    title: Tavian Barnes, Fast, Branchless Ray/Bounding Box Intersections, Part 3 - Boundaries (2022)
    url: https://tavianator.com/2022/ray_box_boundary.html
related:
  - geometry.bvh-build-traverse
  - geometry.ray-triangle-intersection
  - voxels.dda-grid-traversal
  - physics.dynamic-aabb-tree
  - voxels.voxel-aabb-sweep
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Testing a ray against an axis-aligned bounding box (AABB: a box whose faces line up with the x, y and z axes) is one of the most frequently run tests in a game engine. Mouse picking, bounding volume hierarchies, voxel ray marching and line-of-sight checks all use it to throw away whole objects before testing their triangles. Inputs: a ray origin o and direction d (it does not need to be normalised; distances come out in units of d), and the box's min and max corners. The method is called the slab test: the box is the overlap of three slabs, each the space between two parallel planes, one pair per axis.

## Reference mechanism

Along the ray, a point is o + t d. For the x slab, the ray crosses the plane x = min.x at t = (min.x - o.x) / d.x and the plane x = max.x at t = (max.x - o.x) / d.x. The smaller of the two is where the ray enters the slab and the larger is where it leaves. Doing this for all three axes gives three intervals; the ray is inside the box exactly where all three overlap, so the entry is the largest of the three entries (tmin) and the exit is the smallest of the three exits (tmax). The ray hits the box if tmin <= tmax and tmax >= 0.

three.js Ray.intersectBox follows the robust form from Williams, Barrus, Morley and Shirley (2005). It computes 1 / d once per axis and chooses which plane is near and which is far from the sign of that inverse, rather than swapping afterwards. Because floating point division by zero gives infinity with the sign of the zero, a ray parallel to an axis produces entry and exit distances of minus and plus infinity for that slab when the origin is between the planes, and the comparisons work without a special case. After the x and y slabs it checks for an early miss (tmin > tymax or tymin > tmax), narrows the interval, then repeats with z. When the origin lies exactly on one of the planes and the ray runs along it, 0 x infinity gives NaN. Any comparison with NaN is false, so a NaN from the y or z slab never replaces the running values, and the narrowing steps also check whether the running value itself is NaN (isNaN for y, tmin !== tmin for z) so a NaN left over from the x slab is replaced by the next real value. Finally it rejects boxes behind the ray (tmax < 0) and returns the entry point, or the exit point when the origin is inside the box (tmin < 0).

Mesh.raycast in three.js shows where the test pays off: after a bounding-sphere check in world space, it moves the ray into the mesh's own space and calls intersectsBox on the geometry's bounding box, returning before any triangles are tested if the ray misses. Tavian Barnes's posts show the branch-free version used inside BVH traversal, written with min and max instead of comparisons, and work through how to make rays that only touch the box boundary count as hits despite NaN.

## Data contract

In: o (3 floats), d (3 floats, any length, zeros allowed), min and max corners. Out: nothing on a miss, else tmin and tmax with tmin <= tmax and tmax >= 0; hit point o + t d with t = tmin if tmin >= 0 else tmax. Precompute: invD = 1 / d per ray (reused for every box), and optionally the sign of each component.

## Implementation sequence

1. Precompute 1 / d for the ray once.
2. For each axis, compute the two plane distances and order them by the sign of 1 / d.
3. Keep the largest entry and the smallest exit seen so far; stop early if the entry passes the exit.
4. Reject the box if the exit is behind the origin.
5. Use tmin as the hit distance, or tmax if the origin is inside.
6. In a BVH, also stop when tmin is beyond the closest hit found so far, and test the nearer child first.

## Pitfalls and failure modes

Testing d == 0 and dividing anyway gives NaN in some languages and an exception in others; relying on IEEE infinities only works where division by zero is defined, and negative zero must keep its sign (1 / -0 is minus infinity). Rays that exactly graze a face or run inside a face plane hit the NaN case; decide on purpose whether they count, as the 2022 post discusses. Comparing with < versus <= changes whether touching a corner counts as a hit. Boxes behind the origin are a hit for a line but not for a ray, so the tmax >= 0 test matters. A transformed (rotated) box is no longer axis-aligned; move the ray into the box's space as three.js does, rather than transforming the box. Very large or very small direction components can overflow or lose precision in 1 / d.

## Performance notes

Per box the test is six multiply-adds, a few comparisons and no divisions once 1 / d is cached. In SIMD or GPU code the branch-free min and max form tests several boxes at once. No timings were taken for this card.

## Test vectors

JavaScript port of the cited three.js intersectBox, run on 15 Dec 2026, against the box min (0, 0, 0), max (2, 1, 1). Origin (-1, 0.5, 0.5), direction (1, 0.25, 0): the x slab gives [1, 3], the y slab gives [-2, 2], z is parallel and inside, so the result is tmin 1, tmax 2 and the hit point is (0, 0.75, 0.5). Same origin, direction (1, 1, 0): x gives [1, 3], y gives [-0.5, 0.5], the ranges do not overlap, so the ray misses. Origin (1, 0.5, 0.5) inside the box, direction (-1, 0, 0): tmin -1, tmax 1, so the returned distance is the exit, 1. Origin (3, 0.5, 0.5), direction (1, 0, 0): the box is behind the ray (tmax = -1), so it misses. Origin (-1, 1, 0.5) on the plane y = 1, direction (1, 0, 0): the y exit is 0 x infinity = NaN, which is ignored, so the grazing ray counts as a hit with tmin 1 and tmax 3.

## Alternatives

Separating-axis tests for a box against a segment or another shape. Testing a bounding sphere first, which is cheaper but looser, as three.js does before the box. Oriented-box tests when the box is rotated and the ray cannot be moved into its space. DDA grid traversal when the box is a regular grid of cells that must be visited in order. Ray-triangle tests when an exact surface hit is needed after the box accepts the ray.
