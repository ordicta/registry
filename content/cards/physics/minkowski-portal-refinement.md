---
id: physics.minkowski-portal-refinement
title: Minkowski portal refinement (MPR) for convex overlap and depth
summary: Test whether two convex shapes overlap, and roughly how deep, by growing a triangle "portal" inside their Minkowski difference until it either encloses the origin or can no longer reach past it.
domain: physics
tags:
  - collision-detection
  - convex-shapes
  - narrow-phase
  - support-function
  - penetration-depth
status: draft
diagram:
  file: minkowski-portal-refinement.svg
  alt: "Left, a large convex outline standing for the Minkowski difference of two shapes, with the origin marked as a cross inside it near the right edge. An inside point v0 sits left of centre, and a dashed ray runs from v0 through the origin. A first portal segment v1-v2 lies short of the origin; a support point v3 found along the portal's outward normal replaces v1, giving a second portal beyond the origin, so the origin is enclosed: the shapes overlap. The depth is the gap from the origin to the final portal along its normal. Right, the steps."
demo:
  id: mpr
  animated: true
references:
  - kind: code
    repo: danfis/libccd
    commit: 7931e764a19ef6b21b443376c699bbc9c6d4fba8
    path: src/mpr.c
    lines:
      - 117
      - 148
    sha256: e657d9685310c90fd4f23fbe7252cbd4495c85464ddb31e634bfab92fc163ef3
    licence: BSD-3-Clause
    note: ccdMPRPenetration - discover a portal; the two special results (origin on v1, origin on the v0-v1 segment) give depth directly, otherwise refine and then measure depth; a failed discovery or refinement means no contact.
  - kind: code
    repo: danfis/libccd
    commit: 7931e764a19ef6b21b443376c699bbc9c6d4fba8
    path: src/mpr.c
    lines:
      - 167
      - 272
    sha256: ffaca589268342b0788c38876af96068783fa960e4d67ecff2aa70f5861adb10
    licence: BSD-3-Clause
    note: discoverPortal - v0 from the two shape centres (nudged off the origin), v1 the support point towards the origin, v2 and v3 from cross products, swapping corners until the ray from v0 to the origin passes through triangle v1-v2-v3.
  - kind: code
    repo: danfis/libccd
    commit: 7931e764a19ef6b21b443376c699bbc9c6d4fba8
    path: src/mpr.c
    lines:
      - 281
      - 305
    sha256: e5092bc9666d3daa29f2da5694cf3d185b181a14bbd2ed0176540a853851b95f
    licence: BSD-3-Clause
    note: refinePortal - while the origin is outside the portal face, take the support point along the face normal; stop with no contact if that point cannot pass the origin or adds less than the tolerance, else swap it in.
  - kind: code
    repo: danfis/libccd
    commit: 7931e764a19ef6b21b443376c699bbc9c6d4fba8
    path: src/mpr.c
    lines:
      - 316
      - 352
    sha256: 17f42751390322a0eb74877a6072bb91f0f885a189c2994b9821bbb7b5b8cf7d
    licence: BSD-3-Clause
    note: findPenetr - keep expanding the portal until the tolerance or iteration cap is reached, then take the distance from the origin to the portal triangle as depth and that direction as the normal; the contact point comes from barycentric weights.
  - kind: code
    repo: danfis/libccd
    commit: 7931e764a19ef6b21b443376c699bbc9c6d4fba8
    path: src/mpr.c
    lines:
      - 472
      - 489
    sha256: cdb13979eef780d99d6dfc11c0ea4c4070ca0503cdb13e3d334d9df8381fe272
    licence: BSD-3-Clause
    note: expandPortal - decide which of the three portal corners the new point replaces from the signs of dot products with the cross product of the new point and v0.
  - kind: code
    repo: danfis/libccd
    commit: 7931e764a19ef6b21b443376c699bbc9c6d4fba8
    path: src/mpr.c
    lines:
      - 519
      - 534
    sha256: 53ba9f9bfccdaf79a094bfa8fc68baa3a18761dc5d088b953ef27ed5343b88fa
    licence: BSD-3-Clause
    note: portalReachTolerance - the smallest gain of the new point over the three corners along the search direction; at or below mpr_tolerance the portal has stopped moving.
  - kind: doc
    title: Gary Snethen, XenoCollide (the original description of Minkowski portal refinement, Game Programming Gems 7)
    url: https://xenocollide.snethen.com/
  - kind: doc
    title: libccd README (GJK, EPA and MPR, with usage of ccdMPRIntersect and ccdMPRPenetration)
    url: https://github.com/danfis/libccd/blob/7931e764a19ef6b21b443376c699bbc9c6d4fba8/README.md
related:
  - physics.gjk-closest-point
  - physics.epa-penetration-depth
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

Two convex shapes, each described only by a support function: given a direction, it returns the shape's point furthest along it. Boxes, spheres, capsules, cylinders, cones and convex hulls all have cheap support functions, so one routine covers every pair. Each shape also needs any point inside it, usually its centre. Minkowski portal refinement (MPR) was published by Gary Snethen as XenoCollide in Game Programming Gems 7. The reference is libccd, a small C collision library under the BSD 3-clause licence, which provides MPR alongside GJK and EPA.

## Reference mechanism

Picture the Minkowski difference: every point of shape A minus every point of shape B. It is convex too, and it contains the origin exactly when the shapes overlap. Its support point in a direction is A's support in that direction minus B's support in the opposite one, so it never has to be built.

MPR starts from a point v0 that is certainly inside the difference: the centre of A minus the centre of B. Draw a ray from v0 towards the origin. The method looks for a "portal", a triangle on the far side of the difference that this ray passes through. libccd finds one corner as the support point towards the origin, the next along the normal of the plane through v0, that corner and the origin, and the third along the normal of the triangle formed by v0 and those two corners; it swaps corners until the ray from v0 really passes through the triangle. If any support point fails to get past the origin in its search direction, the origin is outside and the shapes are apart.

Refinement then repeats one step. Take the portal's outward normal. If the origin is on the v0 side of the portal, it is enclosed in the tetrahedron v0 plus portal, and the shapes overlap. If not, ask for the support point along that normal. If even that point cannot get past the origin, or it is barely further out than the portal (within a small tolerance), the difference ends before the origin and there is no contact. Otherwise the new point replaces one of the three corners, picked so that the ray still passes through the new triangle, and the portal moves outwards.

For depth, libccd keeps going after a hit: it pushes the portal out with the same step until a new support point adds less than the tolerance, then reports the distance from the origin to the final portal triangle as the depth, the direction to it as the contact normal, and a contact point blended from both shapes' support points with barycentric weights. Two shortcuts handle the origin lying on v1 (touching, depth zero) or on the segment from v0 to v1, where depth is just the length of v1.

## Data contract

In: two shapes with support functions and centre functions, a tolerance (libccd's default is 0.0001) and an iteration cap for the depth phase. Out: overlap yes or no; when asked for penetration, a depth, a unit direction and a contact position. The portal is a four-point simplex (v0 and three corners), each point keeping the two shape points it came from. No allocation and no state between calls.

## Implementation sequence

1. Write support and centre functions for each shape type, in world space.
2. Set v0 to the centre difference; if it is exactly the origin, nudge it slightly.
3. Discover the portal: support towards the origin, then two more supports from cross products, swapping corners until the ray from v0 to the origin passes through the triangle. Return "apart" if any support fails to pass the origin.
4. Refine: while the origin is outside the portal face, fetch the support along the face normal, return "apart" if it cannot pass the origin or gains less than the tolerance, else replace one corner.
5. For contacts, keep expanding until the gain is under the tolerance or the cap is hit, then measure distance and direction from the origin to the portal and blend the contact point.
6. Feed the normal and depth to the contact solver.

## Pitfalls and failure modes

The depth MPR reports is the distance to the patch of the difference's boundary that the ray from v0 crosses, so it can be larger than the smallest way out, and when the overlap is off to one side of the line between the centres the normal leans towards that line. Stacks of boxes can then look slightly tilted; EPA gives the true minimum when that matters. A centre that is not inside the shape breaks the method's starting assumption. Thin shapes make the cross products small and the normals noisy; libccd normalises and treats near-zero values as zero. The tolerance is absolute, so it has to fit the scale of the world. Non-convex meshes must be split into convex pieces first.

## Performance notes

Each step costs one support call per shape plus a few cross and dot products; overlapping and well-separated pairs usually end within a handful of steps. Intersection-only calls stop at the first enclosing portal and are cheaper than the penetration call. Support functions dominate for hulls with many vertices; hill climbing on hull adjacency or caching the last direction speeds them up. No timings were taken for this card.

## Test vectors

Computed with a JavaScript port of the cited 3D steps, tolerance 0.0001. Two spheres of radius 1 with centres 1.5 apart on the x axis: overlap, depth 0.5, normal (1, 0, 0), via the segment shortcut because the origin lies on the line from v0 to v1. The same spheres 2.5 apart: no overlap. Two boxes of half-size 1 centred at (0, 0, 0) and (1.5, 0.2, 0): overlap, depth 0.5, normal (1, 0, 0). Boxes at (0, 0, 0) and (1.8, 1.6, 0): overlap, depth 0.2 along (1, 0, 0), after one depth-phase expansion.

## Alternatives

GJK, which finds the closest points of separated shapes and suits distance queries and continuous collision; EPA after GJK, which gives the true smallest penetration but costs more. The separating axis test for boxes and small polyhedra, which also produces contact features. Specialised closed-form tests for sphere, capsule and box pairs, which are faster where they exist.
