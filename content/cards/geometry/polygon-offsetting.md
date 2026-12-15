---
id: geometry.polygon-offsetting
title: Polygon offsetting with miter, round and square joins
summary: Grow or shrink a 2D outline by a fixed distance by moving every edge out along its normal, closing each corner with a miter, an arc or a square cut, then letting a union pass remove loops and overlaps.
domain: geometry
tags:
  - polygon-offset
  - buffering
  - 2d-geometry
  - navmesh
  - outlines
status: draft
diagram:
  file: polygon-offsetting.svg
  alt: "Left, a five-sided shape with one inward-pointing corner. Around it, a grown outline the same distance away from every edge. At the outer corners the outline is closed three ways, shown side by side: a sharp mitred point, a rounded arc and a square cut. At the inward corner, the raw outline crosses itself and makes a small loop, drawn in a warning colour; a union step removes it. Inside, a dashed shrunken outline. Right, the steps Clipper2 follows for each corner."
demo:
  id: polyoffset
  animated: true
references:
  - kind: code
    repo: AngusJohnson/Clipper2
    commit: 4be4655694d7e15e76ac6bfe9024fa534eed3428
    path: CPP/Clipper2Lib/src/clipper.offset.cpp
    lines:
      - 311
      - 370
    sha256: d44dddde564cc4e1a0ea948fa0b80d3f77672d5592c878185a087cd6404350a3
    licence: BSL-1.0
    note: One corner - sine and cosine of the turn from the two edge normals; an inward corner adds three points (previous offset end, the vertex, next offset start) for the union to clean up; an almost straight one gets a miter; otherwise the chosen join, miters falling back to square past the limit.
  - kind: code
    repo: AngusJohnson/Clipper2
    commit: 4be4655694d7e15e76ac6bfe9024fa534eed3428
    path: CPP/Clipper2Lib/src/clipper.offset.cpp
    lines:
      - 70
      - 79
    sha256: b9333cff04928d031fcab1613610b78599dab69a0136d94b447a73ba82560488
    licence: BSL-1.0
    note: Edge normal - the edge direction divided by its length and turned a quarter turn, (dy, -dx); zero for a repeated point.
  - kind: code
    repo: AngusJohnson/Clipper2
    commit: 4be4655694d7e15e76ac6bfe9024fa534eed3428
    path: CPP/Clipper2Lib/src/clipper.offset.cpp
    lines:
      - 258
      - 271
    sha256: a259ae6afa5cd056d8d7175467d350874009f18f0c007b2f37f4d042e410e3cd
    licence: BSL-1.0
    note: Miter join - one point at the vertex plus the sum of the two normals times delta / (cos + 1), which is where the two offset edges meet.
  - kind: code
    repo: AngusJohnson/Clipper2
    commit: 4be4655694d7e15e76ac6bfe9024fa534eed3428
    path: CPP/Clipper2Lib/src/clipper.offset.cpp
    lines:
      - 273
      - 309
    sha256: 344f2082624730e722f6b39ef07aac4141e2868e43523d037a20e6230cc61166
    licence: BSL-1.0
    note: Round join - start at the end of the previous offset edge and rotate the offset vector by a fixed step (precomputed sine and cosine) until the next edge's offset point, with the step count from the turn angle.
  - kind: code
    repo: AngusJohnson/Clipper2
    commit: 4be4655694d7e15e76ac6bfe9024fa534eed3428
    path: CPP/Clipper2Lib/src/clipper.offset.cpp
    lines:
      - 471
      - 486
    sha256: fb93b71ba4f07e15a07bf8cfe6768b6c74d768d42368f3704a69fec8403ea031
    licence: BSL-1.0
    note: Arc step size - the allowed error is the arc tolerance, or delta / 500 if none is set; steps per full circle are pi / acos(1 - error / delta), capped at delta x pi.
  - kind: code
    repo: AngusJohnson/Clipper2
    commit: 4be4655694d7e15e76ac6bfe9024fa534eed3428
    path: CPP/Clipper2Lib/src/clipper.offset.cpp
    lines:
      - 591
      - 633
    sha256: b2b09d18586cccefbdf6fe301e9db53ed8c57156d2544188c1defa4aa2d935fd
    licence: BSL-1.0
    note: Driver - turn the miter limit into a cosine threshold (2 / limit squared), offset every group of paths, then run a union with a positive (or negative, for reversed input) fill rule to remove self-intersections and loops.
  - kind: code
    repo: AngusJohnson/Clipper2
    commit: 4be4655694d7e15e76ac6bfe9024fa534eed3428
    path: CPP/Clipper2Lib/src/clipper.offset.cpp
    lines:
      - 372
      - 378
    sha256: bfb0ef8fdefea06b76022dba246a72490ce1ac6a65033ab5b54e2108ac13d7fb
    licence: BSL-1.0
    note: Closed polygon - walk the vertices with the previous index trailing, offset each corner, and add the resulting path to the solution.
  - kind: doc
    title: Clipper2 documentation, ClipperOffset class
    url: https://www.angusj.com/clipper2/Docs/Units/Clipper.Offset/Classes/ClipperOffset/_Body.htm
  - kind: doc
    title: Clipper2 documentation, overview
    url: https://www.angusj.com/clipper2/Docs/Overview.htm
related:
  - ai.navmesh-building
  - geometry.ear-clipping-triangulation
  - geometry.convex-brush-subtraction
  - rendering.screen-space-wide-lines
  - geometry.quickhull
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Games often need a 2D shape made bigger or smaller by an exact distance: shrinking walkable floor by a character's radius so it never clips walls, growing a building footprint to keep trees back, drawing a glow or selection outline around a region, or turning a road's centre line into its edges. This is polygon offsetting (also called buffering or inflating). Clipper2 is a widely used open-source library for it. Inputs: one or more closed paths of points (the offsetter works on whole-number coordinates; its floating-point entry points scale the input up first), a distance (positive grows, negative shrinks), a join type for corners (miter, round, square or bevel), a miter limit (default 2) and an arc tolerance for round joins. Output: new closed paths with no self-intersections. Holes are paths with the opposite winding direction.

## Reference mechanism

Clipper2 first works out a unit normal for every edge: the edge direction made unit length and turned a quarter turn. Moving both ends of an edge along its normal by the distance gives that edge's offset copy. The work is all at the corners, where two offset edges either overlap or leave a gap.

For each corner, Clipper2 compares the normal before and after it, using their cross product (the sine of the turn) and dot product (the cosine). If the corner turns inward relative to the offset direction, the offset edges overlap. Rather than computing exactly where, it adds three points: the end of the previous offset edge, the original vertex, and the start of the next offset edge. That creates a small backwards loop, which the final clean-up deletes. If the corner is almost straight (cosine above 0.999), it adds one miter point. Otherwise it applies the join type. A miter places one point where the two offset edges would meet, at the vertex plus the sum of the normals times distance / (cosine + 1). A sharp corner would push that point very far out, so a miter is only used while the cosine stays above 2 / limit squared minus 1; past that, it falls back to a square cut. A square join cuts the corner with a line at right angles to the corner's bisector, the full distance out from the vertex, giving two points. A bevel joins the two offset edge ends directly. A round join starts at the end of the previous offset edge and rotates the offset vector in equal steps until it reaches the next one. The step size comes from the arc tolerance (or distance / 500 if none is set), the largest gap allowed between the arc and the true circle: steps per full turn = pi / acos(1 - tolerance / distance), capped at distance x pi.

After every corner is done, the raw outline may cross itself, may hold the inward loops, and for a large shrink may have turned inside out. Clipper2 runs its general boolean union on the raw paths with a positive fill rule (negative for reversed input), which keeps only the area covered the right way round. Loops, overlaps and collapsed parts disappear.

## Data contract

Input: paths of integer points, the delta, the join type, the end type (closed polygon, or for open lines: butt, square, round or joined), the miter limit and the arc tolerance. Per path: one normal per edge. Output: closed paths (or a tree of outer paths and holes) whose winding matches the input's orientation.

## Implementation sequence

1. Scale coordinates up to integers if the input is in floating point.
2. Find the path orientation; flip the delta sign for reversed paths so positive always grows.
3. For each edge, compute the unit normal.
4. For each vertex j with previous vertex k, compute sin = cross(normal j, normal k) and cos = dot(normal j, normal k).
5. Inward corner: add the end of edge k's offset, the vertex, and the start of edge j's offset.
6. Otherwise add the join: one miter point (if cos is above the limit threshold or almost straight), arc points for round, two points for square or bevel.
7. Union all raw paths with a positive fill rule to remove loops and overlaps.
8. Scale back to floating point.

## Pitfalls and failure modes

Shrinking a shape by more than half its narrowest width makes parts disappear, and one shape can split into several; code must handle zero or many outputs. Growing can merge separate shapes into one, and growing then shrinking by the same amount fills narrow gaps (a morphological closing) rather than restoring the original. Miter joins on sharp corners shoot out long spikes without the limit. Round joins with a tight tolerance on a large distance produce many points. Wrong winding turns a grow into a shrink. Floating-point input must be scaled first or small details are rounded away. Offsetting is not the same as scaling about the centre: scaling a long thin shape makes its ends move much further than its sides.

## Performance notes

The per-corner work is a few multiplies, plus the arc steps for round joins; the union afterwards is a full boolean pass over every edge of the raw paths. Round joins add points in proportion to the turn angle and to the square root of distance / tolerance. No timings were taken for this card.

## Test vectors

JavaScript port of Clipper2's per-corner step for one closed path, run on 15 Dec 2026, without the final union. The square (0, 0), (100, 0), (100, 100), (0, 100), grown by 10: a miter join gives the square from (-10, -10) to (110, 110), area 14400; a round join gives 36 points (9 per corner, about 31.4 steps per full turn with the default tolerance), area 14312.1305, against 14314.1593 for exact quarter circles; a square join gives 8 points, cutting each corner at (-10, -4.1421) and (-4.1421, -10), area 14331.3708; a bevel gives 8 points, area 14200. A triangle (0, 0), (100, 0), (50, 283.5641), whose tip angle is 20 degrees, grown by 10: with the default miter limit of 2 the tip is too sharp, so it becomes a square cut reaching y = 293.5641 (exactly 10 beyond the tip) and the result has 4 points; with a miter limit of 100 the tip is mitred and reaches y = 341.1518, which is 10 / sin(10 degrees) beyond the tip.

## Alternatives

Straight skeleton: shrinks a polygon by moving every edge inward at the same speed and tracks where corners collide, giving exact inset shapes and roof shapes, but harder to make robust. Minkowski sum with a disc or polygon: gives the same grown shape as round joins, by a different route. Raster dilation and erosion: offset a grid image or a distance field (see the jump flood card), simple and robust at the cost of resolution. Recast-style navmesh tools erode the walkable area on a voxel grid rather than offsetting polygons.
