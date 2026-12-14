---
id: geometry.irregular-quad-grid
title: Irregular quad grid from paired triangles
summary: "Turn a hexagon of triangles into an organic all-quad grid: randomly merge neighbouring triangles into quads, split every face into quads around its centre, then relax vertices toward their neighbours' average."
domain: geometry
tags:
  - grid
  - mesh
  - townscaper
  - relaxation
  - city-builder
  - discovered-via-blueprintbin
status: draft
diagram:
  file: irregular-quad-grid.svg
  alt: 'Outline of Irregular quad grid from paired triangles. Left: the 6 steps of the implementation sequence in order, from "Build a triangle grid bounded by a hexagon of side n" to "Use the quads as cells". Right: the implementation it describes: Sylves Townscaper grid (BorisTheBrave/sylves). Bottom: the main cost note.'
references:
  - kind: code
    repo: BorisTheBrave/sylves
    commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
    path: src/Sylves/Grid/Extras/TownscaperGrid.cs
    lines:
      - 14
      - 57
    sha256: c38f115d0e3201fd42a9502054dab326dc10a913f62490293b318d43812e9334
    licence: NOASSERTION
    note: TriangleSize in TownscaperGrid.cs
  - kind: code
    repo: BorisTheBrave/sylves
    commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
    path: src/Sylves/Grid/Extras/TownscaperGrid.cs
    lines:
      - 80
      - 87
    sha256: fb266cd92f046ea5491cd57436d3b1d0d2782b039511d10cdf67d27fd1d4441d
    licence: NOASSERTION
    note: TownscaperGrid in TownscaperGrid.cs
  - kind: code
    repo: BorisTheBrave/sylves
    commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
    path: src/Sylves/Mesh/MeshDataOperations.cs
    lines:
      - 17
      - 72
    sha256: f27fa7f2200ca65b77f71c261f22f68ff58b5943af29244c2aa312f4b60559f6
    licence: NOASSERTION
    note: RandomPairing in MeshDataOperations.cs
  - kind: code
    repo: BorisTheBrave/sylves
    commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
    path: src/Sylves/Mesh/MeshDataOperations.cs
    lines:
      - 74
      - 118
    sha256: cff652d29bdb81c6f42484a76107e28473facf47e8af7dcf4932987c985de10f
    licence: NOASSERTION
    note: ApplyPairing in MeshDataOperations.cs
  - kind: code
    repo: BorisTheBrave/sylves
    commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
    path: src/Sylves/Mesh/MeshDataOperations.cs
    lines:
      - 169
      - 181
    sha256: 028fe6b293186f47ce240d1b2ef17b95b084f13e93c259a4b3e706b9d34464cd
    licence: NOASSERTION
    note: unpaired in MeshDataOperations.cs
  - kind: code
    repo: BorisTheBrave/sylves
    commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
    path: src/Sylves/Mesh/ConwayOperators.cs
    lines:
      - 48
      - 72
    sha256: d8c487e24cfb735c560d48c12d08650e7a05cd94f0c31bf046d048f1e20ec021
    licence: NOASSERTION
    note: Ortho in ConwayOperators.cs
  - kind: code
    repo: BorisTheBrave/sylves
    commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
    path: src/Sylves/Mesh/MeshDataOperations.cs
    lines:
      - 299
      - 358
    sha256: d6de63a204af523afde6e12f1baacb4e464a0d927f4928bb77ddb91731d86ec1
    licence: NOASSERTION
    note: WeldOffsets in MeshDataOperations.cs
  - kind: code
    repo: BorisTheBrave/sylves
    commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
    path: src/Sylves/Mesh/MeshDataOperations.cs
    lines:
      - 338
      - 385
    sha256: c3210636b469193f1a2c8a2e3051c1a49d9cc1592ccef3633973f53ed3e5d712
    licence: NOASSERTION
    note: invMap in MeshDataOperations.cs
  - kind: doc
    title: Oskar Stalberg on the Townscaper grid (Twitter thread archive)
    url: https://twitter.com/osksta/status/1147881669350891521
implementations:
  - id: boristhebrave-sylves
    variant: Sylves Townscaper grid
    repo: BorisTheBrave/sylves
    commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
    tech: C#
    licence: NOASSERTION
    summary: Boris the Brave's Sylves grid library builds a Townscaper-style grid per hexagonal chunk from a triangle grid, random pairing and a Conway ortho split, and relaxes chunks so seams between neighbouring hexes line up.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: BorisTheBrave/sylves
        commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
        path: src/Sylves/Grid/Extras/TownscaperGrid.cs
        lines:
          - 14
          - 57
        sha256: c38f115d0e3201fd42a9502054dab326dc10a913f62490293b318d43812e9334
        licence: NOASSERTION
        note: TriangleSize in TownscaperGrid.cs
      - kind: code
        repo: BorisTheBrave/sylves
        commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
        path: src/Sylves/Grid/Extras/TownscaperGrid.cs
        lines:
          - 80
          - 87
        sha256: fb266cd92f046ea5491cd57436d3b1d0d2782b039511d10cdf67d27fd1d4441d
        licence: NOASSERTION
        note: TownscaperGrid in TownscaperGrid.cs
      - kind: code
        repo: BorisTheBrave/sylves
        commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
        path: src/Sylves/Mesh/MeshDataOperations.cs
        lines:
          - 17
          - 72
        sha256: f27fa7f2200ca65b77f71c261f22f68ff58b5943af29244c2aa312f4b60559f6
        licence: NOASSERTION
        note: RandomPairing in MeshDataOperations.cs
      - kind: code
        repo: BorisTheBrave/sylves
        commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
        path: src/Sylves/Mesh/MeshDataOperations.cs
        lines:
          - 74
          - 118
        sha256: cff652d29bdb81c6f42484a76107e28473facf47e8af7dcf4932987c985de10f
        licence: NOASSERTION
        note: ApplyPairing in MeshDataOperations.cs
      - kind: code
        repo: BorisTheBrave/sylves
        commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
        path: src/Sylves/Mesh/MeshDataOperations.cs
        lines:
          - 169
          - 181
        sha256: 028fe6b293186f47ce240d1b2ef17b95b084f13e93c259a4b3e706b9d34464cd
        licence: NOASSERTION
        note: unpaired in MeshDataOperations.cs
      - kind: code
        repo: BorisTheBrave/sylves
        commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
        path: src/Sylves/Mesh/ConwayOperators.cs
        lines:
          - 48
          - 72
        sha256: d8c487e24cfb735c560d48c12d08650e7a05cd94f0c31bf046d048f1e20ec021
        licence: NOASSERTION
        note: Ortho in ConwayOperators.cs
      - kind: code
        repo: BorisTheBrave/sylves
        commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
        path: src/Sylves/Mesh/MeshDataOperations.cs
        lines:
          - 299
          - 358
        sha256: d6de63a204af523afde6e12f1baacb4e464a0d927f4928bb77ddb91731d86ec1
        licence: NOASSERTION
        note: WeldOffsets in MeshDataOperations.cs
      - kind: code
        repo: BorisTheBrave/sylves
        commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
        path: src/Sylves/Mesh/MeshDataOperations.cs
        lines:
          - 338
          - 385
        sha256: c3210636b469193f1a2c8a2e3051c1a49d9cc1592ccef3633973f53ed3e5d712
        licence: NOASSERTION
        note: invMap in MeshDataOperations.cs
      - kind: code
        repo: BorisTheBrave/sylves
        commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
        path: src/Sylves/Mesh/MeshDataOperations.cs
        lines:
          - 389
          - 421
        sha256: d2c280541498f510f13cd4c71b6b164d79566b2541c834358696198d13ca2560
        licence: NOASSERTION
        note: Relax in MeshDataOperations.cs
      - kind: code
        repo: BorisTheBrave/sylves
        commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
        path: src/Sylves/Mesh/MeshDataOperations.cs
        lines:
          - 493
          - 536
        sha256: 6b9b6e60e841476027b9a5b5003c6c2a4686d4dfc290c6b89c9caf917920b364
        licence: NOASSERTION
        note: Concat in MeshDataOperations.cs
      - kind: code
        repo: BorisTheBrave/sylves
        commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
        path: src/Sylves/Grid/Modifiers/RelaxModifier.cs
        lines:
          - 120
          - 148
        sha256: b0eb33f485c1216ff824437e240dc6029ebec654b9f345031f4761601f518b5a
        licence: NOASSERTION
        note: relaxedPatchesByHex in RelaxModifier.cs
      - kind: code
        repo: BorisTheBrave/sylves
        commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
        path: src/Sylves/Grid/Modifiers/RelaxModifier.cs
        lines:
          - 188
          - 231
        sha256: e8eadd67713e0f4c746628a883d03e27cc7cacb3a4f7786adf7c914ac2020b59
        licence: NOASSERTION
        note: HexToChunk in RelaxModifier.cs
      - kind: code
        repo: BorisTheBrave/sylves
        commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
        path: src/Sylves/Grid/Modifiers/RelaxModifier.cs
        lines:
          - 254
          - 287
        sha256: 51aadf479c21a37ebd95acab068e2c71229b5418b2f024338f01616c9675e471
        licence: NOASSERTION
        note: GetRelaxedPatch in RelaxModifier.cs
      - kind: code
        repo: BorisTheBrave/sylves
        commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
        path: src/Sylves/Grid/Modifiers/RelaxModifier.cs
        lines:
          - 291
          - 317
        sha256: 1c0d4be7ec6db6188172145079a9734de87dd8aafdf72419dba9ced782b17f40
        licence: NOASSERTION
        note: GetRelaxedChunk in RelaxModifier.cs
      - kind: code
        repo: BorisTheBrave/sylves
        commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
        path: src/Sylves/Grid/Modifiers/RelaxModifier.cs
        lines:
          - 348
          - 363
        sha256: 107160aef156a387c81722f5e5bb41f5bd039b97e111485a5b0bbb99def82a32
        licence: NOASSERTION
        note: TryMove in RelaxModifier.cs
      - kind: code
        repo: BorisTheBrave/sylves
        commit: 56bcc5ee9e2509ef0d03f02118e4b5c549f6c8c7
        path: src/Sylves/Grid/Modifiers/RelaxModifier.cs
        lines:
          - 384
          - 434
        sha256: cf8e19ca3f200cad8b0bca9c6b2d66d40725ada0aeab5c8c58c0f21d61ba6ef1
        licence: NOASSERTION
        note: FindNearbyHexes in RelaxModifier.cs
related:
  - geometry.delaunay-triangulation
  - procedural.wave-function-collapse
  - procedural.marching-squares
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A hexagonal chunk size n (triangles per side), a triangle edge size, and a seed. For an endless world, a hex grid of chunks so each chunk can be generated independently.

## Reference mechanism

Sylves first fills a hexagon with a flat-sided triangle grid. RandomPairing shuffles the cells and merges each still-unpaired triangle with a random unpaired neighbour into a quad, so most triangles end up paired and a few stay single. A Conway ortho operation then splits every face into quads by joining its centre to the midpoints of its edges: a quad becomes four quads and a leftover triangle becomes three, so the result is all quads whatever the pairing left behind. Relax repeatedly moves every vertex to the average of the vertices it shares an edge with (three iterations by default), which evens out cell sizes and turns the jagged grid into the soft irregular look. Because relaxing one chunk would move its border vertices, the Townscaper grid relaxes overlapping patches around neighbouring hexes and blends them, so the shared border of two chunks ends up in the same place from either side.

## Data contract

MeshData: vertices Vector3[], faces as index lists, triangle topology at input. RandomPairing(md, rand) returns mixed quads and triangles. Ortho returns all quads. Relax(md, iterations) returns the same topology with moved vertices. The grid exposes cells, neighbours and cell polygons for building placement.

## Implementation sequence

1. Build a triangle grid bounded by a hexagon of side n.
2. Shuffle the triangles and pair each unpaired one with a random unpaired neighbour into a quad.
3. Apply the ortho split so every face becomes quads around its centroid.
4. Weld coincident vertices.
5. Relax vertices toward the average of their edge neighbours for a few iterations, keeping the hexagon's outer border fixed or blended with neighbouring chunks.
6. Use the quads as cells; for building blocks, deform unit cubes into each quad.

## Pitfalls and failure modes

Relaxing without pinning or blending the border makes neighbouring chunks disagree, leaving cracks. Too many relaxation iterations shrink the grid inward and flatten the irregularity. A pairing that uses a different random stream per chunk must still be seeded from the chunk coordinate, or the world changes when revisited. Vertices with valence other than four exist after the split; code that assumes four neighbours per vertex will break.

## Performance notes

Every step is linear in faces or vertices. A chunk of a few hundred quads builds in well under a frame in C#. No numbers were measured for this card.

## Test vectors

Ortho split counts: a single quad becomes 4 quads and a single triangle becomes 3, so a mesh of q quads and t triangles becomes 4q + 3t quads. A hexagon of side 1 has 6 triangles; any pairing leaves an even number of single triangles. After relaxation the number of faces and vertices is unchanged.

## Alternatives

A regular square or hex grid is simpler but looks rigid. Voronoi cells from jittered points give organic shapes with mixed side counts, which complicates placing square modules. Quad-dominant remeshing of an arbitrary surface generalises this to curved worlds.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: BorisTheBrave/sylves (NOASSERTION), read at the pinned commits above. This card is the registry's own description of that code.
