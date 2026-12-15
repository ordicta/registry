---
id: geometry.ray-triangle-intersection
title: Möller–Trumbore ray-triangle intersection
summary: Find where a ray hits a triangle, and the hit's barycentric coordinates, with a few cross and dot products and no stored plane equation, rejecting misses as early as possible.
domain: geometry
tags:
  - ray-casting
  - picking
  - barycentric
  - intersection
  - ray-tracing
status: draft
diagram:
  file: ray-triangle-intersection.svg
  alt: "Left, a triangle with corners v0, v1 and v2, edges e1 = v1 - v0 and e2 = v2 - v0, and a ray from an origin hitting the triangle at a point labelled (u, v). Lines inside the triangle show u measured along e1 and v along e2. Below, the hit point formula: origin + t times direction = (1 - u - v) v0 + u v1 + v v2. Right, the glm steps: p = dir x e2, det = e1 . p, reject if det is 0; s = origin - v0, u = s . p, reject outside 0..det; q = s x e1, v = dir . q, reject if v < 0 or u + v > det; t = e2 . q, divide u, v and t by det."
demo:
  id: raytri
  animated: true
references:
  - kind: code
    repo: g-truc/glm
    commit: 6f14f4792a0cde5d0cf2c910506724d61cb95834
    path: glm/gtx/intersect.inl
    lines:
      - 29
      - 65
    sha256: 4336c3abb8973d9daeaf2d365c1cf6cc8c23fe07269c8fea260da1d80691e142
    licence: MIT
    note: intersectRayTriangle, front-facing branch. Edges from vert0, p = cross(dir, edge2), det = dot(edge1, p); for det > 0 test u = dot(orig - vert0, p) in [0, det], then q = cross(dist, edge1), v = dot(dir, q), reject if v < 0 or u + v > det.
  - kind: code
    repo: g-truc/glm
    commit: 6f14f4792a0cde5d0cf2c910506724d61cb95834
    path: glm/gtx/intersect.inl
    lines:
      - 66
      - 94
    sha256: a2e7ad2269da44decb173b09d1cd582505cd8dd9cfd2165d863b2661691743b3
    licence: MIT
    note: Back-facing branch with the inequalities flipped, exact zero determinant rejected as parallel, then one division - distance = dot(edge2, q) / det and the barycentrics scaled by 1 / det. No check that distance is positive.
  - kind: doc
    title: Möller and Trumbore, Fast, Minimum Storage Ray/Triangle Intersection (Journal of Graphics Tools, 1997)
    url: https://www.tandfonline.com/doi/abs/10.1080/10867651.1997.10487468
related:
  - geometry.bvh-build-traverse
  - rendering.sdf-sphere-tracing
  - voxels.dda-grid-traversal
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A ray (origin and direction) and one triangle given by three corner positions. Used for mouse and touch picking, bullets and line-of-sight checks against meshes, placing objects on terrain, and as the leaf test inside a BVH or other ray tracer. No precomputed per-triangle data is needed.

## Reference mechanism

Any point on the triangle can be written as (1 - u - v) v0 + u v1 + v v2, with u >= 0, v >= 0 and u + v <= 1; u and v are the barycentric coordinates. Setting origin + t x direction equal to that point gives three linear equations in t, u and v. Möller and Trumbore solve them with Cramer's rule written as cross and dot products, which avoids building and storing the triangle's plane equation, hence "minimum storage" in their title.

glm's `intersectRayTriangle` follows that recipe. It forms the edges e1 = v1 - v0 and e2 = v2 - v0, then p = dir x e2 and the determinant det = e1 . p. If det is exactly zero the ray is parallel to the triangle and it reports a miss. Otherwise it computes s = origin - v0 and u = s . p, and rejects straight away if u is outside 0..det. Only then does it compute q = s x e1 and v = dir . q, rejecting if v is negative or u + v exceeds det. A positive and a negative det are handled in two branches with the inequalities flipped, so both sides of the triangle count as hits. The single division comes last: t = (e2 . q) / det, and u and v are divided by det too. Testing before dividing means most misses cost no division at all.

## Data contract

In: origin, direction, v0, v1, v2. Out: hit or miss; on a hit, barycentric (u, v) and the distance t along the direction, in units of the direction's length. The hit point is origin + t x direction, and any per-vertex attribute (normal, UV, colour) is interpolated as (1 - u - v) a0 + u a1 + v a2.

## Implementation sequence

1. e1 = v1 - v0, e2 = v2 - v0, p = dir x e2, det = e1 . p.
2. If |det| is below a small epsilon, return miss (parallel). Add a sign test here if you want back faces culled.
3. s = origin - v0, u = s . p; reject unless 0 <= u <= det (flip the tests when det < 0).
4. q = s x e1, v = dir . q; reject if v < 0 or u + v > det.
5. t = (e2 . q) / det; reject if t < 0 (behind the origin) or beyond the closest hit so far.
6. Divide u and v by det and interpolate what you need.

## Pitfalls and failure modes

glm returns a hit with a negative distance when the triangle is behind the ray's origin, so callers must check t >= 0 themselves (see the test vectors). glm only rejects a determinant of exactly zero; with floating point, a nearly parallel ray gives a tiny det and an unstable t, so production code compares against an epsilon. Rays that pass exactly along a shared edge can hit both neighbouring triangles or neither, because the inclusive tests are evaluated with rounding; watertight ray tracers use a different, more careful test when cracks matter. Triangles with zero area always give det = 0. The returned distance is in units of the direction vector, so it is a world distance only if the direction is normalised.

## Performance notes

Per triangle: two cross products for p and q, up to four dot products and one division, with early outs after u and after v so a typical miss stops before the second cross product. Nothing is stored per triangle beyond its three corners. For many triangles, the cost that matters is how many are tested at all, so it is paired with a BVH (geometry.bvh-build-traverse). No timings were taken for this card.

## Test vectors

glm at the cited commit, compiled and run on 14 Dec 2026, triangle (0,0,0), (1,0,0), (0,1,0): origin (0.25, 0.25, -1) direction (0,0,1) hits with u = 0.25, v = 0.25, t = 1. From the other side, origin (0.25, 0.25, 1) direction (0,0,-1) also hits, t = 1 (two-sided). Origin (0.25, 0.25, 1) direction (0,0,1), pointing away, still returns a hit with t = -1. Origin (1, 1, -1) direction (0,0,1) misses (u + v > 1). Origin (0.2, 0.2, -2) direction (0,0,2) hits with t = 1, half the travelled distance, because the direction has length 2. Origin (0,0,-1) direction (1,0,0) misses (parallel, det = 0).

## Alternatives

Intersect the triangle's plane first, then do a point-in-triangle test with edge functions, which needs the plane or normal stored or rebuilt. Watertight ray-triangle tests for renderers that must never leak through shared edges. Hardware ray tracing, which performs the triangle test in fixed-function units. For voxel worlds, stepping through the grid (voxels.dda-grid-traversal) replaces triangles entirely, and SDF scenes use sphere tracing (rendering.sdf-sphere-tracing).
