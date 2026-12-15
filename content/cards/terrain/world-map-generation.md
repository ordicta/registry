---
id: terrain.world-map-generation
title: World map from elevation, wind and rain
summary: "Build a whole map from a mesh: set elevation from coast and mountain distance, carry humidity across it in wind order so mountains cast rain shadows, then route rivers downhill and pick biomes from moisture and height."
domain: terrain
tags:
  - world-map
  - biomes
  - rainfall
  - rivers
  - worldgen
  - discovered-via-blueprintbin
status: draft
diagram:
  file: world-map-generation.svg
  alt: 'Outline of World map from elevation, wind and rain. Left: the 6 steps of the implementation sequence in order, from "Scatter points and triangulate them" to "Draw edges whose flow passes a threshold as rivers, thicker with more flow". Right: the 2 implementations the card compares: mapgen4 wind-ordered rainfall (redblobgames/mapgen4), libtcod worldgen demo (libtcod/libtcod). Bottom: the main cost note.'
references:
  - kind: code
    repo: redblobgames/mapgen4
    commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
    path: mesh.ts
    lines:
      - 17
      - 36
    sha256: 1e79bda97f2a2e6f28a3e656b9196a10344b3fead2784e4a1d9787a1fe23aef0
    licence: Apache-2.0
    note: makeMesh in mesh.ts
  - kind: code
    repo: redblobgames/mapgen4
    commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
    path: generate-points.ts
    lines:
      - 39
      - 72
    sha256: 6c44ae98f916677da139c1a86ae7525dcbe28c015384bbf2076500358b949aa0
    licence: Apache-2.0
    note: choosePoints in generate-points.ts
  - kind: code
    repo: redblobgames/mapgen4
    commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
    path: map.ts
    lines:
      - 40
      - 55
    sha256: befbb0ed297a0b0e019232a9d79b8eabd601803abf9d047e33cf611bca5ff71d
    licence: Apache-2.0
    note: calculateMountainDistance in map.ts
  - kind: code
    repo: redblobgames/mapgen4
    commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
    path: map.ts
    lines:
      - 201
      - 240
    sha256: e98ec959ca7eb50261979464f18848fe4e766c4a659820c84b1677c962384ea3
    licence: Apache-2.0
    note: assignRegionElevation in map.ts
  - kind: code
    repo: redblobgames/mapgen4
    commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
    path: map.ts
    lines:
      - 242
      - 290
    sha256: 59c35de43e36dc337ee1bed46c0d07133a22970319a71061b66c3abd7523e9a2
    licence: Apache-2.0
    note: assignRainfall in map.ts
  - kind: code
    repo: redblobgames/mapgen4
    commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
    path: map.ts
    lines:
      - 292
      - 297
    sha256: 3dc4fdeef08405ba4c18c64fedd42dbe13b7ec3508c59bff353c04d6085d0e24
    licence: Apache-2.0
    note: assignRivers in map.ts
  - kind: code
    repo: redblobgames/mapgen4
    commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
    path: map.ts
    lines:
      - 349
      - 384
    sha256: d66acaf37e7a31b10c5dada4473833448ce03248a4c99b467a0fb0249a5eefb8
    licence: Apache-2.0
    note: assignMoisture in map.ts
implementations:
  - id: redblobgames-mapgen4
    variant: mapgen4 wind-ordered rainfall
    repo: redblobgames/mapgen4
    commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
    tech: TypeScript
    licence: Apache-2.0
    summary: "Red Blob Games' mapgen4 works on a Delaunay mesh: regions take the mean elevation of their triangles, rainfall is computed by visiting regions sorted along the wind direction and averaging humidity from upwind neighbours, and rivers follow downslope triangles."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: redblobgames/mapgen4
        commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
        path: mesh.ts
        lines:
          - 17
          - 36
        sha256: 1e79bda97f2a2e6f28a3e656b9196a10344b3fead2784e4a1d9787a1fe23aef0
        licence: Apache-2.0
        note: makeMesh in mesh.ts
      - kind: code
        repo: redblobgames/mapgen4
        commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
        path: mesh.ts
        lines:
          - 47
          - 62
        sha256: b82f5df39a00bf1fd0bff9c2a5057e2837727c105d6b7973af584460f8b368ce
        licence: Apache-2.0
        note: t_peaks in mesh.ts
      - kind: code
        repo: redblobgames/mapgen4
        commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
        path: generate-points.ts
        lines:
          - 39
          - 72
        sha256: 6c44ae98f916677da139c1a86ae7525dcbe28c015384bbf2076500358b949aa0
        licence: Apache-2.0
        note: choosePoints in generate-points.ts
      - kind: code
        repo: redblobgames/mapgen4
        commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
        path: map.ts
        lines:
          - 40
          - 55
        sha256: befbb0ed297a0b0e019232a9d79b8eabd601803abf9d047e33cf611bca5ff71d
        licence: Apache-2.0
        note: calculateMountainDistance in map.ts
      - kind: code
        repo: redblobgames/mapgen4
        commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
        path: map.ts
        lines:
          - 60
          - 80
        sha256: 87be5d4c90f80615dff4395b747f8358d93ef1523d152605538d9636aa976d71
        licence: Apache-2.0
        note: precalculateNoise in map.ts
      - kind: code
        repo: redblobgames/mapgen4
        commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
        path: map.ts
        lines:
          - 83
          - 116
        sha256: 65ed45f031021efa490dbbee23eb1f31aa02de95474b3135d15a94980fac4562
        licence: Apache-2.0
        note: windAngleDeg in map.ts
      - kind: code
        repo: redblobgames/mapgen4
        commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
        path: map.ts
        lines:
          - 132
          - 165
        sha256: 59f49bd25e76a626caeb3e4aef46ff91ad0759cc450f9decc7222823552bf902
        licence: Apache-2.0
        note: constraintAt in map.ts
      - kind: code
        repo: redblobgames/mapgen4
        commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
        path: map.ts
        lines:
          - 26
          - 28
        sha256: ba50627b14063f94eaeed2af01f1eacd6fb86dd778b10ce7ac830e92e88c4b3c
        licence: Apache-2.0
        note: mountain in map.ts
      - kind: code
        repo: redblobgames/mapgen4
        commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
        path: map.ts
        lines:
          - 166
          - 199
        sha256: fef99cf8d4937513979cdba63ac4c18c3e00cc60e02aa0c6ffcc17d108e1bf26
        licence: Apache-2.0
        note: mountain_slope in map.ts
      - kind: code
        repo: redblobgames/mapgen4
        commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
        path: map.ts
        lines:
          - 201
          - 240
        sha256: e98ec959ca7eb50261979464f18848fe4e766c4a659820c84b1677c962384ea3
        licence: Apache-2.0
        note: assignRegionElevation in map.ts
      - kind: code
        repo: redblobgames/mapgen4
        commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
        path: map.ts
        lines:
          - 242
          - 290
        sha256: 59c35de43e36dc337ee1bed46c0d07133a22970319a71061b66c3abd7523e9a2
        licence: Apache-2.0
        note: assignRainfall in map.ts
      - kind: code
        repo: redblobgames/mapgen4
        commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
        path: map.ts
        lines:
          - 292
          - 297
        sha256: 3dc4fdeef08405ba4c18c64fedd42dbe13b7ec3508c59bff353c04d6085d0e24
        licence: Apache-2.0
        note: assignRivers in map.ts
      - kind: code
        repo: redblobgames/mapgen4
        commit: 860a3ae1c3594abbbf6fc1536ea52500d555119b
        path: map.ts
        lines:
          - 349
          - 384
        sha256: d66acaf37e7a31b10c5dada4473833448ce03248a4c99b467a0fb0249a5eefb8
        licence: Apache-2.0
        note: assignMoisture in map.ts
  - id: libtcod-libtcod
    variant: libtcod worldgen demo
    repo: libtcod/libtcod
    commit: 6168f3f432ca449f98ef7217460200fa0086a82e
    tech: C++
    licence: BSD-3-Clause
    summary: "libtcod's world generator works on a heightmap: it rescales heights so a chosen fraction is land, erodes and smooths, sweeps moisture along north and south winds that rains out on upward slopes, and looks up biomes from temperature and precipitation."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: libtcod/libtcod
        commit: 6168f3f432ca449f98ef7217460200fa0086a82e
        path: samples/worldgen/util_worldgen.cpp
        lines:
          - 45
          - 91
        sha256: aa5d3d4c8c1788f690e5506face23d62b377717faa2d2e560bd2a81bd26dbbeb
        licence: BSD-3-Clause
        note: biomeDiagram in util_worldgen.cpp
      - kind: code
        repo: libtcod/libtcod
        commit: 6168f3f432ca449f98ef7217460200fa0086a82e
        path: samples/worldgen/util_worldgen.cpp
        lines:
          - 227
          - 258
        sha256: a21e94e4a497512c8b444fab3c1b236a5fb731243d8f450a0bb752c03f7c03c9
        licence: BSD-3-Clause
        note: getPrecipitations in util_worldgen.cpp
      - kind: code
        repo: libtcod/libtcod
        commit: 6168f3f432ca449f98ef7217460200fa0086a82e
        path: samples/worldgen/util_worldgen.cpp
        lines:
          - 260
          - 298
        sha256: eaa2ad8265af9b7ea30fce98ab2f4269199570bc0fbaee9cf575b451df50831a
        licence: BSD-3-Clause
        note: setLandMass in util_worldgen.cpp
      - kind: code
        repo: libtcod/libtcod
        commit: 6168f3f432ca449f98ef7217460200fa0086a82e
        path: samples/worldgen/util_worldgen.cpp
        lines:
          - 300
          - 331
        sha256: 6558238612e13529a4b976994ea09e53fc303bb79ecb3e8a37235343b3f3cd3e
        licence: BSD-3-Clause
        note: buildBaseMap in util_worldgen.cpp
      - kind: code
        repo: libtcod/libtcod
        commit: 6168f3f432ca449f98ef7217460200fa0086a82e
        path: samples/worldgen/util_worldgen.cpp
        lines:
          - 354
          - 383
        sha256: abbf0e07558a722a413bbe1fcbbaccea2ff4423655c1c3204b6318bde52a2e85
        licence: BSD-3-Clause
        note: smoothMap in util_worldgen.cpp
      - kind: code
        repo: libtcod/libtcod
        commit: 6168f3f432ca449f98ef7217460200fa0086a82e
        path: samples/worldgen/util_worldgen.cpp
        lines:
          - 385
          - 444
        sha256: 0b93ce498fcca4bc0304ca9551469cd21e72623c84d8375503a59a9c382930ca
        licence: BSD-3-Clause
        note: erodeMap in util_worldgen.cpp
      - kind: code
        repo: libtcod/libtcod
        commit: 6168f3f432ca449f98ef7217460200fa0086a82e
        path: samples/worldgen/util_worldgen.cpp
        lines:
          - 451
          - 490
        sha256: 1fc87aa05fb95ce605a1e5239d5b7b3ced5daa24c284dd815b5ad8c352e5ccc8
        licence: BSD-3-Clause
        note: MUDSLIDE_COEF in util_worldgen.cpp
      - kind: code
        repo: libtcod/libtcod
        commit: 6168f3f432ca449f98ef7217460200fa0086a82e
        path: samples/worldgen/util_worldgen.cpp
        lines:
          - 676
          - 724
        sha256: cb9059b015949b1ef49171ab13874abf0ddd8353e8d4184120f41fef0fa5ab90
        licence: BSD-3-Clause
        note: generateRivers in util_worldgen.cpp
      - kind: code
        repo: libtcod/libtcod
        commit: 6168f3f432ca449f98ef7217460200fa0086a82e
        path: samples/worldgen/util_worldgen.cpp
        lines:
          - 725
          - 749
        sha256: 8b7f4f4eed1e28773f6cd943f9628f4653bdeab1f7646278335848f706b60119
        licence: BSD-3-Clause
        note: newNode in util_worldgen.cpp
      - kind: code
        repo: libtcod/libtcod
        commit: 6168f3f432ca449f98ef7217460200fa0086a82e
        path: samples/worldgen/util_worldgen.cpp
        lines:
          - 823
          - 846
        sha256: a3f4df3b5aff989885e48822dd914e4eba443d54d0fcb1e34207427cba1e03c9
        licence: BSD-3-Clause
        note: getClimateFromTemp in util_worldgen.cpp
      - kind: code
        repo: libtcod/libtcod
        commit: 6168f3f432ca449f98ef7217460200fa0086a82e
        path: samples/worldgen/util_worldgen.cpp
        lines:
          - 854
          - 913
        sha256: 9f61d59cb56ed6cfc8219e013d79d9c86707482f81e9c4eb008b2e6003c98b54
        licence: BSD-3-Clause
        note: computePrecipitations in util_worldgen.cpp
      - kind: code
        repo: libtcod/libtcod
        commit: 6168f3f432ca449f98ef7217460200fa0086a82e
        path: samples/worldgen/util_worldgen.cpp
        lines:
          - 923
          - 964
        sha256: d6825654f0b973411585edc687e925e21eb510db1dff4d241a4165c0236fa7fc
        licence: BSD-3-Clause
        note: lowResMap in util_worldgen.cpp
      - kind: code
        repo: libtcod/libtcod
        commit: 6168f3f432ca449f98ef7217460200fa0086a82e
        path: samples/worldgen/util_worldgen.cpp
        lines:
          - 966
          - 1020
        sha256: 049834c6d75c8839d766dfbf43fe056b72bffbef276a849090f7bc332b084a85
        licence: BSD-3-Clause
        note: smoothPrecipitations in util_worldgen.cpp
      - kind: code
        repo: libtcod/libtcod
        commit: 6168f3f432ca449f98ef7217460200fa0086a82e
        path: samples/worldgen/util_worldgen.cpp
        lines:
          - 1022
          - 1054
        sha256: 941de547531facf4eb51be6ea4c984f86a83d95c11abeabc953fd895fc534b68
        licence: BSD-3-Clause
        note: computeTemperaturesAndBiomes in util_worldgen.cpp
      - kind: code
        repo: libtcod/libtcod
        commit: 6168f3f432ca449f98ef7217460200fa0086a82e
        path: samples/worldgen/util_worldgen.cpp
        lines:
          - 1105
          - 1119
        sha256: c82d06b8cbf2a559554c1d3973740fbeb13277491b1e6f0d3ffafb2039312858
        licence: BSD-3-Clause
        note: computeColors in util_worldgen.cpp
      - kind: code
        repo: libtcod/libtcod
        commit: 6168f3f432ca449f98ef7217460200fa0086a82e
        path: samples/worldgen/util_worldgen.cpp
        lines:
          - 1154
          - 1164
        sha256: d5b9a7726f01c62789efe6d1406f9b4cde9441852c74ca0895b2abd82976c229
        licence: BSD-3-Clause
        note: riverId in util_worldgen.cpp
      - kind: code
        repo: libtcod/libtcod
        commit: 6168f3f432ca449f98ef7217460200fa0086a82e
        path: samples/worldgen/util_worldgen.cpp
        lines:
          - 1192
          - 1251
        sha256: 8f198b8f81ed63c634a9752d0b459c35589c7c1fc970b10780f3ce3b2697b614
        licence: BSD-3-Clause
        note: generate in util_worldgen.cpp
related:
  - terrain.drainage-graph-erosion
  - geometry.delaunay-triangulation
  - procedural.fractal-noise
  - terrain.particle-hydraulic-erosion
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The seed and mesh resolution, so saved worlds regenerate the same way."
  - "Gameplay data placed on the map later, such as towns."
---

## Inputs and assumptions

A point set over the map (blue-noise points work well) triangulated into a mesh, or a plain heightmap. Parameters: wind angle, how much rain falls on uphill steps, land fraction, and noise settings for coasts and mountains.

## Reference mechanism

mapgen4 stores elevation on triangles and derives each region's elevation as the mean of the triangles around it, forcing a region to sit just below sea level if any of those triangles is water. Rainfall is the interesting part. All regions are sorted once by their position projected onto the wind direction, so every region is processed after the regions upwind of it. Each region's humidity starts as the average humidity of its upwind neighbours; air over the sea picks up moisture, and air that climbs loses some of it as rain on the windward side. By the time it crosses a range it is dry, so the lee side gets a rain shadow. Rivers come from assigning every triangle its steepest downslope neighbour, ordering triangles from low to high, and pushing accumulated moisture down that tree; edges with enough flow are drawn as rivers. libtcod reaches similar results on a grid: it builds a histogram of heights to find the level that leaves the requested fraction above water and rescales land and sea on either side of it, then sweeps moisture along columns from north and south, adding water over the sea and raining out an amount proportional to the upward slope, before smoothing precipitation and choosing biomes from a temperature by precipitation table.

## Data contract

Mesh: regions (points), triangles, half-edges with s_next_s and r_begin_s. Per-triangle elevation; per-region elevation, humidity and rainfall; per-triangle downslope edge, moisture and flow; per-edge flow for river drawing. Wind order: an index array of regions sorted by projected position.

## Implementation sequence

1. Scatter points and triangulate them.
2. Assign elevation from distance to coast and mountain peaks plus noise, on triangles, and average it to regions.
3. Sort regions along the wind vector.
4. In that order, set humidity from upwind neighbours, add moisture over water, and convert part of it to rainfall when the region is higher than the upwind average.
5. Find each triangle's downslope neighbour, order triangles by elevation and accumulate flow downhill.
6. Draw edges whose flow passes a threshold as rivers, thicker with more flow.
7. Choose a biome per region from elevation and moisture.

## Pitfalls and failure modes

Processing regions in arbitrary order lets humidity flow upwind and erases rain shadows; the wind sort is required. Depressions with no downslope neighbour trap rivers; fill pits or allow lakes first. Averaging triangle elevation to regions blurs coastlines unless water regions are forced below sea level, as mapgen4 does. A fixed land threshold gives wildly different land fractions per seed, which libtcod avoids with its height histogram.

## Performance notes

Every pass is linear in mesh size, apart from the wind sort, which only reruns when the wind angle changes. mapgen4 regenerates rainfall and rivers interactively while the user drags the wind angle. No numbers were measured for this card.

## Test vectors

Wind from the west over a single north-south ridge: regions just west of the ridge get the most rainfall and regions east of it the least. With no elevation change anywhere, rainfall is uniform away from the coast. libtcod land fraction 0.6: after rescaling, about 60% of heightmap cells are above the water level.

## Alternatives

Plate tectonics simulations give more believable mountain belts at higher cost. Whittaker-diagram biomes from noise-driven temperature and moisture are cheaper but ignore wind entirely. Full atmospheric advection on a grid handles changing winds and seasons.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: redblobgames/mapgen4 (Apache-2.0), libtcod/libtcod (BSD-3-Clause), read at the pinned commits above. This card is the registry's own description of that code.
