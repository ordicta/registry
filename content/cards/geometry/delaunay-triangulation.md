---
id: geometry.delaunay-triangulation
title: Delaunay triangulation
summary: Connect scattered 2D points into well-shaped triangles so that no point lies inside the circle through any triangle's corners, which avoids thin slivers; built here by Delaunator's radial sweep with edge flips.
domain: geometry
tags:
  - delaunay
  - triangulation
  - voronoi
  - sweep-hull
  - procedural-maps
status: draft
diagram:
  file: delaunay-triangulation.svg
  alt: "Scattered points are joined into triangles. Two triangles have their circumcircles drawn, the circle through all three corners, and no other point lies inside either, which is the Delaunay rule. An inset shows an edge flip: two triangles sharing an edge where one far corner falls inside the other's circle, and the same four points after the shared edge is swapped to the other diagonal. A side panel gives Delaunator's order: a seed triangle near the middle, points sorted by distance from its circumcentre, each joined to the hull edges it can see, then edge flips."
demo:
  id: delaunay
  animated: true
references:
  - kind: code
    repo: mapbox/delaunator
    commit: 74849d00b0de00c71219e33b634695d6c8b1383a
    path: index.js
    lines:
      - 109
      - 190
    sha256: 80d064ed993e217f2ada346fb7748b50a8f658d9fbcedb2ce48e494e56e732e9
    licence: ISC
    note: Seeding. Take the point nearest the centre of the bounding box, its nearest neighbour, and the third point that gives the smallest circumcircle; if none exists the points are collinear and only a hull is returned. The seed is made counter-clockwise; points sort by distance from its circumcentre.
  - kind: code
    repo: mapbox/delaunator
    commit: 74849d00b0de00c71219e33b634695d6c8b1383a
    path: index.js
    lines:
      - 213
      - 282
    sha256: 37fef8624a1067ae8f88310e6ed6ac7e41c2aedaa990334f0ff63c98b642435d
    licence: ISC
    note: The sweep. For each point in sorted order, skip near-duplicates, find a visible hull edge through an angular hash, add a triangle, then walk forward and backward along the hull adding triangles while edges stay visible, legalising each, and update the hull links.
  - kind: code
    repo: mapbox/delaunator
    commit: 74849d00b0de00c71219e33b634695d6c8b1383a
    path: index.js
    lines:
      - 312
      - 395
    sha256: 3442c5de4aa01ca8d8eaf6142a187b860e6d08593a6251c46e3523db42c16cf9
    licence: ISC
    note: Legalising. If the point across an edge is inside the circumcircle, flip the shared edge to the other diagonal, relink the half-edges, and keep checking the affected edges with a fixed-size stack instead of recursion.
  - kind: code
    repo: mapbox/delaunator
    commit: 74849d00b0de00c71219e33b634695d6c8b1383a
    path: index.js
    lines:
      - 473
      - 488
    sha256: 300aae9beb0aed40992c740b6a7e0cbbb2949e6e84b7876928b204cd0be4c364
    licence: ISC
    note: The in-circle test as a 3 by 3 determinant of coordinates relative to the tested point.
  - kind: doc
    title: Sinclair, S-hull, a fast radial sweep-hull routine for Delaunay triangulation (arXiv 1604.01428)
    url: https://arxiv.org/abs/1604.01428
  - kind: doc
    title: Delaunator guide to data structures (half-edges, triangles, Voronoi)
    url: https://mapbox.github.io/delaunator/
  - kind: doc
    title: Delaunator README (API, example, papers, robustness)
    url: https://github.com/mapbox/delaunator
related:
  - procedural.poisson-disk-sampling
  - procedural.worley-noise
  - geometry.mesh-simplification
  - ai.navmesh-building
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A set of 2D points as a flat array of x and y values. The points are fixed for one build; Delaunator builds the whole triangulation at once; its update() rebuilds it after coordinates are changed in place, which the README suggests for relaxation loops such as Lloyd's algorithm, but it has no call for adding one point later. Typical game uses: map generation from scattered points (regions, rivers, roads), terrain meshes from sample points, and navigation or cover graphs.

## Reference mechanism

A triangulation is Delaunay when the circle through each triangle's three corners contains no other point. This tends to avoid long thin triangles, and its dual is the Voronoi diagram: joining the circumcentres of neighbouring triangles gives the borders of the regions closest to each point.

Delaunator follows the sweep-hull idea of Sinclair's S-hull paper (its README also credits two other sweep-line papers). It picks a seed triangle near the middle of the points: the point closest to the bounding-box centre, the point closest to that, and the third point that makes the smallest circumcircle with them. All other points are sorted by distance from that circle's centre, so each new point lies outside the triangles built so far. For each point it finds a hull edge it can see, using a hash of hull points by angle around the centre, adds a triangle on that edge, and walks along the hull both ways adding triangles while the hull edges stay visible. After each new triangle, legalise checks the edge across from the new point: if the far point of the neighbouring triangle lies inside the circumcircle, the shared edge is flipped to the other diagonal and the two new outer edges are checked again. The in-circle test is a determinant; orientation tests use the robust-predicates package (a port of Shewchuk's robust geometric predicates), which the README credits for valid output on highly degenerate input. The output is a triangles array (three point indices per triangle, counter-clockwise when y points down), a halfedges array giving the opposite half-edge in the neighbouring triangle or -1 on the hull, and the hull as a list of point indices.

## Data contract

In: coordinates [x0, y0, x1, y1, ...]. Out: triangles (Uint32Array, 3 per triangle), halfedges (Int32Array, -1 on the convex hull), hull (Uint32Array). Half-edge e belongs to triangle floor(e / 3); the next half-edge in the same triangle is e - e % 3 + (e + 1) % 3.

## Implementation sequence

1. Pick the seed triangle and sort the other points by distance from its circumcentre.
2. Keep the hull as a linked loop of points with an angular hash for fast lookup.
3. For each point, find a visible hull edge, add triangles to every visible edge, and remove covered hull points.
4. After each added triangle, flip edges until the empty-circle rule holds around the new point.
5. Store triangles as flat index arrays with half-edge links rather than objects.
6. Derive the Voronoi diagram from circumcentres when needed, and handle the -1 hull links.

## Pitfalls and failure modes

Duplicate or nearly duplicate points are skipped, so some input points may not appear in any triangle. All-collinear input gives no triangles, only a hull. Four or more points on one circle have more than one valid answer, so tiny coordinate changes can switch diagonals. Plain floating-point orientation tests fail on nearly collinear points; Delaunator relies on robust predicates for that. The legalise stack has a fixed size of 512; the code notes this cap is only reached on extremely degenerate input. A Delaunay triangulation does not keep required edges such as walls or coastlines; that needs a constrained triangulation.

## Performance notes

The S-hull paper presents the method as O(n log n) and reports it running in about half the time of q-hull for 2D Delaunay on random point sets. Delaunator works in typed arrays with no per-triangle objects, which keeps memory compact. No measurements were taken for this card.

## Test vectors

From the Delaunator README, checked by running the library at the cited commit: points (377, 479), (453, 434), (326, 387), (444, 359), (511, 389), (586, 429), (470, 315), (622, 493), (627, 367), (570, 314) give triangles 4,3,1, 4,6,3, 1,5,4, 4,9,6, 2,0,1, 1,7,5, 5,9,4, 6,2,3, 3,2,1, 5,8,9, 0,7,1, 5,7,8 and hull 0, 7, 8, 9, 6, 2. A unit square (0,0), (1,0), (1,1), (0,1) gives 2 triangles, 0,2,1 and 0,3,2, with halfedges 5,-1,-1,-1,-1,0. Three collinear points (0,0), (1,1), (2,2) give no triangles and hull 0, 1, 2.

## Alternatives

Bowyer-Watson incremental insertion, which is simpler to write and supports adding points later. Constrained Delaunay (for example the poly2tri or CDT libraries) when edges must be kept. Fortune's sweep for building the Voronoi diagram directly. A regular grid with jitter, when evenly spaced points are enough.
