---
id: geometry.loop-subdivision
title: Loop subdivision for smooth triangle meshes
summary: Smooth a triangle mesh by splitting every triangle into four and moving each old and new vertex to a fixed weighted average of its neighbours; repeated steps converge to a smooth surface.
domain: geometry
tags:
  - subdivision-surfaces
  - triangle-mesh
  - smoothing
  - level-of-detail
  - mesh-processing
status: draft
diagram:
  file: loop-subdivision.svg
  alt: "Left, top: one triangle with corners a, b, c is split into four by new points on each edge midpoint, forming a central upside-down triangle. Middle: the weights for a new edge point, 3/8 from each end of the edge and 1/8 from each of the two corners opposite it, shown on two triangles sharing the edge. Bottom: an old vertex with n neighbours keeps 1 - n times beta of itself and takes beta from each neighbour, with beta 3/16 for three neighbours and 3/(8n) otherwise, and boundary rules 1/2-1/2 and 1/8-3/4-1/8. Right, the steps."
demo:
  id: loopsub
  animated: true
references:
  - kind: code
    repo: libigl/libigl
    commit: fef4d6da6a192c91eed6b269c3e9c420c495907a
    path: include/igl/loop.cpp
    lines:
      - 37
      - 64
    sha256: c23c5b36e2045141942c4672108cc06e5e5b85b97e09c6af4d3bf4b5cc09e1f1
    licence: MPL-2.0
    note: Edge numbering - walk every face corner, give each undirected edge one new-vertex number (shared with the neighbouring face through the triangle adjacency), and mark both ends of edges with no neighbour as boundary vertices.
  - kind: code
    repo: libigl/libigl
    commit: fef4d6da6a192c91eed6b269c3e9c420c495907a
    path: include/igl/loop.cpp
    lines:
      - 70
      - 100
    sha256: d9634354944683cb8893855dd53de10c229b7649f70508ce27a3530306248cfa
    licence: MPL-2.0
    note: Old vertex rows - boundary vertices keep 3/4 of themselves and 1/8 of the first and last entries of their sorted adjacency list; interior ones use beta = 3/16 for three neighbours, else 3/(8n), and keep 1 - n*beta.
  - kind: code
    repo: libigl/libigl
    commit: fef4d6da6a192c91eed6b269c3e9c420c495907a
    path: include/igl/loop.cpp
    lines:
      - 103
      - 124
    sha256: ac167cb1d5e22f051487e40008714749c3134103347eb108044588d42f704195
    licence: MPL-2.0
    note: New edge vertex rows - a boundary edge gives the midpoint; an interior edge gives 3/8 of each end plus 1/8 of each opposite corner; the rows form a sparse matrix from old to new vertices.
  - kind: code
    repo: libigl/libigl
    commit: fef4d6da6a192c91eed6b269c3e9c420c495907a
    path: include/igl/loop.cpp
    lines:
      - 126
      - 143
    sha256: 84431a56015aab0cf997ca08ed6241b2cb1f023fed787d3d647109e66fbb4ecd
    licence: MPL-2.0
    note: New topology - every face becomes four, three corner triangles and the middle one made of the three edge vertices, keeping the original winding.
  - kind: code
    repo: libigl/libigl
    commit: fef4d6da6a192c91eed6b269c3e9c420c495907a
    path: include/igl/loop.cpp
    lines:
      - 158
      - 167
    sha256: f3d5b744856d6c7ba43380866147d21c5d9e6973ad69650edb329ff89e176d8f
    licence: MPL-2.0
    note: Repeated levels - for each level build the matrix and new faces from the current mesh, then multiply the vertex positions by the matrix.
  - kind: doc
    title: Charles Loop, Smooth Subdivision Surfaces Based on Triangles (master's thesis, University of Utah, 1987)
    url: https://www.microsoft.com/en-us/research/publication/smooth-subdivision-surfaces-based-on-triangles/
  - kind: doc
    title: Matt Fisher, Subdivision surfaces notes (the reference named in the libigl source)
    url: https://graphics.stanford.edu/~mdfisher/subdivision.html
related:
  - geometry.catmull-clark-subdivision
  - geometry.half-edge-mesh
  - geometry.mesh-simplification
  - geometry.chaikin-corner-cutting
  - geometry.vertex-tangent-generation
  - geometry.cluster-lod-dag
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A triangle mesh: vertex positions and triangles as index triples, ideally manifold (each edge shared by at most two triangles). Loop subdivision, from Charles Loop's 1987 thesis, is the standard subdivision scheme for all-triangle meshes, where Catmull-Clark is the usual choice for quad meshes. Games use it offline to make smooth high-detail versions of low-poly cages, to round off procedurally built shapes, and to produce higher levels of detail. The reference is libigl, a C++ geometry library under MPL-2.0; its loop function writes the step as a sparse matrix that maps old positions to new ones.

## Reference mechanism

One step does two things. First the topology: every edge gets one new vertex, and every triangle is replaced by four, one at each corner and one in the middle joining the three new edge vertices. The triangle count goes up four times.

Then the positions, by fixed weights. A new vertex on an interior edge is 3/8 of each end of the edge plus 1/8 of each of the two corners opposite the edge (one in each triangle that shares it). An old vertex with n neighbours is pulled towards them: it keeps 1 minus n times beta of its own position and takes beta from each neighbour. libigl uses beta = 3/16 when n is 3 and 3/(8n) otherwise; the notes it cites present this as the simplest of several possible choices of beta. On the mesh boundary the rules switch to curve rules: a new boundary edge vertex is the plain midpoint, and an old boundary vertex keeps 3/4 of itself and takes 1/8 from each of its two boundary neighbours, so open edges stay put as smooth curves rather than shrinking inwards.

libigl builds all of this as one sparse matrix: one row per new vertex, holding the weights of the old vertices it mixes. Positions for the next level are that matrix times the current positions, so colours, UVs or any other per-vertex values can be pushed through the same matrix. For several levels it rebuilds the matrix from each new mesh and applies it in turn. Repeating the step gives a smoother and smoother mesh. Every new edge vertex in the interior has exactly six neighbours, while old vertices keep the number of neighbours they started with, so vertices with a count other than six (called extraordinary vertices) stay that way at every level and are where the surface is least regular.

## Data contract

In: vertex count and faces F (and positions V for the convenience version), plus the number of levels. Out: new faces NF with four times as many triangles, and either the sparse matrix S (new vertices by old vertices) or the new positions NV = S V. Old vertices keep their indices; edge vertices are numbered after them. Winding is kept.

## Implementation sequence

1. Build triangle adjacency (which triangle is across each edge) and each vertex's neighbour list.
2. Number every undirected edge once; mark vertices on edges with no neighbour as boundary.
3. Write the old-vertex rows: interior ring rule with beta, or the 1/8-3/4-1/8 boundary rule.
4. Write the edge rows: 3/8, 3/8, 1/8, 1/8 for interior edges, 1/2, 1/2 for boundary edges.
5. Write four new faces per old face.
6. Multiply positions (and any other attributes) by the matrix; repeat for more levels.

## Pitfalls and failure modes

The surface shrinks away from the cage: sharp corners round off and a cube becomes a blob inside its corners, so hard edges need crease rules that this version does not have. Each level multiplies triangles by four, so three levels on a 5,000-triangle cage already gives 320,000. Non-manifold edges (three or more faces) break the adjacency assumptions. In libigl the boundary vertex rule uses the first and last entries of the vertex's sorted adjacency list as its boundary neighbours, which relies on that ordering; corners with unusual connectivity can pick the wrong pair. UV seams are split vertices, so subdividing positions and UVs separately can tear textures unless the seam is handled.

## Performance notes

One step is linear in the mesh size: adjacency, a few weights per vertex and a sparse matrix product. The matrix can be reused when only positions change (an animated cage with fixed topology), which makes re-evaluating cheap. Real-time use usually stops after one or two levels or moves to GPU tessellation. No timings were taken for this card.

## Test vectors

Computed with the cited weights. A regular tetrahedron with corners (1, 1, 1), (1, -1, -1), (-1, 1, -1), (-1, -1, 1): every vertex has 3 neighbours, so beta is 3/16 and the corner (1, 1, 1) moves to (0.25, 0.25, 0.25); the new point on the edge between the first two corners is (0.5, 0, 0). An octahedron with corners at plus and minus 1 on each axis (6 vertices, 8 faces) becomes 18 vertices and 32 faces; each corner has 4 neighbours, beta is 3/32, and (1, 0, 0) moves to (0.625, 0, 0); the edge point between (1, 0, 0) and (0, 1, 0) is (0.375, 0.375, 0). A cube split into 12 triangles goes to 26 vertices and 48 faces, then 98 and 192, then 386 and 768.

## Alternatives

Catmull-Clark subdivision for quad-dominant meshes. Butterfly or modified butterfly schemes, which interpolate the original vertices instead of moving them. Plain midpoint splitting with no smoothing, used before displacement mapping. Hardware tessellation with PN triangles or displacement for real-time smoothing. Exact limit-surface evaluation instead of repeated levels.
