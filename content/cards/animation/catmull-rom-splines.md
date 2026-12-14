---
id: animation.catmull-rom-splines
title: Centripetal Catmull-Rom splines
summary: Draw a smooth curve that passes exactly through a list of points, such as a camera path, using four neighbouring points per piece and spacing pieces by the square root of their lengths so the curve never loops or kinks.
domain: animation
tags:
  - splines
  - curves
  - camera-paths
  - interpolation
  - arc-length
status: draft
diagram:
  file: catmull-rom-splines.svg
  alt: A close-up of the piece of curve between two very close points P1 and P2, with dashed arrows towards P0 far below and P3 far to the right. The uniform curve, dashed orange, overshoots and loops back on itself. The centripetal curve, bold blue, and the chordal curve, purple, go from P1 to P2 without a loop. A side panel gives the knot spacing rule, distance to the power alpha with alpha 0, one half or 1. A strip below compares nine dots spaced evenly by curve parameter with nine spaced evenly by length.
demo:
  id: catmullrom
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 3eef2517c827711aaa13dbd77d857ab018c4a1d7
    path: src/extras/curves/CatmullRomCurve3.js
    lines:
      - 182
      - 224
    sha256: 4e532297a9933618c0dbc5effff42584c30a406de211dfc89a9b968896f24d75
    licence: MIT
    note: Find the piece. Scale t by the number of pieces, take the whole part as the piece index and the rest as the local weight; pick the four points around it, wrapping for closed curves and inventing a mirrored end point for open ones.
  - kind: code
    repo: mrdoob/three.js
    commit: 3eef2517c827711aaa13dbd77d857ab018c4a1d7
    path: src/extras/curves/CatmullRomCurve3.js
    lines:
      - 226
      - 257
    sha256: 7fc7a93fdae3ba3af051c54488bcd4f2bd6a50ecf31cad49a40309a0f6e57df2
    licence: MIT
    note: Knot spacing. Centripetal uses squared distance to the power 0.25 (distance to the power one half) and chordal to the power 0.5 (plain distance); repeated points fall back to the middle spacing. The uniform type uses a tension, 0.5 by default.
  - kind: code
    repo: mrdoob/three.js
    commit: 3eef2517c827711aaa13dbd77d857ab018c4a1d7
    path: src/extras/curves/CatmullRomCurve3.js
    lines:
      - 46
      - 64
    sha256: 02c60972a56fd490315b693a70ee924544fb1434592cbc67fb7b4ed69f6a9f0b
    licence: MIT
    note: Tangents. Uniform uses tension times the gap between the outer points; the non-uniform form computes tangents from the three spacings, then rescales them for a 0 to 1 parameter over the middle piece.
  - kind: code
    repo: mrdoob/three.js
    commit: 3eef2517c827711aaa13dbd77d857ab018c4a1d7
    path: src/extras/curves/CatmullRomCurve3.js
    lines:
      - 35
      - 42
    sha256: 469ef9bd3e0b02058997a881d7c5ddc0ef8fc28c869d5458c48fa3d585ad1586
    licence: MIT
    note: Each piece is a cubic per axis fixed by the two end positions and the two end tangents (Hermite form).
  - kind: code
    repo: mrdoob/three.js
    commit: 3eef2517c827711aaa13dbd77d857ab018c4a1d7
    path: src/extras/core/Curve.js
    lines:
      - 153
      - 182
    sha256: c1c9b54df5436e3bdd3af73501ccfcc60342237900172b67e6167ca18fd9dc04
    licence: MIT
    note: Arc-length table. Sample the curve at evenly spaced t and store the running total of straight-line distances (200 divisions by default), cached until the curve changes.
  - kind: code
    repo: mrdoob/three.js
    commit: 3eef2517c827711aaa13dbd77d857ab018c4a1d7
    path: src/extras/core/Curve.js
    lines:
      - 208
      - 281
    sha256: fc7d1f8bec72780906dde6d4000445986ca3d45a370a963986192f2c15f4df3c
    licence: MIT
    note: Even spacing. Binary-search the table for a target distance and interpolate between the two nearest samples to get the t to use, so getPointAt moves at constant speed.
  - kind: doc
    title: Yuksel, Schaefer and Keyser, Parameterization and applications of Catmull-Rom curves (Computer-Aided Design, preprint)
    url: https://www.cemyuksel.com/research/catmullrom_param/catmullrom_cad.pdf
  - kind: doc
    title: Yuksel, Schaefer and Keyser, Parameterization of Catmull-Rom Curves (project page)
    url: https://www.cemyuksel.com/research/catmullrom_param/
related:
  - animation.critically-damped-spring
  - animation.motion-matching
  - networking.snapshot-interpolation
  - procedural.l-systems
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

An ordered list of points in 2D or 3D that the curve must pass through: camera keys, a race line, a patrol route, rope or hair guide points. Whether the curve is closed. A choice of spacing (uniform, centripetal or chordal). For movement, a way to convert distance travelled into a curve position.

## Reference mechanism

Yuksel, Schaefer and Keyser describe a Catmull-Rom curve as interpolating (it passes through every control point) with local support: each cubic piece between Pi and Pi+1 depends only on Pi-1, Pi, Pi+1 and Pi+2. The shape depends on the parameter values given to the points, set by s(i+1) = s(i) + |P(i+1) - P(i)|^alpha. Alpha 0 is uniform spacing, alpha 1 is chordal (spacing by distance) and alpha one half is centripetal. They prove that for cubic Catmull-Rom curves the centripetal choice is the only one in this family that guarantees no cusps (sharp kinks) or self-intersections within a piece, and that it stays closer to the control polygon than chordal; uniform spacing can loop when neighbouring segments have very different lengths. Their project page shows hair strands and keyframed animation where centripetal follows the artist's intent better.

three.js's CatmullRomCurve3 defaults to centripetal. getPoint(t) scales t by the number of pieces to get a piece index and a local weight, gathers the four surrounding points (mirroring the end point for open curves so the first and last pieces have a neighbour), and computes the spacings dt0, dt1, dt2 as squared distance to the power 0.25 for centripetal or 0.5 for chordal. From these it computes the two tangents of the middle piece, rescales them to a 0 to 1 parameter and builds one cubic per axis from end values and end tangents. Because t is split evenly by piece, not by length, the base Curve class adds an arc-length table (200 samples by default) and getPointAt(u), which binary-searches that table so equal steps in u move equal distances along the curve.

## Data contract

In: points P0..Pn-1, closed flag, type (uniform with tension, centripetal, chordal), and a parameter t or a distance fraction u. Out: a point, plus tangents from finite differences or the derivative of the cubic. Cache: the arc-length table, rebuilt whenever points change.

## Implementation sequence

1. Store the points; for open curves add a mirrored point before the first and after the last.
2. For a query t, find the piece index and the local weight.
3. Compute the three spacings between the four points as distance to the power alpha (one half for centripetal), guarding against repeated points.
4. Build the two end tangents from those spacings and form a cubic per axis.
5. Evaluate the cubic at the local weight.
6. For constant-speed motion, build a cumulative length table once and map distance to t by binary search and interpolation.

## Pitfalls and failure modes

Uniform spacing ties loops when one segment is much shorter than its neighbours (see the test vectors), which shows up as cameras that briefly reverse. Moving t at a steady rate does not move at a steady speed: short pieces are crossed slowly and long ones fast, so use the arc-length mapping for motion. The arc-length table is made of straight chords, so it slightly underestimates length, and it must be rebuilt after points move; three.js only rebuilds when told (needsUpdate or updateArcLengths). Duplicate points give zero spacing; three.js swaps in the middle spacing to avoid dividing by zero. The curve is smooth in position and direction (C1) but its curvature can jump at the points, which can be visible as a jolt in a camera's turn rate. Orientation along the curve is a separate problem; using the tangent alone gives a camera that rolls unpredictably on 3D paths.

## Performance notes

One evaluation is a few powers and square roots for the spacings and three cubics, independent of the number of points. The arc-length table costs one evaluation per sample when rebuilt, and each getPointAt is a binary search over it. No timings were taken for this card.

## Test vectors

three.js 0.187.0 from npm (getPoint, the cubic helper and the arc-length mapping are identical to the cited commit), run on 14 Dec 2026. Points (0,0,0), (1,0,0), (1.1,1,0), (4,1,0), getPoint(0.5) on the middle piece: uniform with tension 0.5 gives (0.9312, 0.5000), centripetal (1.0320, 0.4837), chordal (1.0776, 0.4695); lengths 5.0554, 4.9993 and 5.0884; highest y 1.0741, 1.1584 and 1.3175, so chordal swings furthest past the points. Points (0,0,0), (0,1,0), (0.1,1.05,0), (3,1,0), where the middle segment is very short: on that piece uniform reaches x = -0.147 and y = 1.0933 and crosses itself once (a loop), while centripetal and chordal stay inside x 0 to 0.1, y 1 to 1.05, with no crossing. For the first point list, getPoint(0.25) is (0.8132, -0.0701) but getPointAt(0.25), a quarter of the way along by length, is (1.0604, 0.2141).

## Alternatives

Cubic Bézier or Hermite curves with hand-set tangents, which give more control but do not pass through every point by default. B-splines, which are smoother (C2) but do not pass through their control points. Kochanek-Bartels splines, which add tension, bias and continuity controls. Critically damped springs for following a moving target rather than a fixed path.
