---
id: physics.epa-penetration-depth
title: EPA penetration depth for overlapping convex shapes
summary: After GJK finds an overlap, grow a polytope inside the Minkowski difference by pushing out the face nearest the origin until it stops moving; that face gives the separating vector and contact points.
domain: physics
tags:
  - collision-detection
  - penetration-depth
  - minkowski-difference
  - convex
  - contact-generation
status: draft
diagram:
  file: epa-penetration-depth.svg
  alt: "Left, the Minkowski difference of two overlapping convex shapes drawn as a polygon around the origin. Inside it, the starting polytope from GJK (a small triangle) and two expansion steps: the edge nearest the origin is pushed out to the support point along its normal, adding a vertex, until the nearest edge lies on the polygon's boundary. An arrow from the origin to that edge is the penetration vector. Below, the stopping rule: stop when the new support point gains less than the tolerance over the face distance. Right, the steps of Jolt Physics' EPAPenetrationDepth."
demo:
  id: epa
  animated: true
references:
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 7eeabd2c0e95f018d55d0c73f4a03027ff1b7949
    path: Jolt/Geometry/EPAPenetrationDepth.h
    lines:
      - 16
      - 34
    sha256: f7c5e8e7bf8b1658901a77e05663b17e5e1e0e0f84d5494eecc41a5a401b5d47
    licence: MIT
    note: The algorithm in outline, and the one change from the paper - new points rebuild a convex hull instead of splitting triangles, which avoids long thin triangles.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 7eeabd2c0e95f018d55d0c73f4a03027ff1b7949
    path: Jolt/Geometry/EPAPenetrationDepth.h
    lines:
      - 64
      - 79
    sha256: fab7dcb10f94f960e68f3ff7334f680cdbfc149782930608ab24aae4d639be1a
    licence: MIT
    note: A support point of A - B is A's furthest point along a direction minus B's furthest point the opposite way; both shape points are kept for the contact points later.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 7eeabd2c0e95f018d55d0c73f4a03027ff1b7949
    path: Jolt/Geometry/EPAPenetrationDepth.h
    lines:
      - 115
      - 133
    sha256: 042e95bc12af492dc4ae21298aa580cffad9ac8ecb6fe0d252196b78ac6d6a6c
    licence: MIT
    note: The cheap first step - GJK on the shapes shrunk by their convex radius; overlap only within the radius is answered directly, and EPA runs only when the shrunk shapes overlap.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 7eeabd2c0e95f018d55d0c73f4a03027ff1b7949
    path: Jolt/Geometry/EPAPenetrationDepth.h
    lines:
      - 160
      - 226
    sha256: c378e2807a3076a3edf437a75c1ea9a2579655fd5d0d76e3600c7f44fc0ce7f0
    licence: MIT
    note: Start from the GJK simplex, topping a 1- or 2-point simplex up with fixed or rotated support directions, then build the first hull.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 7eeabd2c0e95f018d55d0c73f4a03027ff1b7949
    path: Jolt/Geometry/EPAPenetrationDepth.h
    lines:
      - 243
      - 301
    sha256: 37cbdc1b16bec60479466eacc4f4c2aae784c66cfc921e1359d5b5e07cfdfddf
    licence: MIT
    note: Grow the hull until it contains the origin, adding support points towards faces that still have the origin in front of them, with a 32-point limit before giving up.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 7eeabd2c0e95f018d55d0c73f4a03027ff1b7949
    path: Jolt/Geometry/EPAPenetrationDepth.h
    lines:
      - 309
      - 433
    sha256: 11a938afea081d9e5e1e934ed7e2bdcec40041a7d6c5dd2346bd00047a8a24f7
    licence: MIT
    note: The main loop - pop the face nearest the origin, add the support point along its normal, stop when the gain is below the relative tolerance, the point is not in front, or the hull develops defects.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 7eeabd2c0e95f018d55d0c73f4a03027ff1b7949
    path: Jolt/Geometry/EPAPenetrationDepth.h
    lines:
      - 435
      - 480
    sha256: 332f2e538633231da08334b29cd3790f1d32b7ba2d5f56c925b9067a693d35af
    licence: MIT
    note: The result - the penetration vector from the origin to the nearest face, and contact points on A and B from that face's barycentric weights applied to the stored shape points.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 7eeabd2c0e95f018d55d0c73f4a03027ff1b7949
    path: Jolt/Geometry/EPAConvexHullBuilder.h
    lines:
      - 305
      - 339
    sha256: a1a291869be8ff972c636a55c3bbb8a1310be44996d0a48d914bef106b45f7da
    licence: MIT
    note: Adding a point - find the horizon edges of the faces that can see it, fan new triangles from them to the point, and queue only those whose closest point to the origin is inside them and nearer than the best so far.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 7eeabd2c0e95f018d55d0c73f4a03027ff1b7949
    path: Jolt/Geometry/EPAConvexHullBuilder.h
    lines:
      - 754
      - 791
    sha256: 5d7f080bc93a6e25dcec52da5f98bfa6997c3a0d38c4cd6ec81e8d07e3d421d0
    licence: MIT
    note: Per triangle - a signed squared distance to the origin from the centroid and normal (negative when the origin is in front), and barycentric weights of the closest point to test whether it lies inside the triangle.
  - kind: doc
    title: Jolt Physics documentation (see Convex Radius)
    url: https://jrouwe.github.io/JoltPhysics/
related:
  - physics.gjk-closest-point
  - physics.separating-axis-test
  - physics.contact-solver
  - geometry.quickhull
  - physics.time-of-impact
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Two convex shapes, each described only by a support function: given a direction, return the shape's furthest point that way. A box, sphere, capsule, cylinder or convex hull all have cheap support functions. GJK (see its card) has already said the shapes overlap and left behind a small simplex (1 to 4 points) inside their Minkowski difference. The Minkowski difference A - B is the set of all points a - b; it contains the origin exactly when the shapes overlap, and the distance from the origin to its surface is the penetration depth. A physics engine needs that depth, its direction (the contact normal) and a point on each shape to build a contact.

## Reference mechanism

The Expanding Polytope Algorithm comes from Gino van den Bergen's paper Proximity Queries and Penetration Depth Computation on 3D Game Objects, which Jolt Physics names in its header. Jolt keeps the idea but differs in one detail: instead of splitting a triangle into three when a point is added, it rebuilds part of a convex hull, removing every face that can see the new point and filling the hole with a fan of new triangles. The header says this avoids long, thin triangles.

Jolt first runs a cheap test. Each shape can carry a convex radius: the shape is shrunk by that radius, and treated as the shrunk shape plus a rounded shell. GJK runs on the shrunk shapes. If they are further apart than the two radii together, there is no collision. If they are apart but within the radii, the contact is known directly by moving the GJK closest points out by each radius. Only when the shrunk shapes themselves overlap does the full EPA run on the full shapes.

EPA starts from the GJK simplex. A single point at the origin is useless, so Jolt replaces it with support points in four fixed directions that form a tetrahedron. Two points become five by adding three directions at 120 degree steps around the line between them. From these it builds a first hull. If the origin is not yet inside the hull, it repeatedly takes a face that still has the origin in front of it, adds the support point along that face's normal, and rebuilds; after 32 points without success it reports no collision, since that only happens with very shallow contact.

The main loop then expands the hull towards the surface of the Minkowski difference. Faces sit in a priority queue ordered by their squared distance to the origin. Each step pops the nearest face, asks for the support point along the face normal, and measures how far that point lies along the normal. If the new distance is barely more than the face's own distance (the gain is below a tolerance relative to the depth), the face is on the true surface and the loop stops. Otherwise the point is added to the hull. Only new faces whose closest point to the origin lies inside the face, and that are nearer than the best found so far, enter the queue; coplanar neighbours that do not contain the closest point are left out. The loop also stops if the point is not in front of the face, if the hull cannot be updated, or if new faces point the wrong way, which signals that floating point precision has run out; in that last case it checks the opposite direction and flips the result if that is shallower.

The answer is the vector from the origin to the nearest face's plane. Because every support point was stored with the two shape points that made it, the same barycentric weights that locate the closest point on the face also give the contact point on A and on B.

## Data contract

Input: supportA(d), supportB(d), the GJK simplex (points y = p - q with their p and q), a relative tolerance at least machine epsilon. Output: collides flag, penetration vector v (direction to move B out of A along the shortest path), contact points pA and pB (|pB - pA| is the depth). Working state: up to 128 points and 256 triangles in Jolt's fixed-size hull builder, and a heap of candidate faces.

## Implementation sequence

1. Run GJK on the shapes shrunk by their convex radii; return early if separated or touching only within the radii.
2. Take the GJK simplex and top it up to at least 3 or 4 points with extra support directions.
3. Build a hull, and while the origin is outside it, add support points along faces that face the origin.
4. Put faces whose closest point is interior into a min-heap by squared distance to the origin.
5. Loop: pop the nearest face; skip it if it was removed; get the support point along its normal; stop if the distance gained is below tolerance times the current depth squared, or the point does not face it.
6. Otherwise remove all faces that see the new point, fan new faces from the horizon edges, and queue the useful ones.
7. Stop on hull defects or on running out of points or faces.
8. Report the vector to the last good face and interpolate the stored shape points for the contacts.

## Pitfalls and failure modes

Deep, thin or nearly flat overlaps make the hull degenerate (a plane rather than a volume), and EPA then reports no collision; a comment in Jolt says this happens when the shapes touch at a single point or along a plane. Precision runs out before the tolerance is met for large or far-from-origin shapes, so always cap the iterations and points. Using the face normal instead of the exact closest point as the search direction is the same direction when the origin is behind the face, and Jolt notes it is cheaper and more precise. Coplanar triangles on a box face give several faces at the same distance; picking one whose closest point is outside it gives wrong contact points, which is why only interior faces are queued. Running EPA every frame for resting contacts is expensive; the convex radius exists so that most contacts never reach EPA. The penetration direction can jump between frames when two faces are nearly equally deep (a box sunk into a box at 45 degrees), causing jitter; contact caching helps.

## Performance notes

Each iteration costs two support calls and a local hull update; typical contacts converge in a handful of iterations, and polytope sizes stay small (Jolt caps them at 128 points). The convex radius path avoids EPA for shallow contacts entirely, which is the common case for resting bodies. Fixed-size arrays and a heap with lazy deletion (removed faces are freed when popped) keep it allocation free. No timings were taken for this card.

## Test vectors

Expected by geometry, not measured: two axis-aligned boxes, A from (0, 0) to (2, 2) and B from (1.5, 0.5) to (3.5, 1.5), overlap by 0.5 in x and 1.0 in y, so EPA's penetration vector is 0.5 along +x (move B right) and the depth is 0.5. A sphere of radius 1 at the origin and a sphere of radius 1 at (1.5, 0, 0) give depth 0.5 along +x, with pA at (1, 0, 0) and pB at (0.5, 0, 0). In Jolt's split, if both spheres are modelled as points with a convex radius of 1, GJK sees two points 1.5 apart, which is less than the combined radius of 2, so the contact is returned without EPA.

## Alternatives

The separating axis test for boxes and convex hulls, which finds the axis of least overlap directly by testing face normals and edge pairs and is often faster for low-polygon shapes. Shape-specific routines (sphere against anything, capsule against capsule). Expanding by a small margin and using GJK distance only, the approach the convex radius generalises. Signed distance fields for deep penetration against static geometry.
