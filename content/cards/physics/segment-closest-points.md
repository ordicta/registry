---
id: physics.segment-closest-points
title: Closest points between two line segments
summary: Find the nearest pair of points on two line segments by solving for the fraction along each, clamping and recomputing, with zero-length segments handled separately; the core query behind capsule collisions and rope contacts.
domain: physics
tags:
  - collision
  - capsule
  - closest-point
  - narrow-phase
  - segments
status: draft
diagram:
  file: segment-closest-points.svg
  alt: "Left, two line segments in different directions. A dashed line joins the closest points on them, labelled with fractions f1 and f2 along each segment. A second panel shows the case where the unclamped answer would fall past the end of the second segment: f2 is clamped to 1 and f1 is recomputed for that end point. Around both segments, rounded capsule outlines show that two capsules touch when the distance is less than the sum of their radii. Right, the steps Box2D follows."
demo:
  id: segdist
  animated: true
references:
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/distance.c
    lines:
      - 33
      - 106
    sha256: 86bcae1f453f3d36dd7559f1a0330224292c4a11be234a8f59f384af57042ff1
    licence: MIT
    note: Dot products of both directions and the offset between starts; near-zero-length segments fall back to point-to-segment; else solve for fraction 1 (0 when parallel), clamp, compute fraction 2, and if it leaves 0..1 clamp it and redo fraction 1. Returns both fractions, points and the squared distance.
  - kind: doc
    title: Box2D documentation
    url: https://box2d.org/documentation/
  - kind: doc
    title: Christer Ericson, Real-Time Collision Detection (2005), section 5.1.9 on the nearest pair of points between two segments (book, cited by the Box2D source)
    url: https://doi.org/10.1201/b14581
related:
  - physics.gjk-closest-point
  - physics.character-controller
  - physics.separating-axis-test
  - physics.time-of-impact
  - physics.contact-solver
  - geometry.ray-triangle-intersection
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A capsule is a line segment with a radius: every point within that distance of the segment is inside. Characters, limbs in ragdolls, bullets swept over a frame and rope pieces are often modelled as capsules because they are smooth and cheap. Two capsules overlap exactly when the shortest distance between their core segments is less than the sum of their radii, so collision comes down to one question: which point on segment 1 and which point on segment 2 are closest together? Points on each segment are written as start + f x (end - start), with the fraction f between 0 and 1. Inputs: two segments given by start and end points (Box2D's version is 2D, but the same algebra works unchanged in 3D). Output: the two fractions, the two points and the squared distance.

## Reference mechanism

Box2D's b2ComputeSegmentDistance follows section 5.1.9 of Christer Ericson's book Real-Time Collision Detection. It computes the direction of each segment (d1, d2), the vector between their starts (r), and five dot products: the squared lengths of d1 and d2, r with d1, r with d2, and d1 with d2.

First it deals with degenerate segments, meaning ones whose squared length is below the square of the floating-point epsilon. If only segment 2 is a point, the answer is the closest point on segment 1 to it: the projection fraction, clamped to 0..1. If only segment 1 is a point, it is the same the other way round. If both are points, both fractions are 0.

For two proper segments, the fraction on segment 1 that minimises the distance between the infinite lines comes from a 2 x 2 linear system; its denominator is the squared length of d1 times that of d2 minus the square of their dot product, which is zero when the lines are parallel. If it is not zero, the fraction is computed and clamped to 0..1; if it is zero, Box2D uses 0 (any point works for parallel lines, and the next step fixes the partner). Next, the fraction on segment 2 closest to that point on segment 1 is computed. If it falls below 0 or above 1, it is clamped to that end, and the fraction on segment 1 is recomputed as the projection of that end point onto segment 1, clamped again. Two clamps are enough because the distance function is convex. Finally the two points and their squared distance are returned.

## Data contract

Input: points p1, q1 (segment 1) and p2, q2 (segment 2). Output: fraction1 and fraction2 in [0, 1], closest1 = p1 + fraction1 (q1 - p1), closest2 = p2 + fraction2 (q2 - p2), and the squared distance between them. Guarantees: never divides by zero (degenerate and parallel cases are guarded); the result is a true closest pair, though for parallel overlapping segments it is one of many valid pairs. Capsule test: overlap when the squared distance is below (radius1 + radius2) squared; the contact normal is the direction from closest1 to closest2.

## Implementation sequence

1. d1 = q1 - p1, d2 = q2 - p2, r = p1 - p2; a = d1.d1, e = d2.d2, b = d1.d2, c = d1.r, f = d2.r.
2. If a or e is near zero, handle point-to-segment or point-to-point and skip to step 6.
3. denom = a e - b squared. If denom is not zero, s = clamp((b f - c e) / denom, 0, 1); else s = 0.
4. t = (b s + f) / e.
5. If t < 0: t = 0 and s = clamp(-c / a, 0, 1). If t > 1: t = 1 and s = clamp((b - c) / a, 0, 1).
6. Points are p1 + s d1 and p2 + t d2; return them with the squared distance.
7. For capsules, compare with the summed radius; when overlapping, depth is the summed radius minus the distance.

## Pitfalls and failure modes

Comparing the denominator with exactly zero, as Box2D does, can still produce large, badly conditioned values for nearly parallel segments; the clamps keep the answer on the segments, so the result stays valid but may jump between ends as the angle changes, which can make capsule contacts flicker. When the distance is zero (crossing segments), there is no direction for a contact normal; fall back to a perpendicular of one segment or to the previous frame's normal. Using an absolute epsilon on squared length makes very small capsules count as points, which is usually fine. Remember that the result is squared: take the square root only when the actual distance is needed.

## Performance notes

A handful of dot products, one division (two in the clamped case) and a few comparisons, with no loops or square roots. That makes it suitable for the inner loop of a narrow phase or for sweeping a character capsule against many segments. No timings were taken for this card.

## Test vectors

Worked by hand from the formulas. Segment 1 from (0,0) to (2,0) and segment 2 from (1,1) to (1,3): fraction1 = 0.5, fraction2 = 0, closest points (1,0) and (1,1), squared distance 1. Segment 1 from (0,0) to (1,0) and segment 2 from (2,1) to (3,1) are parallel, so fraction1 starts at 0; fraction2 then comes out as -2, is clamped to 0, and fraction1 is recomputed as 1, giving points (1,0) and (2,1), squared distance 2. Segment 2 a single point (0.5, 2) against segment 1 from (0,0) to (1,0): fraction1 = 0.5, squared distance 4.

## Alternatives

GJK (Gilbert-Johnson-Keerthi) finds closest points between any convex shapes, including capsules as segments with radius, at higher cost per query. For a sphere against a capsule, the closest point on one segment to a point is enough. Sampling points along the segments is simpler but inexact. For moving capsules, a time-of-impact search repeats this distance query along the motion.
