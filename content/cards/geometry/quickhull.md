---
id: geometry.quickhull
title: Quickhull convex hulls
summary: Wrap a set of 3D points in the smallest convex shell. Start from a tetrahedron, repeatedly add the point furthest outside a face, delete the faces it can see, and fan new faces from the horizon to it.
domain: geometry
tags:
  - convex-hull
  - quickhull
  - collision-shapes
  - half-edge
  - computational-geometry
status: draft
diagram:
  file: quickhull.svg
  alt: "Left, a 2D cloud of points and a hull edge from a to b. The point p furthest beyond that edge is marked; the triangle a, p, b is shaded, the points inside it are dim because they are discarded, and the points beyond the new edges a-p and p-b stay bright. Right, the same step in 3D as a list: take a face's furthest outside point as the eye, find the faces it sees, walk their border to get the horizon, fan new faces from the horizon to the eye, merge nearly flat neighbours, and reassign the freed points."
demo:
  id: quickhull
  animated: true
references:
  - kind: code
    repo: mauriciopoppe/quickhull3d
    commit: bef4fb45e42ab510c596a9b4ce3b33e020e13c6b
    path: src/QuickHull.ts
    lines:
      - 287
      - 385
    sha256: 163be5ec7cf374fffb1f41252c92a8415d1028382ce1e2bea98db23b75b63480
    licence: MIT
    note: computeTetrahedronExtremes. Tolerance = 3 x machine epsilon x the sum of the largest absolute coordinates; first two points are the extremes on the widest axis, then the point furthest from that line, then furthest from that plane.
  - kind: code
    repo: mauriciopoppe/quickhull3d
    commit: bef4fb45e42ab510c596a9b4ce3b33e020e13c6b
    path: src/QuickHull.ts
    lines:
      - 524
      - 538
    sha256: 7d6b4f5db5142c1d90b29a84f720e19cb46a6ef037e6db8f58ca2a172d4aeaad
    licence: MIT
    note: nextVertexToAdd. Take the first face that still has outside points and return the one furthest above its plane (the eye point); none left means the hull is done.
  - kind: code
    repo: mauriciopoppe/quickhull3d
    commit: bef4fb45e42ab510c596a9b4ce3b33e020e13c6b
    path: src/QuickHull.ts
    lines:
      - 551
      - 589
    sha256: 5c562ec921ebc86c49e7c71b075d62c36a35812dd1ac146750ef609e7dd64061
    licence: MIT
    note: computeHorizon. Depth-first walk from the eye's face; each visited face is deleted and its points freed; a neighbour that also sees the eye (distance above tolerance) is walked, otherwise the shared edge joins the horizon, in order.
  - kind: code
    repo: mauriciopoppe/quickhull3d
    commit: bef4fb45e42ab510c596a9b4ce3b33e020e13c6b
    path: src/QuickHull.ts
    lines:
      - 629
      - 646
    sha256: be62d5eafe2230b45c27301cde6fb6df7e4c8fad5c148bf425183787232b888f
    licence: MIT
    note: addNewFaces. One triangle per horizon edge with the eye point, each side edge linked to its neighbour's, closing the loop at the end.
  - kind: code
    repo: mauriciopoppe/quickhull3d
    commit: bef4fb45e42ab510c596a9b4ce3b33e020e13c6b
    path: src/QuickHull.ts
    lines:
      - 697
      - 765
    sha256: 3a645ba88683c4a2a49aa4796d99b6ad75add45c5da4461b57eaede435b2a06e
    licence: MIT
    note: doAdjacentMerge. Merge a new face with a neighbour when the neighbour's centroid is not clearly below its plane (within tolerance), judged against the larger face first; otherwise mark it non-convex for a second pass.
  - kind: code
    repo: mauriciopoppe/quickhull3d
    commit: bef4fb45e42ab510c596a9b4ce3b33e020e13c6b
    path: src/QuickHull.ts
    lines:
      - 785
      - 833
    sha256: 083fe43df295bc7322bab95e02d777985b7d6f4fe8edb829eea8bb2ac70f2ce8
    licence: MIT
    note: addVertexToHull. One iteration - remove the eye from its face, compute the horizon, add the new faces, run the two merge passes, then hand the freed points to the new faces.
  - kind: code
    repo: mauriciopoppe/quickhull3d
    commit: bef4fb45e42ab510c596a9b4ce3b33e020e13c6b
    path: src/QuickHull.ts
    lines:
      - 197
      - 223
    sha256: ebedf3e106e845f46341e5856e025b376d82127e3edf99ef40fbc863bf8d65ec
    licence: MIT
    note: resolveUnclaimedPoints. Each freed point goes to the new face it is furthest above (more than the tolerance), stopping early past 1000 x tolerance; points below every new face are inside and dropped.
  - kind: code
    repo: erincatto/box2d
    commit: 1b7aa84014e40caeb90cd80523d08f1473a2ebbc
    path: src/hull.c
    lines:
      - 13
      - 81
    sha256: 0b2e7c9921eb5d259c6d0fbc01b7c118086883fe55771b2a2182f48410b234bf
    licence: MIT
    note: b2RecurseHull, the 2D version. Keep the points right of edge p1-p2, take the furthest; if it is closer than 2 x linear slop the edge is final; otherwise recurse on p1-best and best-p2 and stitch the results.
  - kind: doc
    title: Barber, Dobkin and Huhdanpaa, The Quickhull Algorithm for Convex Hulls (ACM TOMS, 1996)
    url: https://doi.org/10.1145/235815.235821
  - kind: doc
    title: Gregorius, Physics for Game Programmers - QuickHull (GDC 2014)
    url: https://archive.org/details/GDC2014Gregorius
  - kind: doc
    title: Lloyd, QuickHull3D - A Robust 3D Convex Hull Algorithm in Java
    url: https://www.cs.ubc.ca/~lloyd/java/quickhull3d.html
related:
  - geometry.delaunay-triangulation
  - physics.gjk-closest-point
  - physics.separating-axis-test
  - geometry.bvh-build-traverse
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A list of 3D points, for example the vertices of a mesh that needs a convex collision shape. At least four points that do not all lie in one plane (quickhull3d falls back to a 2D hull when they do). Floating-point coordinates; the tolerance is derived from their size. The output is a list of faces, each a list of point indices in counter-clockwise order seen from outside, optionally split into triangles.

## Reference mechanism

Quickhull, from Barber, Dobkin and Huhdanpaa's paper, grows a hull by always adding the point furthest outside it. quickhull3d is a TypeScript port of John Lloyd's Java QuickHull3D and its README credits Dirk Gregorius's GDC 2014 talk as further material.

`computeTetrahedronExtremes` finds the smallest and largest point on each axis, sets the tolerance to 3 times machine epsilon times the sum, over the axes, of the largest absolute coordinate, and picks four starting points: the two extremes on the widest axis, the point furthest from the line joining them, and the point furthest from the plane of those three. These make the first tetrahedron. Every other point is given to the face it is furthest above; each face keeps its own list of outside points.

Each iteration (`addVertexToHull`) takes, via `nextVertexToAdd`, the first face that still has outside points and its furthest point, the eye. `computeHorizon` walks depth-first from the eye's face across shared edges: every face it enters is marked deleted and its outside points are set aside, and when the eye is not more than the tolerance above a neighbour's plane that neighbour is not entered and the shared edge is added to the horizon, so the horizon comes out as a closed loop in order. `addNewFaces` builds one triangle per horizon edge with the eye and links the triangles to each other and to the faces beyond the horizon. `doAdjacentMerge` then merges new faces with neighbours whose centroid is not clearly below their plane, judged first against the larger of the two faces, with a second pass for faces marked non-convex; this keeps flat regions as single polygons and avoids slivers. Finally `resolveUnclaimedPoints` gives each set-aside point to the new face it is furthest above, or drops it if it is inside.

Box2D's `b2RecurseHull` shows the same idea in 2D for polygon shapes: for an edge p1 to p2, keep the points on its right, find the furthest, stop if it is within twice the linear slop, and otherwise recurse on the two new edges.

## Data contract

In: n points as [x, y, z]. Working data: half-edge mesh of faces (each with normal, offset, centroid, area and a mark of visible, non-convex or deleted), a linked list of outside points per face, a list of freed points. Out: faces as arrays of point indices, counter-clockwise from outside; quickhull3d triangulates them unless asked not to. Points that end up inside are not in the output.

## Implementation sequence

1. Find axis extremes and compute the tolerance.
2. Build the starting tetrahedron with outward-facing faces.
3. Assign every other point to the face it is furthest above; drop points inside.
4. While some face has outside points: take its furthest point as the eye.
5. Walk from that face to find all faces the eye sees; collect the horizon edges in order and free their points.
6. Make one face per horizon edge with the eye; link neighbours.
7. Merge new faces with neighbours that are not clearly convex.
8. Reassign the freed points to the new faces.
9. Read out the faces; triangulate if needed.

## Pitfalls and failure modes

Without a tolerance, nearly coplanar points produce thin, badly shaped faces and can break the mesh links; the merge step is there to avoid that. A tolerance that is too large removes real detail. All points on one plane, or fewer than four points, has no 3D hull; quickhull3d detects the flat case and builds a 2D hull instead. Points that coincide or sit very close together waste iterations; Box2D welds points closer than half the linear slop before building, and quickhull3d throws if a merge loop exceeds the face's vertex count. Hulls with many vertices make collision tests slower; Box2D caps its polygon hulls at 8 points.

## Performance notes

The quickhull3d README describes it as O(n log n). Each point is tested against the faces of the current hull a few times, and the work per iteration is proportional to the number of visible faces. Box2D limits polygon hulls to B2_MAX_POLYGON_VERTICES (8 at this commit). No timings were taken for this card.

## Test vectors

From quickhull3d 3.1.2 from npm (the version in the pinned commit's package.json), run on 14 Dec 2026. The 8 corners of a unit cube plus two interior points (0.5, 0.5, 0.5) and (0.2, 0.7, 0.4): 12 triangles using all 8 corners, or 6 quadrilateral faces with skipTriangulation. Tetrahedron (0,0,0), (1,0,0), (0,1,0), (0,0,1) plus the interior point (0.1, 0.1, 0.1): 4 faces, [[0,2,1],[3,0,1],[3,1,2],[3,2,0]]. 200 points on a unit sphere (seeded): 396 triangles on all 200 points, matching F = 2V - 4 for a closed triangulated convex shape. From a port of Box2D's 2D quickhull with slop 0.005: points (0,0), (2,0), (2,1), (0,1), (1,0.5), (1,0.002), (1.5,1.2) give hull (0,0), (2,0), (2,1), (1.5,1.2), (0,1); the point 0.002 from the bottom edge is dropped by the slop.

## Alternatives

Incremental hulls that add points in input order rather than furthest first. Gift wrapping and Graham scan or monotone chain in 2D (quickhull3d uses a monotone chain for its flat case). Convex decomposition (several hulls for a concave mesh). GJK and SAT work directly on the hull this produces (see the GJK and separating axis test cards).
