---
id: physics.gjk-closest-point
title: GJK closest points between convex shapes
summary: Find the distance or overlap between two convex shapes using only their support functions, by building a simplex in the Minkowski difference.
domain: physics
tags:
  - gjk
  - collision
  - convex
status: draft
diagram:
  file: gjk-closest-point.svg
  alt: Two convex shapes and their Minkowski difference A minus B. The shapes overlap only if the difference contains the origin. GJK builds a simplex from support points, keeps the part closest to the origin and searches the opposite way; here the closest point stays outside, so the shapes are separated.
demo:
  id: gjk
  animated: true
references:
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 188b780ec42eeb4f70464864e7f16dee7ea98968
    path: Jolt/Geometry/GJKClosestPoint.h
    lines:
      - 56
      - 116
    sha256: cf3f9affba1b3ac93437c0724db2a7ef011a6f10d5e9da30823aaadd8a3334d9
    licence: MIT
    note: "Jolt GJK: simplex update and closest point tracking with support functions."
  - kind: doc
    title: Implementing GJK (Casey Muratori, 2006)
    url: https://caseymuratori.com/blog_0003
related:
  - physics.contact-solver
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
leave_alone:
  - "Both shapes, which it reads only by asking for their furthest point in a direction."
  - "Penetration depth. For overlapping shapes it reports the overlap, and another method has to measure how deep it is."
---

## Inputs and assumptions

Two convex shapes that expose support(dir) returning the farthest point in a direction, plus relative transform.

## Reference mechanism

The shapes overlap if the Minkowski difference A - B contains the origin. Start with a direction, get support points, and keep a simplex (up to 4 points). Each iteration finds the point of the simplex closest to the origin, drops vertices not needed to express it, and searches in the opposite direction. Stop when no progress is made (separated, distance found) or the origin is enclosed (overlap; EPA can then find depth).

## Data contract

In: support functions, tolerance. Out: separated flag, closest points on each shape, separating axis.

## Implementation sequence

1. Initial direction from centres.
2. Loop: support, update simplex, closest point.
3. Termination tests with tolerance.
4. EPA for penetration depth if needed.

## Pitfalls and failure modes

Degenerate simplices and float tolerance cause infinite loops without an iteration cap.

## Performance notes

Usually converges in a handful of iterations.

## Test vectors

None yet.

## Alternatives

SAT for boxes and polygons.
