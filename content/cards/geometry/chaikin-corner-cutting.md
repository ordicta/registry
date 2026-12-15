---
id: geometry.chaikin-corner-cutting
title: Chaikin corner cutting
summary: Round off a polygon or polyline by replacing every edge with two points a quarter and three quarters of the way along it, and repeating; a few rounds turn blocky outlines, paths and river lines into smooth curves.
domain: geometry
tags:
  - curve-smoothing
  - subdivision
  - polygon
  - chaikin
  - polyline
status: draft
diagram:
  file: chaikin-corner-cutting.svg
  alt: Left, three copies of a square outline side by side. The first is the plain square. In the second, every edge has two new points at one quarter and three quarters of the way along it, and the corners are cut off, giving an octagon. The third shows two more rounds, which look close to a rounded square. Below, a single edge from a to b with the two new points marked at 3/4 a + 1/4 b and 1/4 a + 3/4 b. Right, the steps Turf's polygonSmooth follows.
demo:
  id: chaikin
  animated: true
references:
  - kind: code
    repo: Turfjs/turf
    commit: a7d3727b49d8cdb9d0ad87fb66dcab6f66abfa12
    path: packages/turf-polygon-smooth/index.ts
    lines:
      - 85
      - 119
    sha256: 08d997ba127223cc840fa2024e32c9a804ecbd4e205f8a69fa22e94e5506c1b7
    licence: MIT
    note: One round on a polygon - for each pair of consecutive ring coordinates push 0.75 of the first plus 0.25 of the second, then 0.25 plus 0.75; each new ring is closed by repeating its first point.
  - kind: code
    repo: Turfjs/turf
    commit: a7d3727b49d8cdb9d0ad87fb66dcab6f66abfa12
    path: packages/turf-polygon-smooth/index.ts
    lines:
      - 40
      - 59
    sha256: 23719e22e872032e19cb38e9b28fabbc63343f190f64839025da69c1b305c987
    licence: MIT
    note: Iterations default to 1; each round rebuilds a polygon from the previous round's rings and processes it again.
  - kind: doc
    title: Chaikin, An algorithm for high-speed curve generation (1974)
    url: https://doi.org/10.1016/0146-664X(74)90028-8
  - kind: doc
    title: Turf documentation, polygonSmooth
    url: https://turfjs.org/docs/api/polygonSmooth
related:
  - animation.catmull-rom-splines
  - geometry.catmull-clark-subdivision
  - geometry.ramer-douglas-peucker
  - geometry.polygon-offsetting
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

Outlines from grids and tools are often jagged: a coastline from a marching squares pass, a road drawn as a few clicks, a cave wall from a cellular automaton, a selection lasso. Chaikin's corner cutting, published by George Chaikin in 1974, smooths them with nothing but averages. Each round replaces every edge with two new points, one a quarter of the way along it and one three quarters of the way along. The old corner points are dropped, so each corner is cut off by a short new edge. After a few rounds the outline looks like a smooth curve. Inputs: a closed ring or an open polyline of points and a number of rounds. Output: a new list with twice as many points per round.

## Reference mechanism

Turf's polygonSmooth works on GeoJSON polygons, whose rings repeat the first coordinate at the end. For one round it walks each ring's coordinates in order and, for every pair of consecutive coordinates a and b, pushes two points: 0.75 a + 0.25 b, then 0.25 a + 0.75 b, computed separately for x and y. Because the ring repeats its first point, this covers every edge including the closing one. When the walk moves on to the next ring (a hole, for example), it starts a new output ring. After the walk, each output ring has its first point pushed again so it is properly closed. MultiPolygons follow the same path with one more level of nesting.

The iterations option defaults to 1. For more, Turf rebuilds a polygon from the previous round's output rings and runs the same pass on it, so each round doubles the number of points in every ring.

## Data contract

Input: rings of 2D points (closed, first equals last, as in GeoJSON) and an iteration count of 1 or more. Output: rings with 2 x (n - 1) points per round plus the repeated closing point, where n counts the closing point. Every output point is a fixed blend of two neighbouring input points, so the result always stays inside the convex hull of the input. Original points never survive.

## Implementation sequence

1. For each ring, for i from 0 to n - 2 (with a = point i, b = point i + 1): add 0.75 a + 0.25 b, then 0.25 a + 0.75 b.
2. Close the ring by repeating its first new point.
3. Repeat steps 1 and 2 for the chosen number of rounds.
4. For an open polyline (not part of Turf's function), keep the two end points and only cut the interior corners so the line does not shrink at its ends.

## Pitfalls and failure modes

The shape shrinks: corners move inwards and thin spikes get much shorter, so a smoothed outline no longer covers the area it did; offsetting outwards afterwards can make up for it. Turf's documentation warns the result can be degenerate, for example rings that touch themselves after smoothing a sharp, narrow notch. Point counts double each round, so five rounds on a 1,000-point ring give about 32,000 points; combine with line simplification when memory matters. Applying it to a ring that is not closed treats the gap as missing, not as an edge. Holes shrink inwards too, which can make them grow relative to the outer ring's change.

## Performance notes

One round is a single linear pass with four multiplies and two adds per new point. The cost of k rounds is dominated by the last, with about 2^k times the original point count. No timings were taken for this card.

## Test vectors

JavaScript port of the Turf ring pass, run on 15 Dec 2026. Square ring (0,0), (4,0), (4,4), (0,4), (0,0), one round: (1,0), (3,0), (4,1), (4,3), (3,4), (1,4), (0,3), (0,1), then (1,0) again to close, 9 coordinates. A second round gives 17 coordinates starting (1.5,0), (2.5,0), (3.25,0.25), (3.75,0.75).

## Alternatives

Catmull-Rom splines pass through the original points instead of cutting inside them, at the cost of possible overshoot. Quadratic or cubic B-spline evaluation gives the limit curve directly without growing a point list. Catmull-Clark subdivision applies a similar cutting idea to meshes. Polygon offsetting with round joins rounds only the convex corners while keeping straight edges where they are.
