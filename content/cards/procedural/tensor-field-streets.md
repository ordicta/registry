---
id: procedural.tensor-field-streets
title: Street networks from tensor fields
summary: Lay out a city's roads by blending grid and radial basis fields into a tensor field, then tracing streamlines along its major and minor directions with minimum spacing, so roads curve smoothly and cross at right angles.
domain: procedural
tags:
  - city-generation
  - roads
  - tensor-field
  - streamlines
  - procedural
  - discovered-via-blueprintbin
status: draft
diagram:
  file: tensor-field-streets.svg
  alt: 'Outline of Street networks from tensor fields. Left: the 6 steps of the implementation sequence in order, from "Place grid and radial basis fields and sum their weighted tensors, zeroing off land" to "Repeat for main roads, major roads and minor roads with decreasing separation, then build the road graph". Right: the 2 implementations the card compares: ProbableTrain map generator (ProbableTrain/MapGenerator), Leonida city generator (bridge-mind/leonida). Bottom: the main cost note.'
references:
  - kind: code
    repo: ProbableTrain/MapGenerator
    commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
    path: src/ts/impl/tensor_field.ts
    lines:
      - 85
      - 133
    sha256: fc78e16b7a10e95eb3370ac9a13217641b40d2c00b52561de8c6fbb4fafb1974
    licence: LGPL-3.0
    note: samplePoint in tensor_field.ts
  - kind: code
    repo: ProbableTrain/MapGenerator
    commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
    path: src/ts/impl/basis_field.ts
    lines:
      - 85
      - 139
    sha256: 9e9d09ab9692cc0479ece4dcffd3163e7597c49c2719494a805c99af4015f74c
    licence: LGPL-3.0
    note: getTensorWeight in basis_field.ts
  - kind: code
    repo: ProbableTrain/MapGenerator
    commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
    path: src/ts/impl/streamlines.ts
    lines:
      - 159
      - 214
    sha256: e34a7c02a8ff1dddd7f4d1a12f7d1f612fa44ca44cbc33774b00678dd397bd61
    licence: LGPL-3.0
    note: getBestNextPoint in streamlines.ts
  - kind: code
    repo: ProbableTrain/MapGenerator
    commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
    path: src/ts/impl/streamlines.ts
    lines:
      - 450
      - 506
    sha256: 18598f1c0c2bca16582b47e6aa8ea01dc7fc725d569c0707837b14f193495c0c
    licence: LGPL-3.0
    note: integrateStreamline in streamlines.ts
implementations:
  - id: probabletrain-mapgenerator
    variant: ProbableTrain map generator
    repo: ProbableTrain/MapGenerator
    commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
    tech: TypeScript
    licence: LGPL-3.0
    summary: ProbableTrain's map generator sums weighted grid and radial basis tensors (with rotational noise in parks), traces major and minor streamlines with a Runge-Kutta integrator while a spatial grid enforces separation, and joins dangling ends to nearby points.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/tensor_field.ts
        lines:
          - 21
          - 56
        sha256: 372502ef4924337caadb5abbf240da1b067b4c223b94eb4288267b61bc89f3bc
        licence: LGPL-3.0
        note: TensorField in tensor_field.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/tensor_field.ts
        lines:
          - 85
          - 133
        sha256: fc78e16b7a10e95eb3370ac9a13217641b40d2c00b52561de8c6fbb4fafb1974
        licence: LGPL-3.0
        note: samplePoint in tensor_field.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/basis_field.ts
        lines:
          - 49
          - 53
        sha256: 40296af0d25cb50bbdd5aadcae37791fcb6734d88a2d983a14018b5e3fd2994e
        licence: LGPL-3.0
        note: getWeightedTensor in basis_field.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/basis_field.ts
        lines:
          - 85
          - 139
        sha256: 9e9d09ab9692cc0479ece4dcffd3163e7597c49c2719494a805c99af4015f74c
        licence: LGPL-3.0
        note: getTensorWeight in basis_field.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/integrator.ts
        lines:
          - 5
          - 42
        sha256: e071bba8e82389f348d0070312ad134f94807c95121da3221629d3d2136cf201
        licence: LGPL-3.0
        note: RK4Integrator in integrator.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/grid_storage.ts
        lines:
          - 18
          - 57
        sha256: 5b1fc00d213c146feca2dded45f82bfe8a685e994740f233b1b4af350091ea75
        licence: LGPL-3.0
        note: addSample in grid_storage.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/grid_storage.ts
        lines:
          - 66
          - 103
        sha256: cf7709e5339ea9cfda7d7c189fb0b15cf5e363d593f6f84730293f0f06338495
        licence: LGPL-3.0
        note: isValidSample in grid_storage.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/grid_storage.ts
        lines:
          - 111
          - 156
        sha256: 60da5cf62de4717b42732d5401db96a445f8b565c0fd8d3e2e6ee432b926a2f6
        licence: LGPL-3.0
        note: getNearbyPoints in grid_storage.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/streamlines.ts
        lines:
          - 34
          - 90
        sha256: 304618f37e1c081e678eba90b3fa096fb6e494df4e7dfafec83d553807188c61
        licence: LGPL-3.0
        note: SEED_AT_ENDPOINTS in streamlines.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/streamlines.ts
        lines:
          - 95
          - 152
        sha256: a6200a38ed0883dff547382f9baf9a70af9f2427af2285b89ea0553692b4977b
        licence: LGPL-3.0
        note: joinDanglingStreamlines in streamlines.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/streamlines.ts
        lines:
          - 159
          - 214
        sha256: e34a7c02a8ff1dddd7f4d1a12f7d1f612fa44ca44cbc33774b00678dd397bd61
        licence: LGPL-3.0
        note: getBestNextPoint in streamlines.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/streamlines.ts
        lines:
          - 219
          - 255
        sha256: d639457735997c878c2a3fb55f12f6f31089f348b222df40be635ec752dbd09e
        licence: LGPL-3.0
        note: createAllStreamlines in streamlines.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/streamlines.ts
        lines:
          - 262
          - 295
        sha256: dc86e7257c81145e3a886a1de3ba90a2a16306dbe747cf81b505a72e63b0a154
        licence: LGPL-3.0
        note: validStreamline in streamlines.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/streamlines.ts
        lines:
          - 393
          - 444
        sha256: 187eee478848a248bf223e2c4c7201679098318408a3fe6f411f884ab966a7e2
        licence: LGPL-3.0
        note: streamlineTurned in streamlines.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/streamlines.ts
        lines:
          - 450
          - 506
        sha256: 18598f1c0c2bca16582b47e6aa8ea01dc7fc725d569c0707837b14f193495c0c
        licence: LGPL-3.0
        note: integrateStreamline in streamlines.ts
  - id: bridge-mind-leonida
    variant: Leonida city generator
    repo: bridge-mind/leonida
    commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
    tech: TypeScript
    licence: MIT
    summary: Leonida takes a hand-authored list of axis-aligned road lines, builds a road graph and meshes, finds the blocks between roads per district and fills them with towers or perimeter buildings depending on district style.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/world/CityGenerator.ts
        lines:
          - 56
          - 99
        sha256: eb0490cb96d9d271530c9309fae44bdb5293e1577bb5918120d219e52e220c8a
        licence: MIT
        note: generateCity in CityGenerator.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/world/RoadGraphBuilder.ts
        lines:
          - 77
          - 116
        sha256: cd4fb2dfd787613c7bac663b8fe4830d1bb56663d619f452117209ce7d647b01
        licence: MIT
        note: elevationAt in RoadGraphBuilder.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/world/city/RoadMeshes.ts
        lines:
          - 71
          - 102
        sha256: 440e76f850918d18dc9631b6c811d59dcb9a41130cf7991df254dbfb1d2c67da
        licence: MIT
        note: buildEdge in RoadMeshes.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/world/city/RoadMeshes.ts
        lines:
          - 202
          - 213
        sha256: 658f4c2769859a9bfa6af1b9da8b54087b00fabe9605655a7ae7bf7de0c8f338
        licence: MIT
        note: buildNode in RoadMeshes.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/world/city/Blocks.ts
        lines:
          - 43
          - 100
        sha256: 301370a39a3f40a3b188c146be917e89101a6cc86fa0580aec9ba714143b272c
        licence: MIT
        note: findBlocks in Blocks.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/world/city/Blocks.ts
        lines:
          - 106
          - 149
        sha256: 87859869be0e23932d1959ada26b6332d4112d4c47c44096cfadb161ed40e3da
        licence: MIT
        note: fillBlocks in Blocks.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/world/city/Blocks.ts
        lines:
          - 152
          - 195
        sha256: 5f6cef319b1619aed253ace540472a287f5f8a0c8cd73d8bf11bc5f1101ae2a2
        licence: MIT
        note: stackContainers in Blocks.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/world/city/Blocks.ts
        lines:
          - 197
          - 240
        sha256: c37d3b13ba779197180b95d2be9c91d607b2421bd64cab8cdb38bbb78ebeb202
        licence: MIT
        note: fillPerimeter in Blocks.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/world/city/Blocks.ts
        lines:
          - 255
          - 276
        sha256: c2ff8fbec9feca23835a17d954bd3a1f140b9fc188b8c6ed419b331a126cac5a
        licence: MIT
        note: fillTowers in Blocks.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/gfx/BuildingBuilder.ts
        lines:
          - 42
          - 100
        sha256: f314e7adc1330bde6b7aa7a77dfd397c254d99bd3fee4b4ab8b776b02cf27a8e
        licence: MIT
        note: addBuilding in BuildingBuilder.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/gfx/BuildingBuilder.ts
        lines:
          - 101
          - 148
        sha256: 9a768a8526eaa141ecef0307ebad896e0bed99242acd4e6dacae0e354d599d68
        licence: MIT
        note: footprint in BuildingBuilder.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/gfx/BuildingBuilder.ts
        lines:
          - 182
          - 224
        sha256: 106bbd5353b2b5e3b4171b8154bad201d210b71304d2719ee2b745f2e3883994
        licence: MIT
        note: highRise in BuildingBuilder.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/gfx/BuildingBuilder.ts
        lines:
          - 271
          - 292
        sha256: 369b54bebe603c84c1e65abdaf3f46c4eea411fd942aa0f3b3947bf79cb49485
        licence: MIT
        note: industrial in BuildingBuilder.ts
related:
  - procedural.lot-and-facade-buildings
  - procedural.poisson-disk-sampling
  - procedural.fractal-noise
  - terrain.world-map-generation
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "Terrain and water data, which the field avoids rather than reshapes."
  - "Hand-placed main roads, kept as fixed constraints for the streamlines."
---

## Inputs and assumptions

A land mask (coast, rivers), a set of basis fields (grids with an angle, radial fields with a centre), each with a size and decay, separation distances for major and minor roads, a step length and a lookahead distance.

## Reference mechanism

A 2D symmetric tensor field gives every point two perpendicular directions: a major and a minor eigenvector. A grid basis field contributes a constant orientation; a radial field contributes directions around a centre. Each field's tensor is weighted by distance from its centre relative to its size with a decay exponent, and the weighted tensors are summed, so a downtown grid at one angle blends smoothly into a ring road around a plaza. Inside parks a noise-driven rotation is applied for organic paths; off land the tensor is zero, which stops roads. Roads are streamlines of this field. Seeds are chosen (partly from the ends of existing roads) and each seed is integrated forwards and backwards with a fourth-order Runge-Kutta step along the major or minor direction, keeping a consistent sign so the line does not flip back. Points are stored in a grid; a new point is rejected if it comes within the separation distance of a road of the same kind, and the line stops when it leaves the map, hits a degenerate point, or turns back on itself. Afterwards dangling ends look ahead for the best nearby point in the forward direction and join to it, so roads end at junctions rather than stopping in mid-air. Because major and minor roads follow perpendicular directions, they cross at right angles.

## Data contract

Tensor: (r, [cos 2θ, sin 2θ]) with sum and rotate. Basis field: centre, size, decay, getWeightedTensor(point). Streamline params: dsep, dtest, dstep, dlookahead, dcirclejoin, joinangle, collideEarly. Output: polylines of major and minor roads, later turned into a graph of nodes and edges.

## Implementation sequence

1. Place grid and radial basis fields and sum their weighted tensors, zeroing off land.
2. Pick seeds and integrate streamlines in both directions with RK4 along major or minor eigenvectors.
3. Reject points closer than the separation to existing roads using a spatial grid.
4. Stop at map edges, degenerate points and when the line turns back.
5. Join dangling ends to the nearest suitable point ahead.
6. Repeat for main roads, major roads and minor roads with decreasing separation, then build the road graph.

## Pitfalls and failure modes

Eigenvectors have no sign; without keeping the previous direction, integration reverses at random. Degenerate points where fields cancel create spirals; detect and stop there. Too small a lookahead leaves many dead ends. Separation checks only against the same road type allow parallel major and minor roads to overlap.

## Performance notes

Generation takes a fraction of a second to a few seconds for a city, dominated by grid lookups during integration. No numbers were measured for this card.

## Test vectors

A single grid field at angle 0 gives major roads along x and minor roads along y. A radial field gives concentric rings and spokes around its centre. Two roads closer than dsep are not both kept.

## Alternatives

L-system road growth (Parish and Müller) extends roads by rules and local constraints. Hand-drawn road lines with automatic block filling, as in Leonida, give designers full control. Voronoi-based street layouts suit old towns.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: ProbableTrain/MapGenerator (LGPL-3.0), bridge-mind/leonida (MIT), read at the pinned commits above. This card is the registry's own description of that code.
