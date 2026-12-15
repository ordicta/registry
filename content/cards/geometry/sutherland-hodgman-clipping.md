---
id: geometry.sutherland-hodgman-clipping
title: Sutherland-Hodgman polygon clipping
summary: Cut a polygon against a convex clipping shape one edge at a time, keeping the corners that lie inside and adding a new corner wherever an edge crosses the cut, which is how physics engines trim one touching face to the outline of another.
domain: geometry
tags:
  - clipping
  - polygon
  - contact-manifold
  - half-space
  - convex
status: draft
diagram:
  file: sutherland-hodgman-clipping.svg
  alt: "Left, a purple square overlapping a blue triangle. The square is clipped against the triangle's three edges in turn: each edge is drawn as a dashed line, a corner that falls outside is crossed out, and orange dots mark the corners of the result, including the new ones added where the square's sides cross the edges. The final clipped shape is filled orange. Right, the steps Jolt follows: start from the last corner, test each corner against the plane, add the crossing point when the side changes, keep inside corners, and swap between two buffers per clipping edge."
demo:
  id: polyclip
  animated: true
references:
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 7eeabd2c0e95f018d55d0c73f4a03027ff1b7949
    path: Jolt/Geometry/ClipPoly.h
    lines:
      - 14
      - 53
    sha256: 6385c4f1fb2370aa589db7e13daae144d0fc72ebf6049e65c87830056ec34ec4
    licence: MIT
    note: ClipPolyVsPlane - walk the corners starting from the last one, keep a corner when it lies on the side the plane normal points to, and when two neighbours lie on different sides add the point where their edge meets the plane; an edge parallel to the plane is treated as staying on the previous side.
  - kind: code
    repo: jrouwe/JoltPhysics
    commit: 7eeabd2c0e95f018d55d0c73f4a03027ff1b7949
    path: Jolt/Geometry/ClipPoly.h
    lines:
      - 64
      - 95
    sha256: db932e04321270288623050fcaa256937f7db6eb7e9b1151e4c5f9b64f3a0aa4
    licence: MIT
    note: ClipPolyVsPoly - turn each edge of the counter-clockwise clipping polygon into an inward-facing plane (projection direction crossed with the edge), clip against each in turn while swapping two temporary arrays, and return empty once fewer than three corners remain.
  - kind: doc
    title: Sutherland and Hodgman, Reentrant polygon clipping (Communications of the ACM, 1974)
    url: https://doi.org/10.1145/360767.360802
  - kind: doc
    title: Jolt Physics documentation
    url: https://jrouwe.github.io/JoltPhysics/
related:
  - physics.contact-solver
  - physics.separating-axis-test
  - physics.epa-penetration-depth
  - geometry.polygon-offsetting
  - geometry.ear-clipping-triangulation
  - geometry.projected-mesh-decals
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A polygon to clip, given as an ordered list of corners (it may be concave), and a clipping region that is convex: either a single plane (a half-space) or a convex polygon. In Jolt both polygons are 3D point lists. The clipping polygon must wind counter-clockwise when seen from the side the projection direction points to, and the projection direction does not need to be unit length. The method is the one Sutherland and Hodgman described in 1974: clip against one boundary at a time and feed the result into the next.

## Reference mechanism

Clipping against one plane is a single walk around the polygon. Jolt starts with the last corner as the "previous" corner and records which side of the plane it is on, using the sign of the dot product between the plane normal and the vector from the corner to the plane's origin. A corner counts as inside when it lies on the side the normal points to. For each corner in order it computes the same sign. If the previous corner and the current one are on different sides, the edge between them crosses the plane, and Jolt adds the crossing point: it moves from the previous corner along the edge by the previous corner's signed distance divided by the edge's own component along the normal. If that component is exactly zero the edge runs parallel to the plane, no point is added, and the current corner is treated as being on the same side as the previous one. Then, if the current corner is inside, it is appended. The current corner becomes the previous one and the walk continues.

Clipping against a convex polygon repeats that for each of its edges. Jolt builds each edge's plane from the edge's first corner and a normal equal to the projection direction crossed with the edge vector, which points into the clipping polygon for a counter-clockwise outline. The first edge reads the input polygon, the last edge writes the output, and the passes in between swap between two temporary arrays. If a pass leaves fewer than three corners the output is cleared and the loop stops, because nothing of the polygon lies inside.

## Data contract

In: the polygon to clip (at least two corners for a plane, and for polygon clipping at least three corners in the clipping polygon), plane origin and normal, or the clipping polygon and a projection direction. Out: a new corner list, empty when the polygon lies fully outside. The output keeps the input's winding and order, starting wherever the walk first appends. Corners that lie exactly on the plane count as outside in Jolt's test (strictly less than zero), so they are only kept through the added crossing points.

## Implementation sequence

1. Record the last corner and its signed distance to the plane.
2. For each corner: compute its signed distance and side.
3. If the side changed, solve for the crossing point along the edge and append it (skip when the edge is parallel).
4. Append the corner itself if it is inside.
5. Move on with this corner as the previous one.
6. For a convex clipping polygon, run steps 1 to 5 once per edge, with the inward normal from the projection direction crossed with the edge, swapping two buffers; stop early when fewer than three corners remain.
7. Use the result, for example as contact points between two touching faces after removing points that are not in front of the other face.

## Pitfalls and failure modes

A concave polygon clipped this way can come out as one outline with zero-width "bridges" along the clipping edge where two separate pieces should be; that is fine for area and contact purposes but wrong if the result is drawn with outlines. The clipping region itself must be convex; a concave clipper needs a general method. Getting the winding of the clipping polygon wrong flips every inward normal and clips everything away. Points almost on a plane can flicker between in and out as objects jitter, which can change the number of contact points from frame to frame. Each pass can add one corner per crossing, so keep enough room in fixed-size buffers.

## Performance notes

One pass costs one dot product per corner plus a division per crossing, so clipping an n-corner polygon against an m-sided convex polygon costs about n times m operations, which is small for the box and hull faces physics engines clip. No timings were taken for this card.

## Test vectors

Worked by hand from the steps. A square with corners (0,0), (2,0), (2,2), (0,2) clipped to the half-plane x below 1 (normal pointing towards negative x through (1,0)) gives (0,0), (1,0), (1,2), (0,2): the walk starts with (0,2) as previous, keeps (0,0), adds the crossing (1,0) on the way to (2,0), adds (1,2) on the way back to (0,2) and keeps (0,2). The same square clipped by the counter-clockwise square from (1,1) to (3,3) gives the square from (1,1) to (2,2), four corners. A square lying entirely outside a clipping edge gives an empty list.

## Alternatives

Weiler-Atherton clipping handles concave clipping regions and returns separate pieces, at higher complexity. Greiner-Hormann and Vatti (as in the Clipper library) handle general polygon boolean operations. For axis-aligned rectangles, Liang-Barsky or Cohen-Sutherland clip individual line segments faster. In contact generation, Box2D clips a reference edge against an incident edge in 2D instead of whole polygons.
