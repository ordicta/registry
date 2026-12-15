---
id: procedural.mesh-surface-sampling
title: Random points on a mesh surface, weighted by area
summary: Scatter points evenly over any triangle mesh by picking triangles in proportion to their area (optionally times a painted weight) from a running total, then a uniform point inside each.
domain: procedural
tags:
  - scattering
  - sampling
  - instancing
  - foliage-placement
  - particles
status: draft
diagram:
  file: mesh-surface-sampling.svg
  alt: "Left, top: four triangles of different sizes with their areas 1, 3, 0.5 and 2.5, and below them a bar split into four lengths, the running totals 1, 4, 4.5 and 7. A random number 0.62 times the total 7, which is 4.34, lands in the third span, so the third triangle is picked, found by a binary search over the totals. Bottom: inside the chosen triangle two random numbers u and v give a point; if u plus v is above 1 the point is folded back across the diagonal, so points cover the triangle evenly. Right, the steps."
demo:
  id: surfsample
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 2f17eb319bd73a9b6ad6cbec61abccea3f726f23
    path: examples/jsm/math/MeshSurfaceSampler.js
    lines:
      - 94
      - 154
    sha256: 0bb589795702ae1b9e6678e5323b4d7524f94ceafd12433edda96c97d27eb1c4
    licence: MIT
    note: build - per face, weight 1 or the sum of the weight attribute at its three corners, times the triangle area; then store the running total of the weights in a Float32Array, one entry per face.
  - kind: code
    repo: mrdoob/three.js
    commit: 2f17eb319bd73a9b6ad6cbec61abccea3f726f23
    path: examples/jsm/math/MeshSurfaceSampler.js
    lines:
      - 189
      - 194
    sha256: ded46048f53031dd67ac825f39daa06d6cddb24cfda7cd709ad52726fbb2e2e7
    licence: MIT
    note: _sampleFaceIndex - multiply a random number in [0, 1) by the last running total and search for the face whose span contains it.
  - kind: code
    repo: mrdoob/three.js
    commit: 2f17eb319bd73a9b6ad6cbec61abccea3f726f23
    path: examples/jsm/math/MeshSurfaceSampler.js
    lines:
      - 196
      - 228
    sha256: 08bf06b3f133c6f0c1c7faf39e8f30cb5d211693579ebc03f41cb2f3ac92a378
    licence: MIT
    note: _binarySearch - find the index whose previous total is at or below the value and whose own total is above it, or index 0 at the start.
  - kind: code
    repo: mrdoob/three.js
    commit: 2f17eb319bd73a9b6ad6cbec61abccea3f726f23
    path: examples/jsm/math/MeshSurfaceSampler.js
    lines:
      - 230
      - 311
    sha256: 61919f4525f8b47ae3dc626e35b09b3ea5a217799b19b0f712b92ef46f6dec14
    licence: MIT
    note: _sampleFace - two random numbers u and v, folded to 1 - u and 1 - v when their sum passes 1; position, normal (renormalised), colour and uv are blended with weights u, v and 1 - u - v.
  - kind: doc
    title: three.js example, instancing scatter (flowers placed on a mesh with MeshSurfaceSampler)
    url: https://threejs.org/examples/webgl_instancing_scatter.html
related:
  - procedural.alias-method-sampling
  - procedural.poisson-disk-sampling
  - procedural.scatter-modifier-stack
  - vegetation.grass-blade-fields
  - physics.polygon-mass-properties
  - rendering.particle-system-emitters
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A triangle mesh (indexed or not) with positions and optionally normals, colours and UVs, and a random number source. Typical uses: placing grass, rocks or flowers on terrain or a character, spawning particles from a surface, picking points for fur or hair roots, or seeding point clouds. The reference is MeshSurfaceSampler in the three.js examples (MIT), a small class that builds a table once and then returns any number of samples.

## Reference mechanism

Two random choices are needed: which triangle, and where inside it. Choosing a triangle uniformly would be wrong on real meshes, which mix tiny and huge triangles: small ones would be crowded and large ones bare. So each triangle gets a weight equal to its area, and is chosen with probability proportional to that weight. The sampler can also take a vertex attribute as a painted weight; a triangle's weight is then the sum of the attribute at its three corners times its area, so artists can paint where things grow, and triangles whose corners are all zero are never chosen.

To choose by weight, the build step stores the running total of the weights: the first entry is the first triangle's weight, the next is that plus the second's, and so on. A sample multiplies a random number in [0, 1) by the grand total and binary-searches the running totals for the triangle whose span contains the value. Building is one pass over the triangles; each sample costs a logarithmic number of comparisons.

Inside the chosen triangle, a point is a blend of the three corners with weights u, v and 1 - u - v. Picking u and v independently in [0, 1) covers a parallelogram twice the size of the triangle; when u + v is greater than 1 the point lies in the other half, so it is folded back by replacing u with 1 - u and v with 1 - v. Every point of the triangle is then equally likely. The same three weights blend the normal (and renormalise it), the vertex colour and the UV, so a sample carries all the surface data needed to orient and tint an instance.

## Data contract

In: positions (and optional normals, colours, UVs, index) and an optional weight attribute name, then a random function returning [0, 1). Out per sample: a position, and optionally a normal, colour and UV. Internal state: one running-total array with one entry per triangle. The mesh must not change after building; world transforms are applied by the caller.

## Implementation sequence

1. For each triangle, compute its area, times the summed corner weight if one is used.
2. Store the running totals.
3. Per sample: multiply a random number by the last total and binary-search for the triangle.
4. Draw u and v; fold them if u + v is over 1.
5. Blend position and any attributes with u, v and 1 - u - v; transform to world space.
6. Use a seeded random function when results must repeat between runs.

## Pitfalls and failure modes

The points are random, not evenly spaced: clumps and gaps appear, and for grass or rocks that should not touch, a Poisson disk pass or rejection by distance is still needed. The running totals are 32-bit floats in the reference, so on meshes with many triangles or huge area ranges the last triangles' spans lose precision. A random function that can return exactly 1 would land past the last total. Positions are in the mesh's local space; scaled or skinned meshes need their transform applied, and non-uniform scale changes the true areas, so the build should use world-space positions if that matters. Degenerate triangles have zero area and are simply never chosen, which is usually right.

## Performance notes

Building is linear in the triangle count and needs one float per triangle. Each sample is one binary search plus a handful of reads and blends, cheap enough for thousands of instances at load time. For very many samples, the alias method gives constant-time triangle choice at the cost of a second table. No timings were taken for this card.

## Test vectors

Computed with the cited steps. Two triangles, (0, 0), (1, 0), (0, 2) with area 1 and (1, 0), (3, 0), (3, 3) with area 3: the running totals are 1 and 4, so the first is chosen a quarter of the time. A random number giving the value 0.5 picks the first triangle, 1.0 picks the second (a value equal to a running total goes to the next triangle), and 3.9 picks the second. In the triangle (0, 0), (1, 0), (0, 1) with u = 0.7 and v = 0.6, the sum is over 1, so u becomes 0.3 and v becomes 0.4, and the point is 0.3 times the first corner plus 0.4 times the second plus 0.3 times the third, which is (0.4, 0.3).

## Alternatives

The alias method for constant-time weighted choice. Poisson disk sampling on the surface for evenly spaced points. Sampling in texture space with a density map, which needs a clean UV layout. Rejection sampling inside a bounding box for simple shapes. GPU scattering from a compute shader that writes instance data directly.
