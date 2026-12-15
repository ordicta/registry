---
id: geometry.generalised-winding-numbers
title: Generalised winding numbers for inside tests on broken meshes
summary: Test if a point is inside a shape by summing how much of the view around it each edge or triangle covers, signed by facing; closed shapes give 1 or 0, and leaky meshes give a smooth value split at one half.
domain: geometry
tags:
  - inside-outside
  - solid-angle
  - mesh-repair
  - voxelisation
  - robust-geometry
status: draft
diagram:
  file: generalised-winding-numbers.svg
  alt: "Left, a square drawn anticlockwise with its top edge missing. A query point in the middle has lines to each corner, and the angle each remaining edge covers is shaded as a wedge: three wedges that together cover three quarters of a full turn, labelled w = 0.75. A second query point outside to the right has thin wedges that cancel, labelled w = 0. Below, the 2D term, atan2 of cross and dot over two pi, and the threshold w > 0.5 means inside. Right, the steps, including the tree with caps."
demo:
  id: winding
  animated: true
references:
  - kind: code
    repo: libigl/libigl
    commit: fef4d6da6a192c91eed6b269c3e9c420c495907a
    path: include/igl/winding_number.cpp
    lines:
      - 62
      - 89
    sha256: 7fb58a3a896cf6d362708ec740ba8e3df54c5d3ddd50c54558f8c82bd1e76b93
    licence: MPL-2.0
    note: winding_number for one query point - sum the signed angle of every edge (2D) or the solid angle of every triangle (3D), each already divided down so a closed shape sums to 1.
  - kind: code
    repo: libigl/libigl
    commit: fef4d6da6a192c91eed6b269c3e9c420c495907a
    path: include/igl/winding_number.cpp
    lines:
      - 22
      - 56
    sha256: 7a031787d1a0466e6884920638e8f70671655357d3fc3cb08a33721c494696f3
    licence: MPL-2.0
    note: winding_number for many query points - in 2D each query sums all edges, in parallel; in 3D a winding number tree over bounding boxes is built and grown once, then queried in parallel.
  - kind: code
    repo: libigl/libigl
    commit: fef4d6da6a192c91eed6b269c3e9c420c495907a
    path: include/igl/signed_angle.cpp
    lines:
      - 9
      - 46
    sha256: e09ebd707bc1b3850f4eccb145d1c2ba6a6760789ddd5d4657f314acfbd4a84c
    licence: MPL-2.0
    note: signed_angle - normalise the vectors from both edge ends to the point and return atan2 of their cross and dot products, negated and divided by two pi.
  - kind: code
    repo: libigl/libigl
    commit: fef4d6da6a192c91eed6b269c3e9c420c495907a
    path: include/igl/solid_angle.cpp
    lines:
      - 10
      - 55
    sha256: b388629c510bb81351598447034fee7b815a124d706eb34e45e7dee059bf1e26
    licence: MPL-2.0
    note: solid_angle - closed-form solid angle of a triangle, atan2 of the determinant of the three corner vectors over the product of lengths plus length-weighted dot products, divided by two pi.
  - kind: code
    repo: libigl/libigl
    commit: fef4d6da6a192c91eed6b269c3e9c420c495907a
    path: include/igl/WindingNumberTree.h
    lines:
      - 263
      - 336
    sha256: 3663d0f7a65ec91118dabe76bf9b3b085f4a41eb28ce013e278061fc2439a7f3
    licence: MPL-2.0
    note: WindingNumberTree::winding_number - inside a node's bounds recurse into children or sum its triangles; outside, sum over the node's cap (a fan of triangles across its boundary loops) when that has fewer triangles.
  - kind: code
    repo: libigl/libigl
    commit: fef4d6da6a192c91eed6b269c3e9c420c495907a
    path: include/igl/WindingNumberTree.h
    lines:
      - 188
      - 199
    sha256: 76f1a89e1f39a1c1b6f8e9479fa7b4b3dfcd9ee68ee786abb4adea0839d1a84d
    licence: MPL-2.0
    note: Cap construction - remove exactly duplicate vertices, find the edges on the open boundary of the node's triangles, and fill them with a triangle fan.
  - kind: code
    repo: libigl/libigl
    commit: fef4d6da6a192c91eed6b269c3e9c420c495907a
    path: include/igl/WindingNumberAABB.h
    lines:
      - 257
      - 277
    sha256: e088b3a857d037f8764998b5c8c00fef340c9e61be62b6722c6b3fc915d30de3
    licence: MPL-2.0
    note: WindingNumberAABB::inside - the box test is padded by a small fraction of the box radius so queries just outside do not evaluate nearly flat cap triangles.
  - kind: doc
    title: Alec Jacobson, Ladislav Kavan and Olga Sorkine-Hornung, Robust Inside-Outside Segmentation using Generalized Winding Numbers (ACM SIGGRAPH 2013)
    url: https://igl.ethz.ch/projects/winding-number/
  - kind: doc
    title: Gavin Barill, Nia Dickson, Ryan Schmidt, David I.W. Levin and Alec Jacobson, Fast Winding Numbers for Soups and Clouds (ACM SIGGRAPH 2018)
    url: https://www.dgp.toronto.edu/projects/fast-winding-numbers/
related:
  - voxels.triangle-mesh-voxelisation
  - geometry.bvh-build-traverse
  - geometry.bvh-accelerated-csg
  - geometry.ray-triangle-intersection
  - voxels.marching-cubes
  - geometry.half-edge-mesh
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A shape given only by its boundary (a polygon's edges in 2D, a triangle mesh in 3D) and query points, such as voxel centres when filling a model, sample points for a signed distance field, or particle spawn positions. The classic inside test casts a ray and counts crossings, which breaks on meshes with holes, overlaps, duplicate faces or loose pieces, all common in game assets. Jacobson, Kavan and Sorkine-Hornung (SIGGRAPH 2013) proposed the generalised winding number, which degrades gracefully instead. The reference is libigl, a C++ geometry library under MPL-2.0, whose winding number functions follow that paper.

## Reference mechanism

Stand at the query point and look around. Each edge of a 2D shape covers some angle of your view, and each triangle of a 3D mesh covers some solid angle, a patch of the sphere around you. Give each a sign from its orientation: an edge seen running anticlockwise counts positive, one seen running clockwise counts negative. Add them all up and divide by a full turn (two pi in 2D, four pi of solid angle in 3D). For a closed, consistently oriented shape the total is exactly 1 inside and 0 outside, which is the ordinary winding number. If the shape has a gap, the total inside is a bit less than 1 and outside a bit more than 0, changing smoothly near the gap; overlapping copies push it above 1. Thresholding at 0.5 still gives a sensible inside region, which is the point of the method.

In libigl, the 2D term for an edge takes the unit vectors from both edge ends to the query point and returns atan2 of their cross product and dot product, negated and divided by two pi. The 3D term for a triangle is a closed-form solid angle: atan2 of the determinant of the three corner vectors over the product of their lengths plus each dot product times the remaining length, divided by two pi (half of four pi, because that formula returns half the solid angle). Summing over all elements is exact but costs one term per triangle per query.

For many queries libigl builds a tree over the triangles. A query inside a node's bounding box recurses into the children, or sums the node's triangles at a leaf. A query outside the box uses a shortcut: seen from outside, any patch of surface winds the same amount as any other surface with the same boundary loops, so the node's triangles can be swapped for its cap, a fan of triangles across those loops, which usually has far fewer triangles. libigl uses the cap only when it really is smaller than the node's own triangle list. The box test is padded slightly, because cap triangles seen nearly edge-on from just outside the box give solid angles dominated by rounding error. The 2018 fast winding numbers paper goes further with a far-field series expansion that also works on point clouds.

## Data contract

In: vertices V and elements F (edges as index pairs in 2D, triangles as index triples in 3D), consistently oriented where possible, and query points O. Out: one winding number per query, a real number; 1 and 0 for clean closed shapes, fractional near defects. Optional: a precomputed tree for repeated queries against the same mesh. No other state.

## Implementation sequence

1. Load the boundary and, if possible, orient faces consistently (outward normals).
2. For a few queries, sum the signed angle or solid angle of every element.
3. For many queries, build a bounding volume tree; per node, store the cap fan over its boundary loops.
4. For each query, recurse where the point is inside a padded node box; elsewhere sum the cap or the node's own elements, whichever is smaller.
5. Threshold at 0.5 for inside or outside, or keep the value as a soft occupancy for smoothing.

## Pitfalls and failure modes

Inconsistent face orientation makes parts cancel out; the value is only as good as the winding of the input. Query points lying exactly on the surface are ill defined (the value jumps there), and points extremely close to a triangle lose precision. Mirrored or duplicated geometry doubles the value inside the overlap, so tests should use greater than 0.5 rather than equality with 1. Large holes give large fractional areas where any threshold is a guess. The brute-force sum is too slow for millions of voxel queries on dense meshes; use the tree or the fast series method. Thin parts thinner than the sampling spacing can still be missed when voxelising.

## Performance notes

Brute force is one atan2 and a few products per element per query, so cost is the number of elements times the number of queries. The tree reduces this for queries far from most of the surface, at the price of building caps per node. The library evaluates many queries in parallel. No timings were taken for this card.

## Test vectors

Computed with the cited 2D formula on the unit square with corners (0, 0), (1, 0), (1, 1), (0, 1) in anticlockwise order. At (0.5, 0.5) the four edges sum to 1; at (2, 0.5) they sum to 0; with the edges reversed, the centre gives -1. With the top edge removed (an open shape), the centre gives 0.75, the point (0.5, 0.25) gives about 0.770, and the point (0.5, 1.2) just above the gap gives about -0.127. Thresholding at 0.5 still marks the first two as inside.

## Alternatives

Ray casting and counting crossings, exact and cheap for watertight meshes but fragile on broken ones (casting several rays and voting helps). Flood filling a voxel grid from outside, which leaks through holes. Signed distance by nearest triangle normal, which fails near sharp edges and with wrong normals. Mesh repair before any inside test, which fixes the input once but is hard to do automatically.
