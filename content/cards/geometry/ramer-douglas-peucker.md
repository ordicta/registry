---
id: geometry.ramer-douglas-peucker
title: Ramer-Douglas-Peucker line simplification
summary: Cut a polyline down to far fewer points by keeping only the point farthest from the straight chord whenever it lies outside a tolerance, then repeating on each half; used for paths, outlines, GPS trails and level geometry.
domain: geometry
tags:
  - polyline
  - simplification
  - douglas-peucker
  - tolerance
  - level-of-detail
status: draft
diagram:
  file: ramer-douglas-peucker.svg
  alt: "Left, a wobbly ten-point line drawn in grey. A straight orange chord joins its first and last points. A dashed drop line marks the point farthest from that chord; because that distance is more than the tolerance, the point is kept and the line is split there into two halves, each checked the same way. Below, the simplified line keeps five of the ten points. Right, the steps simplify-js follows: an optional radial-distance pass, then the recursive split with squared distances."
demo:
  id: rdp
  animated: true
references:
  - kind: code
    repo: mourner/simplify-js
    commit: 0777f8ac6f81b15239a4dc80b6d83f956b1b7110
    path: simplify.js
    lines:
      - 71
      - 102
    sha256: 79d512d95adf85f38fe415e924a958717be1a521650514d8440b98e110406419
    licence: BSD-2-Clause
    note: The recursive step - find the point with the largest squared distance to the segment between the current first and last points; if it beats the squared tolerance, recurse left, keep it, recurse right. First and last are always kept.
  - kind: code
    repo: mourner/simplify-js
    commit: 0777f8ac6f81b15239a4dc80b6d83f956b1b7110
    path: simplify.js
    lines:
      - 22
      - 48
    sha256: 12faf57149a2f0489c822e9e3b208035d00114fb20c1f129157bd75b11072583
    licence: BSD-2-Clause
    note: Squared distance from a point to a segment, with the projection clamped to the segment's ends, so points beyond an end measure to that end rather than to the infinite line.
  - kind: code
    repo: mourner/simplify-js
    commit: 0777f8ac6f81b15239a4dc80b6d83f956b1b7110
    path: simplify.js
    lines:
      - 51
      - 68
    sha256: 39640debeac3a271c3fa49d78b32f1560ee50a37f9e1231484b2f0e47aebe8d2
    licence: BSD-2-Clause
    note: Optional cheap pre-pass - drop each point that is within the tolerance of the last kept point, and always keep the final point.
  - kind: code
    repo: mourner/simplify-js
    commit: 0777f8ac6f81b15239a4dc80b6d83f956b1b7110
    path: simplify.js
    lines:
      - 103
      - 112
    sha256: cddceec141a92362a9568fa909a3d3d60fae60692d501113d358bfda35c0e61a
    licence: BSD-2-Clause
    note: Entry point - lines of two points or fewer are returned unchanged, the tolerance defaults to 1 and is squared once, and the pre-pass is skipped when the highest-quality flag is set.
  - kind: doc
    title: Douglas and Peucker, Algorithms for the reduction of the number of points required to represent a digitized line or its caricature (1973)
    url: https://doi.org/10.3138/FM57-6770-U75U-7727
  - kind: doc
    title: Ramer, An iterative procedure for the polygonal approximation of plane curves (1972)
    url: https://doi.org/10.1016/S0146-664X(72)80017-0
  - kind: doc
    title: Simplify.js project page
    url: https://mourner.github.io/simplify-js/
related:
  - geometry.mesh-simplification
  - animation.catmull-rom-splines
  - geometry.polygon-offsetting
  - geometry.ear-clipping-triangulation
  - procedural.marching-squares
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A polyline is a list of points joined by straight segments: a path a character walked, the outline traced around a sprite, a road from map data, a contour from marching squares. Such lines often carry far more points than the shape needs. Ramer-Douglas-Peucker (named after the two papers that described it independently in 1972 and 1973) removes points while promising that no removed point lies farther than a chosen distance, the tolerance, from the simplified line. Inputs: an ordered list of 2D points and a tolerance in the same units. Output: a subset of the input points, in their original order, that always includes the first and last point. The method treats the line as open; a closed loop is usually split into two halves first or given a fixed start point.

## Reference mechanism

simplify-js works with squared distances throughout, so it squares the tolerance once and never takes a square root. Its distance helper projects the point onto the segment between two end points, clamps that projection to the segment, and returns the squared distance to the clamped point; a point beyond one end is therefore measured to that end, not to the endless line through both.

The main step takes a first and last index. It scans every point strictly between them and remembers the one with the largest squared distance to the segment, starting the search from the squared tolerance so that only points beyond it count. If none beats the tolerance, everything between the two ends is dropped. Otherwise the step calls itself on the left part (first to the far point) if that part has anything in between, adds the far point to the output, then calls itself on the right part. Because the left side is handled before the far point is added and the right side after, the output comes out already in the original order. The outer function seeds the output with the first point, runs the step on the whole line, then adds the last point.

Before that, unless the caller asks for the highest quality, simplify-js runs a cheap pass that walks the line once and drops any point closer than the tolerance to the last point it kept, always keeping the final point. This removes dense clusters quickly so the recursive step has less to scan. Lines with two points or fewer are returned untouched, and the tolerance defaults to 1 when not given.

## Data contract

Input: array of points with x and y, at least one; tolerance greater than 0 (units of the points). Output: a new array of references to input points, first and last included, in input order. Every dropped point is within the tolerance of the segment between the kept points on either side of it, when the pre-pass is off. The pre-pass trades a little of that promise for speed.

## Implementation sequence

1. If there are two points or fewer, return them.
2. Square the tolerance.
3. Optional: walk the line, keep a point only if it is farther than the tolerance from the last kept point; always keep the final point.
4. Start the output with the first point.
5. Step(first, last): find the in-between point with the largest squared distance to the clamped segment; if it is larger than the squared tolerance, run Step(first, far) when there are points between them, append the far point, then run Step(far, last) when there are points between them.
6. Append the last point.

## Pitfalls and failure modes

The recursion depth can reach the number of points on a pathological line (for example a slow spiral), which can overflow a small call stack; an explicit stack avoids that. Worst-case time is quadratic in the number of points, when each split peels off only one point. Simplification can make a line cross itself or cross a neighbouring line, because each piece is simplified alone; shared borders between map regions need special handling to stay matched. A closed loop whose first and last points are the same has a zero-length chord, so every distance becomes a distance to that point; pick two far-apart points and simplify the two halves. The tolerance is in the input's units, so lines in latitude and longitude need a tolerance in degrees.

## Performance notes

The radial pre-pass is a single linear scan. The recursive pass averages around n log n segment tests on typical lines and is quadratic at worst. All distance work is a handful of multiplies with no square roots. No timings were taken for this card.

## Test vectors

JavaScript port of the simplify-js step with the pre-pass off, run on 15 Dec 2026. Line: (0,0), (1,0.1), (2,-0.1), (3,5), (4,6), (5,7), (6,8.1), (7,9), (8,9), (9,9). Tolerance 1 keeps (0,0), (2,-0.1), (3,5), (7,9), (9,9). Tolerance 0.5 keeps the same five points. Tolerance 3 keeps only (0,0) and (9,9). Tolerance 10 keeps only (0,0) and (9,9).

## Alternatives

Radial distance alone (the pre-pass): linear time but no bound on how far the shape drifts. Visvalingam-Whyatt: repeatedly removes the point that forms the smallest triangle with its neighbours, which tends to keep the overall look of a line better at heavy reduction. Fitting curves instead of segments (for example Catmull-Rom or Bezier fits) gives smoother results at more cost. For meshes rather than lines, see the mesh simplification card.
