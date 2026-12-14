---
id: physics.mesh-fracture
title: Mesh fracture by recursive plane slicing
summary: Break a mesh into fragments by repeatedly cutting the largest piece with a random plane through it, splitting triangles that straddle the plane and capping each cut with a triangulated face.
domain: physics
tags:
  - fracture
  - destruction
  - mesh-slicing
  - triangulation
  - convex
  - discovered-via-blueprintbin
status: draft
diagram:
  file: mesh-fracture.svg
  alt: 'Outline of Mesh fracture by recursive plane slicing. Left: the 6 steps of the implementation sequence in order, from "Convert the mesh to an editable form with submeshes for outside and inside faces" to "Enqueue both halves". Right: the implementation it describes: OpenFracture (dgreenheck/OpenFracture). Bottom: the main cost note.'
references:
  - kind: code
    repo: dgreenheck/OpenFracture
    commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
    path: Runtime/Scripts/Fragment/Fragmenter.cs
    lines:
      - 24
      - 76
    sha256: 18d582dfa2d3d1755fbfee51acddcba4c20a498d31ed977a8260128c4db6b54a
    licence: MIT
    note: Fracture in Fragmenter.cs
  - kind: code
    repo: dgreenheck/OpenFracture
    commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
    path: Runtime/Scripts/Fragment/Fragmenter.cs
    lines:
      - 88
      - 145
    sha256: cf1f4e168148d9991ce52adea8cc4ee87c8e9e01949a1ac903a9f88d51d84f38
    licence: MIT
    note: FractureAsync in Fragmenter.cs
  - kind: code
    repo: dgreenheck/OpenFracture
    commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
    path: Runtime/Scripts/Fragment/Fragmenter.cs
    lines:
      - 151
      - 177
    sha256: 664a52ec95e0abc63fa677f381470ca526218f7cca7ebe549dce248946cd5acf
    licence: MIT
    note: sliceOrigin in Fragmenter.cs
  - kind: code
    repo: dgreenheck/OpenFracture
    commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
    path: Runtime/Scripts/Fragment/Fragmenter.cs
    lines:
      - 207
      - 259
    sha256: eb6fa3f8a5f9d64dcb61328da5fbf126efd02393cacaa7b6f237c0fe1b583aac
    licence: MIT
    note: CreateFragment in Fragmenter.cs
  - kind: code
    repo: dgreenheck/OpenFracture
    commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
    path: Runtime/Scripts/Options/FractureOptions.cs
    lines:
      - 8
      - 49
    sha256: 3530458707728e2676d7302977addbb146a9ec48338886ca3a56489aac2225a0
    licence: MIT
    note: FractureOptions in FractureOptions.cs
  - kind: code
    repo: dgreenheck/OpenFracture
    commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
    path: Runtime/Scripts/Fragment/MeshSlicer.cs
    lines:
      - 19
      - 59
    sha256: 4358f6adff62ec1425c2577927b216b5223c1541e1c3cd16b53e74470dfe5c2b
    licence: MIT
    note: Slice in MeshSlicer.cs
  - kind: code
    repo: dgreenheck/OpenFracture
    commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
    path: Runtime/Scripts/Fragment/MeshSlicer.cs
    lines:
      - 70
      - 114
    sha256: 5f346d0cded0957fa3e5d84906f5cc6a7c36731ed9700ac198d3db6aef224754
    licence: MIT
    note: FillCutFaces in MeshSlicer.cs
  - kind: code
    repo: dgreenheck/OpenFracture
    commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
    path: Runtime/Scripts/Fragment/MeshSlicer.cs
    lines:
      - 116
      - 132
    sha256: 27a5392db38f494998c51c195a2d8a82438546e9be9a9f574d85c13e9b20fa32
    licence: MIT
    note: offsetTop in MeshSlicer.cs
implementations:
  - id: dgreenheck-openfracture
    variant: OpenFracture
    repo: dgreenheck/OpenFracture
    commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
    tech: C#
    licence: MIT
    summary: OpenFracture, a Unity library, fractures a mesh by taking fragments from a queue, slicing each with a random plane through its bounds, splitting straddling triangles, filling the cut faces with a constrained triangulation and giving the caps their own material.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/Fragmenter.cs
        lines:
          - 24
          - 76
        sha256: 18d582dfa2d3d1755fbfee51acddcba4c20a498d31ed977a8260128c4db6b54a
        licence: MIT
        note: Fracture in Fragmenter.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/Fragmenter.cs
        lines:
          - 88
          - 145
        sha256: cf1f4e168148d9991ce52adea8cc4ee87c8e9e01949a1ac903a9f88d51d84f38
        licence: MIT
        note: FractureAsync in Fragmenter.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/Fragmenter.cs
        lines:
          - 151
          - 177
        sha256: 664a52ec95e0abc63fa677f381470ca526218f7cca7ebe549dce248946cd5acf
        licence: MIT
        note: sliceOrigin in Fragmenter.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/Fragmenter.cs
        lines:
          - 207
          - 259
        sha256: eb6fa3f8a5f9d64dcb61328da5fbf126efd02393cacaa7b6f237c0fe1b583aac
        licence: MIT
        note: CreateFragment in Fragmenter.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Options/FractureOptions.cs
        lines:
          - 8
          - 49
        sha256: 3530458707728e2676d7302977addbb146a9ec48338886ca3a56489aac2225a0
        licence: MIT
        note: FractureOptions in FractureOptions.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/MeshSlicer.cs
        lines:
          - 19
          - 59
        sha256: 4358f6adff62ec1425c2577927b216b5223c1541e1c3cd16b53e74470dfe5c2b
        licence: MIT
        note: Slice in MeshSlicer.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/MeshSlicer.cs
        lines:
          - 70
          - 114
        sha256: 5f346d0cded0957fa3e5d84906f5cc6a7c36731ed9700ac198d3db6aef224754
        licence: MIT
        note: FillCutFaces in MeshSlicer.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/MeshSlicer.cs
        lines:
          - 116
          - 132
        sha256: 27a5392db38f494998c51c195a2d8a82438546e9be9a9f574d85c13e9b20fa32
        licence: MIT
        note: offsetTop in MeshSlicer.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/MeshSlicer.cs
        lines:
          - 145
          - 204
        sha256: 1790a6ea3a7bee6caea03bf12e40b497562f12750a101dc0c61dd8e3e2efe576
        licence: MIT
        note: SplitTriangles in MeshSlicer.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/MeshSlicer.cs
        lines:
          - 260
          - 317
        sha256: 0c8bcfb2fd0e3ce32599d8ff3e709af32ef84d6890cbfcbca7e1514ef6af3658
        licence: MIT
        note: LinePlaneIntersection in MeshSlicer.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/FragmentData.cs
        lines:
          - 5
          - 39
        sha256: a64d76883c76857953914c908af409c8f7e3a33fa93ccca3e8dcadc4e5c746e2
        licence: MIT
        note: SlicedMeshSubmesh in FragmentData.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/FragmentData.cs
        lines:
          - 100
          - 131
        sha256: c6b89f231c97896dcc8150dd07987d7e60b25e0370e4770751d4186c5857b469
        licence: MIT
        note: FragmentData in FragmentData.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/FragmentData.cs
        lines:
          - 140
          - 190
        sha256: 85a4f0ad2db365e004e71435e46b78ba2197ec04608b7940ed7ce945067a40cb
        licence: MIT
        note: AddCutFaceVertex in FragmentData.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/FragmentData.cs
        lines:
          - 195
          - 245
        sha256: 41b889d210f8e2f8be424b5aa6166648b93677737b318529653400752625ef65
        licence: MIT
        note: WeldCutFaceVertices in FragmentData.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/FragmentData.cs
        lines:
          - 260
          - 279
        sha256: 3a6b81f1302705327f9c44ee052eb140406d852dd4d7c7fbebb975cae4a041d2
        licence: MIT
        note: CalculateBounds in FragmentData.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/FragmentData.cs
        lines:
          - 285
          - 314
        sha256: b14ea0dd029446b8a72e1365687b90cef8a51c890291cf26669751e7c92bbd43
        licence: MIT
        note: ToMesh in FragmentData.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/ConstrainedTriangulator.cs
        lines:
          - 65
          - 108
        sha256: 9980359a60f71a9cffe0c3e99ef629b674ef5774dc7a9ba2783d5e48e8ee6f49
        licence: MIT
        note: Triangulate in ConstrainedTriangulator.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/ConstrainedTriangulator.cs
        lines:
          - 113
          - 136
        sha256: 6389f9947e358633d318b57ce955948957785ad43c7d44cd0243e5aa6ee03d02
        licence: MIT
        note: ApplyConstraints in ConstrainedTriangulator.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/ConstrainedTriangulator.cs
        lines:
          - 301
          - 357
        sha256: 3d7715fc0d8186d838e0438c645c7084fc7dbc4a2e1e3f625996ca9298e2ba7f
        licence: MIT
        note: RemoveIntersectingEdges in ConstrainedTriangulator.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/ConstrainedTriangulator.cs
        lines:
          - 414
          - 473
        sha256: 27bb9f2b39c98ecdaedd78dd49e9c44a208ef377b8114dd0d2a4eb9914db8638
        licence: MIT
        note: DiscardTrianglesViolatingConstraints in ConstrainedTriangulator.cs
      - kind: code
        repo: dgreenheck/OpenFracture
        commit: 6d0ddff64173193f024638c2de2dbeb8a2525965
        path: Runtime/Scripts/Fragment/ConstrainedTriangulator.cs
        lines:
          - 476
          - 510
        sha256: bbe755cb10547bb422a4f91a8759ba569a7f9ad94fe09c69295475161ba8d0e4
        licence: MIT
        note: boundaries in ConstrainedTriangulator.cs
related:
  - geometry.ear-clipping-triangulation
  - geometry.delaunay-triangulation
  - physics.contact-solver
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A closed (watertight) triangle mesh with positions, normals and UVs. A target fragment count. Which axes the random cut normals may use. A material for the inside faces.

## Reference mechanism

OpenFracture puts the source mesh in a first-in first-out queue and, until the queue holds the target number of fragments, takes the oldest fragment, computes its bounds and slices it with a plane whose normal is random along the allowed axes and whose origin is a random point inside the bounds. Slicing sorts every triangle against the plane. Triangles fully on one side go to that side. A triangle that straddles the plane is split: the two edges that cross are intersected with the plane, giving two new vertices with interpolated normals and UVs, and the pieces are re-triangulated on each side (one triangle on the lone vertex's side, two on the other). Each new intersection vertex is also recorded as a cut-face vertex together with the edge it forms. After splitting, the cut-face vertices are welded, and the cut outline is triangulated with a constrained triangulator in the plane so holes and concave outlines are respected; the cap is added to both halves with opposite winding and normals along the plane, using the inside material. Both halves go back in the queue. When the count is reached each fragment becomes a mesh with a collider and a rigid body.

## Data contract

FragmentData: vertices, cut-face vertices, triangles per submesh (outside and cut face), constraint edges, bounds. Slice(mesh, normal, origin) returns top and bottom FragmentData. Options: fragmentCount, allowed axes, inside material, async flag. Output: fragment meshes with physics components.

## Implementation sequence

1. Convert the mesh to an editable form with submeshes for outside and inside faces.
2. Queue it; while the queue has fewer pieces than the target, dequeue one.
3. Pick a random plane through its bounds.
4. Assign whole triangles to sides and split straddling ones at their two crossing edges, interpolating vertex attributes.
5. Weld the cut vertices and triangulate the cut outline in plane space as a constrained triangulation; add it to both halves with opposite facing.
6. Enqueue both halves; when done, build meshes and attach colliders and rigid bodies.

## Pitfalls and failure modes

Open or self-intersecting meshes produce cut outlines that do not close, and the cap triangulation fails or leaves holes. Vertices lying exactly on the plane must be assigned consistently or slivers appear. Concave fragments need convex decomposition or mesh colliders for physics. Random planes can make very thin slivers; reject planes that leave tiny pieces.

## Performance notes

Each slice is linear in the fragment's triangles plus the cap triangulation. Fracturing at load time or asynchronously and keeping the fragments hidden until needed avoids hitches. No numbers were measured for this card.

## Test vectors

Slicing a unit cube with the plane y = 0.5 yields two boxes each with 12 outer triangles (some split) and a 2-triangle cap. A triangle with vertices above, above and below the plane becomes 3 triangles: 2 above, 1 below. Fragment count 8 requires exactly 7 slices.

## Alternatives

Voronoi fracture seeds points inside the mesh and clips the mesh by each cell, giving more natural chunks. Pre-fractured assets authored offline cost nothing at run time. Voxel destruction removes material cell by cell and suits fully destructible worlds.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: dgreenheck/OpenFracture (MIT), read at the pinned commits above. This card is the registry's own description of that code.
