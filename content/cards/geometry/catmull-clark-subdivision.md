---
id: geometry.catmull-clark-subdivision
title: Catmull-Clark subdivision
summary: Smooth a coarse quad mesh by splitting every face into quads and placing the new points with fixed weights of their neighbours; repeated, the mesh converges on a smooth surface that follows the cage.
domain: geometry
tags:
  - subdivision-surfaces
  - catmull-clark
  - quad-mesh
  - creases
  - modelling
status: draft
diagram:
  file: catmull-clark-subdivision.svg
  alt: "Left, a patch of a quad mesh seen from above with one interior vertex of valence 4. Its four faces each get a face point at their average (squares). Each edge gets an edge point: a quarter of each end vertex plus a quarter of each neighbouring face point (diamonds). The old vertex moves to (n - 2) / n of itself plus 1 / n squared of each edge neighbour and each face point (ring). Lines join the new points into four smaller quads per old quad. Right, the weights OpenSubdiv uses and the sharp crease case."
demo:
  id: catmark
  animated: true
references:
  - kind: code
    repo: PixarAnimationStudios/OpenSubdiv
    commit: 86b1a462e50e25017c6e5b23fada23d42d644d62
    path: opensubdiv/sdc/catmarkScheme.h
    lines:
      - 30
      - 36
    sha256: aa99ed35214c3e2654cbe1346084bd9fe58fac6c43c5c9e103b6c9f62737c768
    licence: NOASSERTION
    note: Scheme traits - Catmark splits every face into quads, and its regular case is a quad face with vertices of valence 4.
  - kind: code
    repo: PixarAnimationStudios/OpenSubdiv
    commit: 86b1a462e50e25017c6e5b23fada23d42d644d62
    path: opensubdiv/sdc/scheme.h
    lines:
      - 333
      - 342
    sha256: b96422f3882a5426dc0da198a04df5fadc22cbfa5ff36045526ce3b60dc7ee9a
    licence: NOASSERTION
    note: Face-vertex mask - the new point in each face is the plain average of the face's vertices (weight 1/n each), shared by all schemes.
  - kind: code
    repo: PixarAnimationStudios/OpenSubdiv
    commit: 86b1a462e50e25017c6e5b23fada23d42d644d62
    path: opensubdiv/sdc/catmarkScheme.h
    lines:
      - 90
      - 100
    sha256: 16e60ff26951e4306abd7c3dafa719629d897fbe0715c7e91efdc8329ef03b05
    licence: NOASSERTION
    note: Smooth edge-vertex mask - 1/4 for each end of the edge and 1/4 for each of the two neighbouring face points; for an edge with a different number of faces the face weight is 1/2 divided by that number.
  - kind: code
    repo: PixarAnimationStudios/OpenSubdiv
    commit: 86b1a462e50e25017c6e5b23fada23d42d644d62
    path: opensubdiv/sdc/catmarkScheme.h
    lines:
      - 167
      - 181
    sha256: 0f8b9c1742f206b4ba78df0ac6a814b397f9f03c746eeefa655748ba292fa10c
    licence: NOASSERTION
    note: Smooth vertex-vertex mask - with valence n, the old position keeps (n - 2) / n, and each neighbour across an edge and each surrounding face point gets 1 / n^2.
  - kind: code
    repo: PixarAnimationStudios/OpenSubdiv
    commit: 86b1a462e50e25017c6e5b23fada23d42d644d62
    path: opensubdiv/sdc/catmarkScheme.h
    lines:
      - 142
      - 150
    sha256: 79358d8938cc1c1d72f863415cb84af3dbb98aee889147f45fd7e01cc223e0bd
    licence: NOASSERTION
    note: Crease vertex-vertex mask - a vertex on a sharp crease keeps 3/4 of itself and takes 1/8 from each of its two crease neighbours, ignoring the rest, so the crease behaves like a curve.
  - kind: doc
    title: OpenSubdiv documentation, Subdivision Surfaces (subdivision_surfaces.rst at the pinned commit)
    url: https://github.com/PixarAnimationStudios/OpenSubdiv/blob/86b1a462e50e25017c6e5b23fada23d42d644d62/documentation/subdivision_surfaces.rst
  - kind: doc
    title: OpenSubdiv documentation, Osd overview (stencil tables and evaluation back ends, at the pinned commit)
    url: https://github.com/PixarAnimationStudios/OpenSubdiv/blob/86b1a462e50e25017c6e5b23fada23d42d644d62/documentation/osd_overview.rst
related:
  - geometry.half-edge-mesh
  - geometry.mesh-simplification
  - geometry.vertex-tangent-generation
  - geometry.cluster-lod-dag
  - animation.catmull-rom-splines
  - geometry.irregular-quad-grid
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Artists often model characters and props as a coarse "cage" of quads and let the renderer or tool produce the smooth surface. Subdivision does that: each pass splits every face into smaller quads and moves all points according to fixed weights of their neighbours, and after a few passes the mesh is visibly smooth. Catmull-Clark is the most used scheme for quad meshes (film, sculpting tools, many game asset pipelines, and runtime tessellation in some engines). Inputs: a mesh with connectivity (which vertices form each face, which faces share each edge), positions, and optionally sharpness tags on edges and vertices. It assumes a manifold mesh: each edge has one or two faces. Faces can have any number of sides; after one pass all faces are quads.

## Reference mechanism

OpenSubdiv, Pixar's open-source library, separates the topology work from the weights; its Sdc layer defines a "mask" (a set of weights) for each kind of new point. For Catmull-Clark, called Catmark in the code:

- Face point: the average of the face's vertices.
- Edge point on a smooth interior edge: a quarter of each end vertex plus a quarter of each of the two neighbouring face points. On a sharp crease or a boundary it is simply the midpoint.
- Vertex point for a smooth vertex shared by n faces (its valence): (n - 2) / n of the old position, plus 1 / n^2 times each neighbouring vertex across an edge, plus 1 / n^2 times each surrounding face point. For n = 4 this is 1/2, 1/16 and 1/16.
- Crease vertex: 3/4 of itself plus 1/8 of each of its two neighbours along the crease. A corner stays where it is.

The new mesh connects, for every old face and every corner of it, the corner's vertex point, the edge point after it, the face point and the edge point before it, so each n-sided face becomes n quads. Vertices whose valence is not 4 ("extraordinary vertices") keep that valence at every level, and the surface around them is smooth but harder to evaluate exactly. OpenSubdiv also offers an optional rule for triangles in the cage, which changes the edge weights next to triangles to reduce visible artefacts, and semi-sharp creases, where a sharpness from 0 to 10 says for how many levels an edge uses the crease rule before turning smooth, giving fillet-like rounded edges without extra cage loops.

## Data contract

Input: vertex positions, faces as vertex index lists, optional edge and vertex sharpness. Per level: vertex count = old vertices + faces + edges; face count = the sum of face sizes (4 x faces for an all-quad mesh). Output: the refined positions and quads, and optionally per-level tables of weights so that animated cages can be refined again quickly by applying the same stencils.

## Implementation sequence

1. Build adjacency: for each edge its two end vertices and its faces; for each vertex its faces and edges.
2. Face points: average each face's vertices.
3. Edge points: smooth rule (ends and face points) or crease rule (midpoint).
4. Vertex points: smooth, crease or corner rule by counting sharp edges at the vertex.
5. Connect: n quads per n-gon (vertex, next edge point, face point, previous edge point).
6. Repeat for the number of levels; reduce semi-sharp values by 1 per level.
7. For animation, record the weights once as stencils and re-apply them to new cage positions each frame.

## Pitfalls and failure modes

The surface shrinks away from the cage: a cube becomes a rounded blob well inside its corners, so artists add support loops or crease tags to keep edges. Each level multiplies face count by four, so three levels of a 10,000-quad cage is 640,000 quads; use adaptive refinement or GPU tessellation rather than uniform levels for large meshes. Triangles and n-gons in the cage produce lumps around them. Non-manifold edges (three or more faces) need special rules; OpenSubdiv spreads the face weight 1/2 over all faces. Boundary handling must be chosen explicitly: OpenSubdiv's options include treating boundaries as sharp creases with sharp or smooth corners. UVs need their own interpolation rule or textures swim at seams. Normals should come from the limit surface or the final mesh, not the cage.

## Performance notes

Each level costs a constant amount of work per new point, so time is proportional to the output size. The demo on this card precomputes four levels of a box (6 to 1,536 quads) in JavaScript once and then only draws them. OpenSubdiv can record the refinement weights as stencil tables and evaluate them on several CPU and GPU back ends (its documentation lists TBB, CUDA, OpenCL and GLSL among them); no timings were taken.

## Test vectors

JavaScript, run on 15 Dec 2026, with the smooth weights above on a cube with corners at (+-1, +-1, +-1), all vertices valence 3. Level 1: 26 points and 24 quads; the corner (1, 1, 1) moves to (5/9, 5/9, 5/9) = 0.5556 each; the face point of the face z = -1 is (0, 0, -1); the edge point of the edge from (-1, -1, -1) to (-1, 1, -1) is (-0.75, 0, -0.75). Level 2: 98 points, 96 quads, corner 0.5093. Level 3: 386 points, 384 quads, corner 0.5015. Level 4: 1,538 points, 1,536 quads, corner 0.5003, with distances from the centre between 0.8419 and 0.8669 (the original corners were at 1.732).

## Alternatives

Loop subdivision for all-triangle meshes (also in OpenSubdiv). Doo-Sabin, which cuts corners rather than splitting faces. Feature-adaptive subdivision or the exact limit-surface evaluation (Stam's method) instead of uniform levels. GPU hardware tessellation or mesh shaders with approximate patches (for example the Loop and Schaefer approximation with bicubic patches) for real-time rendering. Normal and displacement maps baked from a high-level subdivided mesh onto a low-poly game mesh, which is the usual choice when the runtime cannot afford subdivision.
