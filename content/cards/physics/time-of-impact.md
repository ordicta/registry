---
id: physics.time-of-impact
title: Continuous collision time of impact
summary: Find the first moment two fast shapes touch during one physics update, so nothing skips past a thin wall. Pick a separating axis, jump to when its closest points meet, and repeat until the shapes touch or stay apart.
domain: physics
tags:
  - continuous-collision-detection
  - time-of-impact
  - tunneling
  - conservative-advancement
  - root-finding
status: draft
diagram:
  file: time-of-impact.svg
  alt: Left, a thin box drawn at the start and end of one physics step on either side of a thin vertical wall, so checking only those two poses misses the hit. Purple outlines between them mark each safe advance, a dashed orange line marks the separating axis, and a blue outline just touches the wall. Below, a graph of separation along the axis from t = 0 to 1 falls to the target line at a blue dot, the time of impact. Right, the steps of Box2D's b2ComputeTimeOfImpact.
demo:
  id: toi
  animated: true
references:
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/distance.c
    lines:
      - 1148
      - 1185
    sha256: d752d3a56803a23b7c57c018f4e7583d9ba8b34849f243dd31ce3199e0da0877
    licence: MIT
    note: b2ComputeTimeOfImpact setup. Output starts unknown at the maximum fraction; target distance = max(linear slop, sum of shape radii), tolerance = a quarter of linear slop; distance query without radii; at most 20 outer iterations.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/distance.c
    lines:
      - 1192
      - 1255
    sha256: 9895da6e2df85386970857e7c3e8c0f2c5d6a0f11151b5073bf15329d7b29827
    licence: MIT
    note: Outer loop. Move both shapes to time t1, run the GJK distance query, take the normal and witness points; overlapping at t1 gives overlapped; distance within tolerance of the target gives hit with an averaged contact point.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/distance.c
    lines:
      - 1283
      - 1348
    sha256: 4b80cd0047fbe4aec45709a38079dc59edc0025846c5ad52db450db1fba8af61
    licence: MIT
    note: Inner loop. Find the deepest point at t2 (end of the step); if it is still further than target + tolerance the shapes stay separated; within tolerance, advance t1 to t2; otherwise check the separation at t1 and root-find.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/distance.c
    lines:
      - 1349
      - 1406
    sha256: cd607258686aa1e51548929680bcb50276f56ddf4dd1ba4722f7f67d85cc058f
    licence: MIT
    note: Root finder. Up to 50 iterations alternating false position and bisection on the separation of the stored witness points; keep the bracket by moving a1 or a2; stop when within tolerance of the target, then push back, at most B2_MAX_POLYGON_VERTICES times.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/distance.c
    lines:
      - 953
      - 1027
    sha256: 1d45f296dca5e99d116b7daef002be93b5520d6062c07d8aaf06e9fae633d005
    licence: MIT
    note: b2MakeSeparationFunction. From the cached simplex at t1 - one point on each shape gives a point-to-point axis; two points on one shape give a face-normal axis fixed to that shape, flipped to point at the other.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/distance.c
    lines:
      - 1029
      - 1094
    sha256: 6631cee008f81b9b1bbfc1a1e506acf7a8b05c7da3b8fa7e2693527168d50927
    licence: MIT
    note: b2FindMinSeparation. At time t, take the support point along the separation axis (for the point type on both shapes, for a face type on the other shape) and measure the signed separation, keeping the point indices.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/distance.c
    lines:
      - 14
      - 30
    sha256: 044345be1612474752eda4c4278e9b615fe6a2e45345254ddc31fefd177e30ba
    licence: MIT
    note: b2GetSweepTransform. Position interpolated linearly between the start and end centres; rotation interpolated between the two rotations and normalised; the local centre is shifted to the origin.
  - kind: doc
    title: Catto, Continuous Collision (GDC 2013 slides)
    url: https://box2d.org/files/ErinCatto_ContinuousCollision_GDC2013.pdf
  - kind: doc
    title: Box2D documentation, Collision
    url: https://box2d.org/documentation/md_collision.html
  - kind: doc
    title: Box2D docs/overview.md, tunnelling, time of impact and speculative collision
    url: https://github.com/erincatto/box2d/blob/1b7aa84014e40caeb90cd80523d08f1473a2ebbc/docs/overview.md
related:
  - physics.gjk-closest-point
  - physics.separating-axis-test
  - physics.dynamic-aabb-tree
  - physics.sweep-and-prune
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Body positions and velocities. The query returns a fraction of the step, and the caller moves the body."
  - "Collision response such as bouncing and friction, which stays with the contact solver."
  - "Pairs that already overlap at the start of the step, which ordinary contacts handle."
---

## Inputs and assumptions

Two convex shapes, each given as a list of points with a radius (circles are one point with a radius), and each with a sweep: its centre and rotation at the start of the step and at the end. A maximum fraction of the step to search (usually 1). Shapes are assumed to move linearly and to turn by linear interpolation of their rotations, as `b2GetSweepTransform` does. The shapes should not already overlap at the start.

## Reference mechanism

A physics step that only checks shapes at its end can miss a collision: a fast bullet or a spinning plank can cross a thin wall between two checks. Catto's GDC 2013 slides describe the time of impact as the time during a discrete step when two shapes first begin to touch, and describe conservative advancement, which moves shapes forward by safe amounts based on their distance, but keeps the distance from ever going negative and can take many iterations in bad cases. He then presents an algorithm that uses a separating axis so the separation can go negative, which allows root finding such as bisection.

The Box2D documentation says the main purpose of `b2ComputeTimeOfImpact` is tunnel prevention and that Box2D uses it internally to stop moving objects tunnelling past static shapes. The function is marked in the source as continuous collision via the local separating axis method. The setup takes the target distance as the larger of the linear slop and the sum of the two shape radii (the shapes barely touching, which lets the solver treat the contact as rigid) and the tolerance as a quarter of the linear slop. The outer loop moves both shapes to time t1 and runs the GJK distance query. If the distance is zero or less, the result is overlapped and the fraction is 0. If it is within tolerance of the target, the result is a hit at t1, with a contact point halfway between the two witness points moved out by the radii. Otherwise `b2MakeSeparationFunction` builds a separation function from the simplex: one point on each shape gives the line between them; two points on one shape give that edge's normal, fixed to that shape and flipped to face the other.

The inner loop starts t2 at the end of the step. `b2FindMinSeparation` finds the deepest point (the support point along the axis) at t2. If the separation is still above target + tolerance, the shapes stay apart for the whole step and the result is separated. If it is within tolerance, t1 moves to t2. Otherwise the separation of those witness points at t1 is checked, and a root finder searches for the time when the separation equals the target, alternating bisection (guaranteed progress) and false position (faster convergence), keeping the root bracketed, for at most 50 iterations. The push-back repeats at most B2_MAX_POLYGON_VERTICES times, and the outer loop at most 20 times, returning failed if it gets stuck.

## Data contract

In: proxy A and B (points and radius), sweep A and B (c1, c2 centres, q1, q2 rotations), max fraction. Out: state (unknown, failed, overlapped, hit, separated), fraction of the step at the hit, and at a hit the world contact point and normal. Times are fractions of the step from 0 to 1.

## Implementation sequence

1. Set target and tolerance; t1 = 0.
2. Place both shapes at t1; compute distance, normal and witness points with GJK.
3. Overlapped at t1: give up. Close to touching: return a hit at t1.
4. Build the separation function from the closest features.
5. Find the deepest point at t2 = max fraction; if still separated, return separated.
6. If the deepest separation is within tolerance, advance t1 and go to 2.
7. Otherwise root-find the time when those witness points reach the target separation, then repeat from 5 with t2 at that time.
8. Advance t1 and repeat the outer loop, up to 20 times.

## Pitfalls and failure modes

If the shapes already overlap at the start, the result is overlapped with fraction 0; the caller must handle that with normal collision handling. Linear interpolation of rotations is an approximation of real turning and can shorten or lengthen the motion slightly. Getting stuck returns failed with the last t1, which is early but safe. The result stops at the target distance (the slop or the radii), not exactly at zero. Only convex shapes are handled; concave shapes must be split. This computes the time only; resolving the collision (stopping, bouncing, sliding) is a separate step, and Catto's slides say he believes time of impact resolution is still an open problem.

## Performance notes

Each outer iteration runs one GJK query; each inner step finds a support point at a time and the root finder evaluates one separation per iteration. The separation can go negative, which is what lets bisection and false position work where conservative advancement can need many iterations, as Catto's slides describe with a worst-case example. No timings were taken for this card.

## Test vectors

From a JavaScript port of the same loop (closest features in place of the GJK cache, slop 0.005, target 0.005, tolerance 0.00125), run on 14 Dec 2026. Wall box of half size 0.06 x 1.1 at the origin. A box of half size 0.42 x 0.12 moves from x -2.2 to 2.2 at y 0.35 with no spin: hit at t = 0.3860. With spin from 0.3 to 5.3 radians: hit at t = 0.3865 after 1 advance and 4 root-finder probes; spin to 12.3 radians: hit at t = 0.3879. Distance between the shapes at those hit times is 0.0050, 0.0048 and 0.0049, within tolerance of the target. A box moving along x from -2 to 2: hit at t = 0.37875, equal to (2 - 0.06 - 0.42 - 0.005) / 4. The same box at y = 2: separated, fraction 1.

## Alternatives

Discrete checks at the end of each step, with small steps or swept bounding boxes to limit misses. Conservative advancement (Mirtich), which never lets the distance go negative. Sweeping one shape as a moving point or capsule against the other (shape casts; Box2D has `b2CastShape`). Speculative collision, which Box2D's overview lists alongside time of impact as its second defence against tunnelling: contact constraints are created between bodies before they touch.
