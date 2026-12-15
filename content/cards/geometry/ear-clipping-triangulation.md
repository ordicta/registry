---
id: geometry.ear-clipping-triangulation
title: Ear clipping polygon triangulation
summary: Turn a flat polygon outline, holes included, into triangles by repeatedly cutting off a corner whose triangle has nothing else inside it. Holes are first joined to the outline by a bridge so everything is one loop.
domain: geometry
tags:
  - triangulation
  - polygons
  - ear-clipping
  - holes
  - earcut
status: draft
diagram:
  file: ear-clipping-triangulation.svg
  alt: "Left, a seven-sided polygon with a square hole. A dashed purple line joins the hole's leftmost corner to the outer edge, making one ring. One corner is shaded blue as an ear: its corner is convex and no other vertex lies inside the triangle. Another corner is marked orange as rejected because it bends inwards (reflex). Right, the steps of mapbox/earcut: link the ring as a doubly linked list, bridge holes from their leftmost point, then walk the ring testing corners, cutting off each ear as a triangle, until three vertices are left."
demo:
  id: earclip
  animated: true
references:
  - kind: code
    repo: mapbox/earcut
    commit: 934e54d8bed85387330b7acaa5d2f5ba30a460a3
    path: src/earcut.js
    lines:
      - 40
      - 81
    sha256: e3b0fdefd4b59a750a088f25bc3f4957caa5d3fe5775607ea6435fb7940bb4d0
    licence: ISC
    note: earcut entry point. Builds the outer ring as a linked list, merges holes, and for inputs over 80 coordinates pairs computes a bounding box used to hash points along a z-order curve; then clips the ring and any halves left on the split stack.
  - kind: code
    repo: mapbox/earcut
    commit: 934e54d8bed85387330b7acaa5d2f5ba30a460a3
    path: src/earcut.js
    lines:
      - 133
      - 180
    sha256: 52903ae0f88467b96812a882129e58b1a4792dbc70e846d3a7889adc97124e7c
    licence: ISC
    note: earcutLinked, the main loop. A corner with area < 0 that passes isEar (or isEarHashed) is emitted as a triangle and unlinked. After a full lap with no ear it filters collinear points, then cures local self-intersections once, then splits the polygon along a diagonal.
  - kind: code
    repo: mapbox/earcut
    commit: 934e54d8bed85387330b7acaa5d2f5ba30a460a3
    path: src/earcut.js
    lines:
      - 195
      - 212
    sha256: 8d6541c5d756c899927555616a25a5f1c0dddcac9ddebb30bc0c94cd30ac7b06
    licence: ISC
    note: isEar. Bounding box of the candidate triangle, then every other vertex is tested with pointInTriangle; only reflex vertices (area >= 0) can block an ear.
  - kind: code
    repo: mapbox/earcut
    commit: 934e54d8bed85387330b7acaa5d2f5ba30a460a3
    path: src/earcut.js
    lines:
      - 215
      - 239
    sha256: 259ac43a7d8075a44092c12e7436586bac958755a5e4fe61a5c1f317df8b2a76
    licence: ISC
    note: isEarHashed. The same test, but only over vertices whose z-order value lies within the triangle bounding box range, walking down and up the z-ordered list.
  - kind: code
    repo: mapbox/earcut
    commit: 934e54d8bed85387330b7acaa5d2f5ba30a460a3
    path: src/earcut.js
    lines:
      - 298
      - 326
    sha256: 0b879f0ed5a0e3c009ee0343d040a142e1bc98dcc4b6c216e78dce4414194115
    licence: ISC
    note: eliminateHoles. Each hole ring is built in the opposite winding, its leftmost point queued, holes sorted left to right and merged into the outer ring one by one.
  - kind: code
    repo: mapbox/earcut
    commit: 934e54d8bed85387330b7acaa5d2f5ba30a460a3
    path: src/earcut.js
    lines:
      - 452
      - 527
    sha256: 345732e515c44338d1aa50230df2e160b802590578c2357d5db315278b52ce0b
    licence: ISC
    note: findHoleBridge. A ray left from the hole leftmost point finds the nearest crossing outer edge; of the vertices inside the triangle (hole point, crossing, candidate) the one at the smallest angle to the ray that is locally inside wins. Blocks of 16 edges are skipped by bounding box.
  - kind: code
    repo: mapbox/earcut
    commit: 934e54d8bed85387330b7acaa5d2f5ba30a460a3
    path: src/earcut.js
    lines:
      - 657
      - 661
    sha256: c0297e845275b21a8154ead0f83a60249c060cb94b1b5085981aad5f63184b14
    licence: ISC
    note: pointInTriangle, three cross-product sign tests (inclusive of the edges).
  - kind: code
    repo: mapbox/earcut
    commit: 934e54d8bed85387330b7acaa5d2f5ba30a460a3
    path: src/earcut.js
    lines:
      - 674
      - 676
    sha256: c1f4c3ecbf0b9245a9d0df861c16840d42bec35f22f8b683767f30713bd51e1d
    licence: ISC
    note: area, the signed area of a corner, used for convex or reflex tests.
  - kind: doc
    title: Eberly, Triangulation by Ear Clipping (Geometric Tools)
    url: https://www.geometrictools.com/Documentation/TriangulationByEarClipping.pdf
  - kind: doc
    title: "Held, FIST: Fast Industrial-Strength Triangulation of Polygons"
    url: https://www.cosy.sbg.ac.at/~held/projects/triang/triang.html
  - kind: doc
    title: earcut README (algorithm, robustness, performance)
    url: https://github.com/mapbox/earcut/blob/934e54d8bed85387330b7acaa5d2f5ba30a460a3/README.md
related:
  - geometry.delaunay-triangulation
  - procedural.marching-squares
  - geometry.quickhull
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The input outline's vertex order and coordinates. Triangulation returns indices into it."
  - "Mesh data elsewhere. The output is a new index list."
---

## Inputs and assumptions

A flat array of 2D points: the outer outline first, then any holes, plus the index where each hole starts. The earcut README says the input is assumed to be a valid polygon: rings that do not cross themselves or each other, holes inside the outer ring, and no duplicate or zero-length edges. On input that breaks these rules the result can be noticeably wrong (overlapping triangles, gaps or triangles outside the shape).

## Reference mechanism

An ear is a triangle made from three neighbouring corners where the middle corner is convex (it points outwards) and no other vertex of the polygon lies inside the triangle. Eberly's notes state that any polygon with four or more sides has at least two ears that do not overlap, and that a triangulation of a simple polygon with n vertices always has n - 2 triangles. So cutting off one ear at a time always finishes. Done naively this is O(n^3); with a linked list and only testing reflex (inward-pointing) vertices for containment it is O(n^2).

earcut stores the outline as a circular doubly linked list, so a corner can be removed in constant time. `earcutLinked` walks the ring. If a corner is convex (signed `area` below zero in earcut's convention) and `isEar` finds no reflex vertex inside its triangle, the triangle is written out and the corner is unlinked. A fully convex ring skips the inside test altogether. If the walk goes all the way round without finding an ear, earcut removes collinear or repeated points, then once tries to cure small local self-intersections, and as a last resort splits the polygon along a valid diagonal and triangulates both halves. For inputs above 80 coordinate pairs, vertices are hashed along a z-order curve and `isEarHashed` only checks vertices whose z-order value falls inside the candidate triangle's bounding box.

Holes are joined to the outline first so everything becomes one ring. `eliminateHoles` takes each hole's leftmost point and handles holes from left to right. `findHoleBridge` casts a ray to the left from that point and finds the nearest outer edge it crosses; the end of that edge with the smaller x is the first candidate. Any vertex inside the triangle formed by the hole point, the crossing point and the candidate could block the view, so the one at the smallest angle to the ray that is locally inside wins. The bridge vertices are duplicated so the ring runs out along the bridge, round the hole and back. Eberly describes the same idea with a ray to the right from the hole's rightmost vertex.

## Data contract

In: `data` (flat coordinates), `holeIndices` (vertex index where each hole starts, or none), `dim` (coordinates per vertex, default 2). Out: a flat list of vertex indices, three per triangle, pointing into the input. For a valid polygon with n vertices and h holes there are n + 2h - 2 triangles. earcut also exports `deviation`, which compares the triangles' total area with the polygon's area (0 means exact), and `flatten` for nested arrays.

## Implementation sequence

1. Build the outer ring as a circular linked list in a fixed winding; drop a repeated closing point.
2. For each hole, build its ring in the opposite winding and find its leftmost point; sort holes by x.
3. Bridge each hole into the outer ring (ray to the left, nearest crossing, best visible vertex) and duplicate the two bridge vertices.
4. For large inputs, compute z-order values for fast lookups.
5. Walk the ring: a convex corner with no reflex vertex inside its triangle is emitted and unlinked; continue from the next corner.
6. After a full lap with no ear, remove collinear points; then cure local self-intersections; then split along a diagonal.
7. Stop when three corners are left.

## Pitfalls and failure modes

The sign of `area` depends on winding; if the outline and holes are not put into the expected opposite windings, every corner looks reflex and nothing is clipped. Duplicate points, zero-length edges and self-crossing rings break the inside test (README). The output is not conforming: a vertex can sit in the middle of another triangle's edge (a T-junction), which is harmless for drawing but can break navmesh or physics use (README). Ear clipping favours speed over triangle shape, so long thin slivers are common; the README offers an optional `refine` step to Delaunay quality. Without hashing, very large polygons approach the O(n^2) cost.

## Performance notes

The earcut README reports triangulating 119,680 real-world map polygons (1.9 million vertices) in about 445 ms on a MacBook Pro M1 Pro (2021), with optional Delaunay refinement taking about 168 ms more. Eberly gives O(n^2) for the careful version of the algorithm. No timings were taken for this card.

## Test vectors

From earcut at the pinned commit, run in Node on 14 Dec 2026. `earcut([10,0, 0,50, 60,60, 70,10])` returns `[1,0,3, 1,3,2]`, as in the README. A 100 x 100 square with a 60 x 60 square hole (`holeIndices [4]`) gives 8 triangles (8 vertices + 2 - 2) with deviation 0. A six-vertex L shape `[0,0, 60,0, 60,20, 20,20, 20,60, 0,60]` gives `[4,5,0, 0,1,2, 0,2,3, 0,3,4]`, deviation 0. The demo's port (no hashing, classic bridge) returns the same `[1,0,3, 1,3,2]` for the four-point shape and 19 triangles for each of its 19-vertex, one-hole shapes.

## Alternatives

Monotone decomposition, O(n log n), and Seidel's randomised method, O(n log* n), both mentioned by Eberly. Constrained Delaunay triangulation (see geometry.delaunay-triangulation) for better-shaped triangles. A full tessellator such as libtess.js, which the earcut README recommends when correctness on bad data matters (slower and larger). For drawing only, stencil-based filling on the GPU avoids triangulating at all.
