---
id: procedural.lot-and-facade-buildings
title: Buildings from city blocks, lots and facade plans
summary: "Turn a road graph into buildings: find the enclosed polygons, shrink them away from roads, subdivide them into lots above a minimum area, then extrude each lot and plan its facades by fitting panel widths and adding a roof."
domain: procedural
tags:
  - building-generation
  - facades
  - polygons
  - city-generation
  - procedural
  - discovered-via-blueprintbin
status: draft
diagram:
  file: lot-and-facade-buildings.svg
  alt: 'Outline of Buildings from city blocks, lots and facade plans. Left: the 6 steps of the implementation sequence in order, from "Find all faces of the road graph with rightmost-turn walks" to "Add a flat, gabled or hipped roof from the footprint". Right: the 2 implementations the card compares: ProbableTrain map generator (ProbableTrain/MapGenerator), ProceduralToolkit buildings (Syomus/ProceduralToolkit). Bottom: the main cost note.'
references:
  - kind: code
    repo: ProbableTrain/MapGenerator
    commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
    path: src/ts/impl/polygon_finder.ts
    lines:
      - 73
      - 130
    sha256: c999ebe424e601671b9116739036bd6cd9a77a3f352a705ebe80f95d961989ee
    licence: LGPL-3.0
    note: stepShrink in polygon_finder.ts
  - kind: code
    repo: ProbableTrain/MapGenerator
    commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
    path: src/ts/impl/polygon_finder.ts
    lines:
      - 135
      - 184
    sha256: 75721dcf60996b4f5a059d3702ee8a1946acddf688e962ff915668aeffac3e10
    licence: LGPL-3.0
    note: stepDivide in polygon_finder.ts
  - kind: code
    repo: ProbableTrain/MapGenerator
    commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
    path: src/ts/ui/buildings.ts
    lines:
      - 113
      - 163
    sha256: 2723ff504c4fe97ecbd364e1fd908c0cc78838c5ee554ebbf66c73f8cc48655f
    licence: LGPL-3.0
    note: generate in buildings.ts
  - kind: code
    repo: Syomus/ProceduralToolkit
    commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
    path: Samples/Buildings/Runtime/ProceduralFacadePlanner.cs
    lines:
      - 11
      - 50
    sha256: b3d50295a609e4f4ca28b5a4617e1e10060887fe1108afd37dddca4f88481678
    licence: MIT
    note: Plan in ProceduralFacadePlanner.cs
  - kind: code
    repo: Syomus/ProceduralToolkit
    commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
    path: Samples/Buildings/Runtime/ProceduralFacadePlanner.cs
    lines:
      - 208
      - 233
    sha256: 86835f5121c3142cf983ebeddaa2ac389db4d6aad754a91afacda1cf13790f20
    licence: MIT
    note: DivideFacade in ProceduralFacadePlanner.cs
implementations:
  - id: probabletrain-mapgenerator
    variant: ProbableTrain map generator
    repo: ProbableTrain/MapGenerator
    commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
    tech: TypeScript
    licence: LGPL-3.0
    summary: The map generator finds polygons in the road graph by always taking the rightmost turn, shrinks them inward by a spacing, recursively splits them into lots above a minimum area (sometimes leaving them whole), and extrudes lots with heights for the 2D and 3D model views.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/graph.ts
        lines:
          - 27
          - 80
        sha256: 98055a346309f94706bcb8883a3fec3c08516a0871839672d088e1ecd903f327
        licence: LGPL-3.0
        note: Node in graph.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/graph.ts
        lines:
          - 81
          - 121
        sha256: b55f54ada4f88671ab681060003193b539b02a93938476a06f80c666241de3ba
        licence: LGPL-3.0
        note: deleteDanglingNodes in graph.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/graph.ts
        lines:
          - 126
          - 175
        sha256: 6f70c2171ffcd7cffd65cddb2ceb19033e18fbbf544305ce57c5e3dc329033a5
        licence: LGPL-3.0
        note: getNodesAlongSegment in graph.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/graph.ts
        lines:
          - 177
          - 233
        sha256: c242b21e7b8c53177e7a70a478f08b3cf43decea28a4d6fffbf13e5fae521eb3
        licence: LGPL-3.0
        note: fuzzySegmentsEqual in graph.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/polygon_finder.ts
        lines:
          - 17
          - 68
        sha256: 63e3fe8b5bdad42533edd0ece64e00acc1889defaf891b97d1b569d882067e43
        licence: LGPL-3.0
        note: update in polygon_finder.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/polygon_finder.ts
        lines:
          - 73
          - 130
        sha256: c999ebe424e601671b9116739036bd6cd9a77a3f352a705ebe80f95d961989ee
        licence: LGPL-3.0
        note: stepShrink in polygon_finder.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/polygon_finder.ts
        lines:
          - 135
          - 184
        sha256: 75721dcf60996b4f5a059d3702ee8a1946acddf688e962ff915668aeffac3e10
        licence: LGPL-3.0
        note: stepDivide in polygon_finder.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/polygon_finder.ts
        lines:
          - 186
          - 243
        sha256: cfc442444cd3a71ce507ae8598516c92accfad241148434aa6f15bb7c7d3810d
        licence: LGPL-3.0
        note: getRightmostNode in polygon_finder.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/polygon_util.ts
        lines:
          - 123
          - 162
        sha256: 78edde0e6ab82d1d3307161d578a17525890f2011da38733d0050c722501b496
        licence: LGPL-3.0
        note: resizeGeometry in polygon_util.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/impl/polygon_util.ts
        lines:
          - 194
          - 220
        sha256: 6472a5fb0caa98577425a4358d3afdfff5fcf8dd7f009229b87da30f1b8f8caf
        licence: LGPL-3.0
        note: polygonToJts in polygon_util.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/ui/buildings.ts
        lines:
          - 10
          - 63
        sha256: c158be489c0e20c2d12f0337e767d6caf2852290af27f836cf6aeee5d5f5d7dc
        licence: LGPL-3.0
        note: heightVectorToScreen in buildings.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/ui/buildings.ts
        lines:
          - 65
          - 107
        sha256: 44358c3bc9dfba0c2ee814535904296e0fc2e784abc2bbb5a72c2db37cbfb848
        licence: LGPL-3.0
        note: getBuildingSides in buildings.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/ui/buildings.ts
        lines:
          - 113
          - 163
        sha256: 2723ff504c4fe97ecbd364e1fd908c0cc78838c5ee554ebbf66c73f8cc48655f
        licence: LGPL-3.0
        note: generate in buildings.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/model_generator.ts
        lines:
          - 18
          - 58
        sha256: 6cd3f205af3a00f0ad56c131830175848e92a320fc176f8e7bfe712fed56e7a5
        licence: LGPL-3.0
        note: getSTL in model_generator.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/model_generator.ts
        lines:
          - 69
          - 119
        sha256: 8e867fa0ae9dab629ea245b7a610b60f50a327cbc1c28182d2900370fcfe964b
        licence: LGPL-3.0
        note: ADD_ROADS in model_generator.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/model_generator.ts
        lines:
          - 121
          - 162
        sha256: 13dd1a25fba4b73734a1f2357f4178d2882b997379d6c6b766340abbf9328576
        licence: LGPL-3.0
        note: ADD_BUILDINGS in model_generator.ts
      - kind: code
        repo: ProbableTrain/MapGenerator
        commit: f487e4cee321d105d5b0e14258363fa8b4d004ef
        path: src/ts/model_generator.ts
        lines:
          - 168
          - 203
        sha256: a8f88ed23069ee954c0f27514c6488064a2d8a905b78cfda5de22f66e7df5be0
        licence: LGPL-3.0
        note: polygonToMesh in model_generator.ts
  - id: syomus-proceduraltoolkit
    variant: ProceduralToolkit buildings
    repo: Syomus/ProceduralToolkit
    commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
    tech: C#
    licence: MIT
    summary: ProceduralToolkit plans each facade of a foundation polygon by fitting narrow and wide panels to the wall width with a knapsack, leaves buffer space at concave corners, stacks socle, floors and attic, and builds flat, gabled or hipped roofs.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: Syomus/ProceduralToolkit
        commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
        path: Runtime/Buildings/BuildingGenerator.cs
        lines:
          - 35
          - 68
        sha256: 485d623fd8a801f848cea4a5f6df57eb28b9e73584458e749f4509e7a573c57a
        licence: MIT
        note: Generate in BuildingGenerator.cs
      - kind: code
        repo: Syomus/ProceduralToolkit
        commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
        path: Runtime/Buildings/BuildingGenerator.cs
        lines:
          - 70
          - 111
        sha256: 66bf829d72cd6c288fb85cb24182d39c8f7a1545e73a03851d733293ee06dce3
        licence: MIT
        note: Config in BuildingGenerator.cs
      - kind: code
        repo: Syomus/ProceduralToolkit
        commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
        path: Samples/Buildings/Runtime/ProceduralFacadePlanner.cs
        lines:
          - 11
          - 50
        sha256: b3d50295a609e4f4ca28b5a4617e1e10060887fe1108afd37dddca4f88481678
        licence: MIT
        note: Plan in ProceduralFacadePlanner.cs
      - kind: code
        repo: Syomus/ProceduralToolkit
        commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
        path: Samples/Buildings/Runtime/ProceduralFacadePlanner.cs
        lines:
          - 52
          - 91
        sha256: 23339540f91137e7fc13765d4fdf6adf68e86bdd4b5b0f6438811dfd039ae753
        licence: MIT
        note: SetupConstructors in ProceduralFacadePlanner.cs
      - kind: code
        repo: Syomus/ProceduralToolkit
        commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
        path: Samples/Buildings/Runtime/ProceduralFacadePlanner.cs
        lines:
          - 155
          - 206
        sha256: 5e5c354af58c0adc4ed523f77cd8dad8c22cecc8b24536d163a4b53d534fd86d
        licence: MIT
        note: CreateNormalFacadeVertical in ProceduralFacadePlanner.cs
      - kind: code
        repo: Syomus/ProceduralToolkit
        commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
        path: Samples/Buildings/Runtime/ProceduralFacadePlanner.cs
        lines:
          - 208
          - 233
        sha256: 86835f5121c3142cf983ebeddaa2ac389db4d6aad754a91afacda1cf13790f20
        licence: MIT
        note: DivideFacade in ProceduralFacadePlanner.cs
      - kind: code
        repo: Syomus/ProceduralToolkit
        commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
        path: Samples/Buildings/Runtime/ProceduralFacadePlanner.cs
        lines:
          - 235
          - 272
        sha256: b7251de03d00c0fb791f1b0da835e0877c02d82db54d6e73a793685c3bf053cf
        licence: MIT
        note: Construct in ProceduralFacadePlanner.cs
      - kind: code
        repo: Syomus/ProceduralToolkit
        commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
        path: Samples/Buildings/Runtime/ProceduralFacadeConstructor.cs
        lines:
          - 19
          - 67
        sha256: 311d75b05048fc2822b0136dd03606f69686ce04b3058c2a2b4a300f652d590a
        licence: MIT
        note: Construct in ProceduralFacadeConstructor.cs
      - kind: code
        repo: Syomus/ProceduralToolkit
        commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
        path: Samples/Buildings/Runtime/ProceduralFacadeConstructor.cs
        lines:
          - 69
          - 90
        sha256: 09879def3f40b08d6d4b0cf4102b94633c5935b5a31bac767c5497d773c78fc9
        licence: MIT
        note: ConstructLayout in ProceduralFacadeConstructor.cs
      - kind: code
        repo: Syomus/ProceduralToolkit
        commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
        path: Samples/Buildings/Runtime/ProceduralFacadeElements.cs
        lines:
          - 22
          - 57
        sha256: 69ff8a55c968cb646deea8e1feab4169d6bf596496986dac0e3dc7f1b130bef4
        licence: MIT
        note: WindowDepth in ProceduralFacadeElements.cs
      - kind: code
        repo: Syomus/ProceduralToolkit
        commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
        path: Samples/Buildings/Runtime/ProceduralFacadeElements.cs
        lines:
          - 102
          - 150
        sha256: f0fc79eb8ab528a733bcf192a525630321026d46919092f13898f249098cd46f
        licence: MIT
        note: Window in ProceduralFacadeElements.cs
      - kind: code
        repo: Syomus/ProceduralToolkit
        commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
        path: Samples/Buildings/Runtime/ProceduralFacadeElements.cs
        lines:
          - 402
          - 440
        sha256: a1a664566322990305af614ed2d20850c03119e5a958181ca515401e795e7852
        licence: MIT
        note: Entrance in ProceduralFacadeElements.cs
      - kind: code
        repo: Syomus/ProceduralToolkit
        commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
        path: Samples/Buildings/Runtime/ProceduralFacadeElements.cs
        lines:
          - 542
          - 559
        sha256: 6501e594d086723779a5299706a54379d565143c3fde0c670570fc542e4fb5c9
        licence: MIT
        note: ProceduralWindow in ProceduralFacadeElements.cs
      - kind: code
        repo: Syomus/ProceduralToolkit
        commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
        path: Runtime/Buildings/ProceduralRoofs.cs
        lines:
          - 7
          - 49
        sha256: bbe9c035fe47d2caef883d36c6b679df27fc4a162fa59e4d999dce01186bcf35
        licence: MIT
        note: ConstructRoofBase in ProceduralRoofs.cs
      - kind: code
        repo: Syomus/ProceduralToolkit
        commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
        path: Runtime/Buildings/ProceduralRoofs.cs
        lines:
          - 51
          - 103
        sha256: 892b011bbb2d86cb643b207d47c231e4854d2934012f9c37c80d297e85e9d236
        licence: MIT
        note: ConstructGableDraft in ProceduralRoofs.cs
      - kind: code
        repo: Syomus/ProceduralToolkit
        commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
        path: Runtime/Buildings/ProceduralRoofs.cs
        lines:
          - 106
          - 157
        sha256: 8ea5c7fbde0a55d6e7f833218ae542c5cee03a4bb48828b2560298fcaea7c9d2
        licence: MIT
        note: ProceduralHippedRoof in ProceduralRoofs.cs
      - kind: code
        repo: Syomus/ProceduralToolkit
        commit: 7817fc51e43917c4a66ced39d7c6b0208e9924e2
        path: Runtime/Buildings/ProceduralRoofs.cs
        lines:
          - 160
          - 194
        sha256: caf88685af261252062e80c612fdac9b417c0cee2f1950e390e419df96d1c4eb
        licence: MIT
        note: ProceduralGabledRoof in ProceduralRoofs.cs
related:
  - procedural.tensor-field-streets
  - geometry.ear-clipping-triangulation
  - procedural.rule-based-autotiling
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The road graph. Lots are shrunk away from roads, never the reverse."
  - "Hand-placed landmark buildings, kept out of lot subdivision."
---

## Inputs and assumptions

A road graph (nodes and edges), a shrink spacing, a minimum lot area, a chance to leave a block undivided, floor height, panel widths and roof types.

## Reference mechanism

First find blocks. Starting from each directed edge of the road graph, walk forward and at every node take the rightmost outgoing edge; returning to the start encloses one face, and doing this for every unused directed edge finds all faces. Faces that are too small or too large are dropped. Each block polygon is shrunk inward by a spacing so buildings sit back from the road. Then lots: a polygon is split along a line roughly across its longest dimension, and the pieces are split again until a split would make a piece smaller than the minimum area; a random chance leaves some blocks whole for parks or large buildings. Each lot becomes a footprint. ProceduralToolkit plans the walls of a footprint one facade at a time: the usable width is the wall length minus a buffer at any concave corner, and a knapsack over the allowed panel widths (narrow and wide) chooses how many of each fit best, with any remainder absorbed by stretching. The facade is stacked vertically as a socle (ground course), repeated floors of fixed height with windows, balconies or an entrance, and an attic. Finally a roof is built from the footprint: flat roofs tessellate the outline, while gabled and hipped roofs raise ridges from it.

## Data contract

Graph: nodes with neighbour lists. Polygon finder: findPolygons(), shrink(spacing), divide(minArea, chanceNoDivide). Building: footprint polygon, floor count, facade plan per edge as a list of panel sizes, roof type. Panel sizes: narrow 2.5 m, wide 3 m; socle 1 m, floor 2.5 m, attic 1 m in ProceduralToolkit.

## Implementation sequence

1. Find all faces of the road graph with rightmost-turn walks.
2. Drop faces that are too small or too large and shrink the rest inward.
3. Recursively split blocks into lots until the minimum area, occasionally leaving one whole.
4. Give each lot a height and extrude walls.
5. Plan each facade by fitting panel widths with a knapsack and stack socle, floors and attic.
6. Add a flat, gabled or hipped roof from the footprint.

## Pitfalls and failure modes

Rightmost-turn walks need edges sorted by angle at each node; unsorted edges give nonsense faces. Shrinking concave polygons can produce self-intersections; use a robust offset. Splitting along arbitrary lines creates sliver lots; split across the longest axis and reject thin pieces. Panels that ignore concave corners collide with the adjacent wall.

## Performance notes

Polygon finding is linear in edges; subdivision and extrusion are fast enough for whole cities in a second or two. No numbers were measured for this card.

## Test vectors

A square block of 40 by 40 m with minimum lot area 300 m² splits into lots of at least 300 m². A 9 m convex wall fits three narrow panels (7.5 m) with 1.5 m remainder or three wide panels exactly; the knapsack picks the three wide panels. A triangle road loop yields one face plus the outer face.

## Alternatives

Shape grammars (CGA) describe buildings with split rules and give designers fine control. Wave function collapse can assemble buildings from modular pieces. Hand-modelled building kits placed on generated lots are common in games.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: ProbableTrain/MapGenerator (LGPL-3.0), Syomus/ProceduralToolkit (MIT), read at the pinned commits above. This card is the registry's own description of that code.
