---
id: geometry.half-edge-mesh
title: Half-edge mesh with implicit twins in flat arrays
summary: Store a mesh as directed half-edges, two per edge, each knowing the next half-edge round its face, its tail vertex and its face, with the twin found by flipping the index's lowest bit, so walks and local edits take constant time.
domain: geometry
tags:
  - mesh
  - half-edge
  - connectivity
  - topology
  - mesh-editing
status: draft
diagram:
  file: half-edge-mesh.svg
  alt: "Left top, two triangles sharing an edge, vertices v0 to v3. Each edge has two arrows pointing opposite ways: blue ones run round each triangle, violet ones round the outer boundary. Half-edges are numbered 0, 2, 4 in the first triangle, 3, 6, 8 in the second and 1, 5, 7, 9 on the boundary. The shared edge's half-edges 2 and 3 are orange, noted as twins with 3 = 2 XOR 1. Left bottom, the next, vertex and face arrays. Right, the steps of geometry-central's mesh builder."
demo:
  id: halfedge
  animated: true
references:
  - kind: code
    repo: nmwsharp/geometry-central
    commit: d30963c14a74365a5de5501fcf1d231e9152e235
    path: include/geometrycentral/surface/surface_mesh.h
    lines:
      - 251
      - 255
    sha256: 82db0a515254545646bae2d87aff0b2749f8da7929d3adff8c388b3e02b5c86e
    licence: MIT
    note: The five explicit arrays - next half-edge around the face, tail vertex, face, and one half-edge per vertex and per face.
  - kind: code
    repo: nmwsharp/geometry-central
    commit: d30963c14a74365a5de5501fcf1d231e9152e235
    path: include/geometrycentral/surface/surface_mesh.ipp
    lines:
      - 58
      - 60
    sha256: e6475a6764eea18d7114c375410a48942abcdc3e0c8eb2cba30092e43691e872
    licence: MIT
    note: Implicit relations - twin is the index XOR 1, the edge is the index divided by 2, and an edge's first half-edge is twice its index.
  - kind: code
    repo: nmwsharp/geometry-central
    commit: d30963c14a74365a5de5501fcf1d231e9152e235
    path: src/surface/manifold_surface_mesh.cpp
    lines:
      - 84
      - 143
    sha256: ad1223fed669b5c98fdcbb4e768b843d25421ccb54e2ed27db75b84e60971c2f
    licence: MIT
    note: Building from a face list - for each directed edge (tail, tip), look up whether its reverse was already made; if so take the twin of that, otherwise allocate a new pair; then link next pointers around the face.
  - kind: code
    repo: nmwsharp/geometry-central
    commit: d30963c14a74365a5de5501fcf1d231e9152e235
    path: src/surface/manifold_surface_mesh.cpp
    lines:
      - 166
      - 214
    sha256: b78aedc4a7535827f538cfe585c38a10c832a572ea1ca421525e7c4717760279
    licence: MIT
    note: Boundary loops - half-edges left without a face are walked into extra boundary-loop faces stored after the real faces, and each boundary vertex points at its interior boundary half-edge.
  - kind: code
    repo: nmwsharp/geometry-central
    commit: d30963c14a74365a5de5501fcf1d231e9152e235
    path: src/surface/surface_mesh.cpp
    lines:
      - 848
      - 928
    sha256: 3c850d5f3d29e788dd695c3d15cf995acab6152d36a7a806426a7f79a4223497
    licence: MIT
    note: Edge flip - check both faces are triangles and the edge is interior, then rewrite six next pointers, two tail vertices, two faces and the vertex and face anchors that pointed at the moved half-edges.
  - kind: doc
    title: geometry-central documentation, Surface mesh basics
    url: https://geometry-central.net/surface/surface_mesh/basics/
  - kind: doc
    title: geometry-central documentation, Surface mesh internals
    url: https://geometry-central.net/surface/surface_mesh/internals/
related:
  - geometry.delaunay-triangulation
  - geometry.quickhull
  - geometry.mesh-simplification
  - geometry.vertex-tangent-generation
  - geometry.convex-brush-subtraction
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A plain triangle list (three vertex indices per face) is enough to draw a mesh but poor for editing or analysing it: finding the faces around a vertex, the face across an edge, or the boundary means scanning the whole list. Mesh tools such as simplification, subdivision, remeshing, Delaunay edge flipping, convex hull building and level editors need those answers in constant time. A half-edge mesh stores the connections explicitly. Inputs: a list of polygons (each a list of vertex indices, at least three) describing a manifold surface, where every edge has one or two faces and the faces around each vertex form a single fan, possibly with boundary edges.

## Reference mechanism

Every edge is split into two half-edges pointing opposite ways, one belonging to each side. A half-edge knows the vertex it starts from (its tail), the face it borders, the next half-edge going round that face, and its twin, the opposite half-edge on the same edge. Each vertex and face keeps one half-edge as an anchor. From these you can walk anything: next repeatedly goes round a face; twin then next goes round a vertex to the next outgoing half-edge.

geometry-central, an MIT-licensed C++ geometry library, keeps this in flat arrays indexed by number rather than as objects with pointers. Five arrays are stored: next, tail vertex and face per half-edge, and one half-edge per vertex and per face. Its documentation describes the design as being as implicit as possible: the two half-edges of an edge are stored side by side, so the twin of half-edge i is i XOR 1, the edge of half-edge i is i / 2, and edge e's first half-edge is 2e. Nothing has to be kept in sync for those relations because they are arithmetic.

To build from a face list, it walks each face's corners in order. For each directed edge from tail to tip it checks a hash map for the reverse edge (tip to tail). If the reverse already exists, the new half-edge is its twin (index XOR 1); if not, a new pair is allocated and both halves are filled with what is known so far. Then the face, the vertex anchor and the next pointer from the previous corner are set, and the last corner links back to the first. Half-edges still without a face after all faces are added lie on holes in the surface. The library walks each such hole and turns it into a boundary loop: an extra face, stored after all the real faces, whose half-edges are linked by next like any other face. This removes most special cases for boundaries. It also points each boundary vertex at its interior half-edge along the boundary.

Local edits rewrite a handful of entries. The edge flip, which turns the shared edge of two triangles to join the other two corners, checks that the edge is not on the boundary and that both faces are triangles, then reassigns six next pointers, the tail vertices of the two flipped half-edges, the faces of the two half-edges that change sides, and the anchors of any vertex or face that pointed at a moved half-edge. Its documentation explains that deleted elements are only marked (a deleted half-edge has next set to an invalid value), because shifting every later index would be too expensive, so the index space can have holes.

## Data contract

Half-edge arrays: next[h], vertex[h] (tail), face[h]; twin(h) = h ^ 1, edge(h) = h >> 1. Vertex: halfedge[v] (an outgoing half-edge; on the boundary, the interior one along the boundary). Face: halfedge[f] for real faces, then boundary loops at the end of the face range. Invariants: next is a permutation whose cycles are faces; vertex[twin(h)] is the tip of h; every edge has exactly two half-edges.

## Implementation sequence

1. Count vertices and faces; allocate the vertex and face anchor arrays.
2. For each face and each corner, look up the reverse directed edge in a map; reuse its twin or allocate a new pair.
3. Set face, tail vertex and vertex anchor; link next from the previous corner; close the loop at the end of the face.
4. Reject or report duplicate directed edges (two faces using the same edge in the same direction means flipped orientation or a non-manifold edge).
5. Walk the half-edges with no face into boundary loops and fix the anchors of boundary vertices.
6. Write traversal helpers (around a face, around a vertex) and local operations (flip, split, collapse) that update every affected entry.

## Pitfalls and failure modes

Non-manifold input, such as three faces sharing an edge or two fans meeting at one vertex, cannot be represented with a single twin; geometry-central's general SurfaceMesh handles it with explicit sibling lists at extra cost, and its manifold builder asserts instead. Faces with inconsistent winding produce duplicate directed edges. Forgetting to update a vertex or face anchor when an edit moves a half-edge leaves an anchor pointing at a half-edge that no longer touches it, which breaks traversal later and is hard to trace; geometry-central's flip updates those anchors explicitly. Flipping an edge can create a duplicate edge between two vertices that are already joined, which is why its flip has an option to refuse that case. Unused vertex indices in the input (common in files found online, as a comment in the cited constructor warns) must be removed first.

## Performance notes

Memory is about three integers per half-edge (six per edge) plus one per vertex and per face, with twin and edge free. Building needs one hash map lookup per corner. Walking a face or a vertex touches only the elements involved. No timings were taken for this card.

## Test vectors

JavaScript port of the cited construction, run on 15 Dec 2026, for two triangles sharing an edge: faces [0, 1, 2] and [2, 1, 3]. There are five edges, so ten half-edges. Half-edges 0, 2 and 4 are 0 to 1, 1 to 2 and 2 to 0 of face 0. Half-edge 3, the twin of 2, is 2 to 1 and starts face 1, followed by 6 (1 to 3) and 8 (3 to 2). The four remaining half-edges, 1, 5, 9 and 7 (1 to 0, 0 to 2, 2 to 3 and 3 to 1), form one boundary loop, stored as face 2. The full next array is [2, 5, 4, 6, 0, 9, 8, 1, 3, 7], the vertex anchors are [0, 6, 4, 8], and going round vertex 1 with twin then next visits half-edges 6, 1 and 2, reaching vertices 3, 0 and 2.

## Alternatives

Indexed face lists with a separate adjacency table built on demand, enough for read-only queries. Corner tables, which store per triangle corner the opposite corner and suit triangle-only meshes. Winged-edge and quad-edge structures, older designs that keep more links per edge. Radial-edge structures such as Blender's BMesh, which allow non-manifold geometry. Delaunator's half-edge arrays, a triangle-only variant where the next half-edge is found by index arithmetic instead of a stored next array.
