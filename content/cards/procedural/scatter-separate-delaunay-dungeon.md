---
id: procedural.scatter-separate-delaunay-dungeon
title: "Dungeon layout from scattered rooms, separation and a Delaunay graph"
summary: "Generate a dungeon from a seed: scatter rooms of varied sizes, push overlapping rooms apart along the axis of least overlap, join room centres with a Delaunay triangulation, keep a spanning tree, add loops, then carve rooms and corridors."
domain: procedural
tags:
  - dungeon
  - procedural
  - delaunay
  - separation
  - rooms
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: scatter-separate-delaunay-dungeon.svg
  alt: "Outline of Dungeon layout from scattered rooms, separation and a Delaunay graph. Left: the 5 steps of the implementation sequence in order, from \"Seed the random source\" to \"Assign roles, carve rooms and corridors, and validate connectivity\". Right: the implementation it describes: threejs-procedural-dungeon generator (majidmanzarpour/threejs-procedural-dungeon). Bottom: the main cost note."
references:
  - kind: code
    repo: majidmanzarpour/threejs-procedural-dungeon
    commit: 0a2aa0980028cbbc77af6642b4232b45713dc5de
    path: "src/main.js"
    lines: [190, 208]
    sha256: eac1126928a0939d3017d6623f6ab6f1abdc56989fd0f22ca63f98e3c20a3e0c
    licence: MIT
    note: "Start of a generation attempt: seeded random source and scattering rooms of small, medium and large sizes."
implementations:
  - id: threejs-procedural-dungeon-generator
    variant: "threejs-procedural-dungeon generator"
    repo: majidmanzarpour/threejs-procedural-dungeon
    commit: 0a2aa0980028cbbc77af6642b4232b45713dc5de
    tech: "JavaScript, Three.js"
    licence: MIT
    summary: "A seeded dungeon generator that scatters rooms, separates overlaps, builds a corridor graph and carves the result."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: majidmanzarpour/threejs-procedural-dungeon
        commit: 0a2aa0980028cbbc77af6642b4232b45713dc5de
        path: "src/main.js"
        lines: [190, 208]
        sha256: eac1126928a0939d3017d6623f6ab6f1abdc56989fd0f22ca63f98e3c20a3e0c
        licence: MIT
        note: "Start of a generation attempt: seeded random source and scattering rooms of small, medium and large sizes."
related:
  - procedural.dungeon-architect
  - geometry.delaunay-triangulation
discovered_via:
  name: "@jgrebski's open-source game dev index"
  url: https://directedgames.com/build/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: jgrebski-index-2026-12-15
updated: 2026-12-15
---

## Inputs and assumptions

The host application's scene, data or state, and its update or render loop.

## Reference mechanism

Generation is seeded and retried with a changed seed if a result is invalid, up to a few attempts.

Rooms are scattered around the centre at random angles and distances, with small, medium and large sizes and rectangular, elliptical or octagonal shapes, and at least two large rooms are ensured.

Overlapping rooms are pushed apart: for each pair, the overlap on each axis is measured including padding, and if both overlap, the pair is moved apart along the axis of least overlap. This repeats until nothing moves or an iteration limit is reached.

Room centres are joined by a Delaunay triangulation, a minimum spanning tree of those edges connects all rooms, and some removed edges are added back as loops. Room roles are assigned, then rooms and corridors are carved and rasterised, and a search checks that everything is reachable.

## Data contract

Inputs: the data named above. Settings: the tunable values named above. State: cached results and flags. Output: the result the application draws, sends or plays.

## Implementation sequence

1. Seed the random source.
2. Scatter rooms with sizes and shapes.
3. Separate overlapping rooms.
4. Build the Delaunay graph, spanning tree and loops.
5. Assign roles, carve rooms and corridors, and validate connectivity.

## Pitfalls and failure modes

Separation can fail to settle with too many rooms. Disconnected graphs need validation. Retries should be limited.

## Performance notes

Separation is quadratic in room count per iteration but room counts are small.

## Test vectors

The same seed gives the same layout. No two rooms overlap after separation. Every room is reachable.

## Alternatives

Binary space partitioning dungeons. Cellular automata caves.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: majidmanzarpour/threejs-procedural-dungeon (MIT), read at the pinned commit above. This card is the registry's own description of that code.
