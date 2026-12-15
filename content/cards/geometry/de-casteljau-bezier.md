---
id: geometry.de-casteljau-bezier
title: De Casteljau's algorithm for Bezier curves
summary: Find a point on a Bezier curve, and split the curve there into two exact halves, by blending neighbouring control points again and again until one point is left; stable, simple and the basis of curve clipping and hit tests.
domain: geometry
tags:
  - bezier
  - curves
  - subdivision
  - splines
  - vector-graphics
status: draft
diagram:
  file: de-casteljau-bezier.svg
  alt: Left, a cubic Bezier curve with four control points P0 to P3 joined by a grey control polygon. At t = 0.5, the midpoints of the three control edges are marked and joined, then the midpoints of those two segments, and finally the single midpoint between them, which lies on the curve. The left half of the curve uses P0, the first midpoint, the first second-level point and the curve point as its control points; the right half uses the rest. Right, the steps of paper.js's subdivideCurve.
demo:
  id: decasteljau
  animated: true
references:
  - kind: code
    repo: paperjs/paper.js
    commit: 02b351cc94edcc64694582ddd62e2da97b39eaae
    path: src/values/curve.ts
    lines:
      - 57
      - 87
    sha256: 57ab41bc82075fee988a5be781a12f674f77c49ade387a7230d5ef4c3954c29a
    licence: MIT
    note: subdivideCurve - De Casteljau unrolled for a cubic; with u = 1 - t it blends the four control points into three, then two, then one, and returns the left and right halves as two sets of four control points.
  - kind: doc
    title: A Primer on Bezier Curves (Pomax), section on De Casteljau's algorithm
    url: https://pomax.github.io/bezierinfo/
related:
  - animation.catmull-rom-splines
  - geometry.chaikin-corner-cutting
  - geometry.parallel-transport-frames
  - animation.easing-functions
  - rendering.sdf-text
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A Bezier curve is defined by a few control points: the curve starts at the first, ends at the last, and is pulled towards the ones in between without usually touching them. Font outlines, vector art, camera paths, roads and easing curves are all built from them; a cubic has four control points. De Casteljau's algorithm finds the point at a parameter t between 0 and 1 using only repeated linear blends, and as a side effect gives the control points of the two pieces the curve splits into at that t. Inputs: the control points and t. Outputs: the point on the curve, and two new sets of control points.

## Reference mechanism

paper.js stores a cubic curve as eight numbers (x and y for the four control points) and its subdivideCurve function unrolls De Casteljau for that case. With u = 1 - t it first forms three points, each u times one control point plus t times the next: between the first and second, the second and third, and the third and fourth. It then blends those three in the same way to get two points, and blends those two to get a single point, which lies on the curve at t.

The in-between points are what make the split work. The left half of the curve has control points: the original first point, the first of the three level-one points, the first of the two level-two points, and the final point. The right half has: the final point, the second level-two point, the third level-one point, and the original last point. Each half traces exactly the same path as the matching part of the original curve, with nothing approximated. paper.js defaults t to 0.5 and uses the function when clipping a curve to a parameter range, splitting a curve where a path is divided, and narrowing down where curves cross.

## Data contract

Input: four control points (x, y) and t in [0, 1]. Output: two arrays of four control points each; the shared point (end of left, start of right) is the curve point at t. Works the same in 3D by blending z too, and for any degree by repeating the blending until one point remains (n points need n - 1 levels).

## Implementation sequence

1. u = 1 - t.
2. Level 1: a = u P0 + t P1, b = u P1 + t P2, c = u P2 + t P3.
3. Level 2: d = u a + t b, e = u b + t c.
4. Level 3: p = u d + t e. This is the curve point.
5. Left half: P0, a, d, p. Right half: p, e, c, P3.
6. To draw or test a curve, split recursively until each piece is flat enough to treat as a straight line.

## Pitfalls and failure modes

t is not distance along the curve: equal steps in t bunch up where the control points are close, so moving an object at constant speed needs an arc-length table. Splitting at the ends (t = 0 or 1) returns a zero-length half that callers must skip. For evaluating many points along one curve, the polynomial form (the Bernstein formula) is cheaper, though De Casteljau is more robust to rounding error because it only ever blends between existing points. Repeated splitting to a fixed depth over-tessellates flat curves and under-tessellates tight ones; test flatness instead.

## Performance notes

A cubic split is six blends (12 multiplies and 6 adds per axis, written as above). Each blend stays within the range of its inputs, so there is no growth of rounding error. No timings were taken for this card.

## Test vectors

JavaScript port of subdivideCurve, run on 15 Dec 2026. Control points (0,0), (0,100), (100,100), (100,0), t = 0.5: left half (0,0), (0,50), (25,75), (50,75); right half (50,75), (75,75), (100,50), (100,0). Same curve at t = 0.25: curve point (15.625, 56.25), which matches the Bernstein polynomial evaluated at 0.25.

## Alternatives

Direct Bernstein polynomial evaluation: fewer operations per point when stepping along a curve. Forward differencing: very fast fixed-step drawing, but rounding errors build up. Catmull-Rom splines pass through their control points and can be converted to Bezier form. Chaikin's corner cutting is the same kind of repeated blending, applied to a whole polygon at fixed fractions.
