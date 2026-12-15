---
id: ai.navmesh-tile-cache-obstacles
title: "Updating a tiled navmesh when obstacles are added or removed"
summary: "Keep a tiled navmesh current as the level changes by rebuilding only the tiles touched when cached obstacles are added or removed."
domain: ai
tags:
  - navmesh
  - tile-cache
  - obstacles
  - pathfinding
  - recast
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: navmesh-tile-cache-obstacles.svg
  alt: "Outline of Updating a tiled navmesh when obstacles are added or removed. Left: the 5 steps of the implementation sequence in order, from \"Build the tiled navmesh and tile cache\" to \"Repeat until up to date, then query paths\". Right: the implementation it describes: recast-navigation-js tile cache (isaac-mason/recast-navigation-js). Bottom: the main cost note."
references:
  - kind: code
    repo: isaac-mason/recast-navigation-js
    commit: 8a2ece9f8b4947fcb328e17c7ac76c41744021b3
    path: "packages/recast-navigation-core/src/tile-cache.ts"
    lines: [123, 135]
    sha256: 3fd2effebb32bc04770f982dd5a087529b89ae6dab93a16b3c768cad45ee7dc0
    licence: MIT
    note: "Tile cache notes: update rebuilds tiles touched by added or removed obstacles, up to 64 tiles per call, and reports whether it is up to date."
implementations:
  - id: recast-navigation-js-tile-cache
    variant: "recast-navigation-js tile cache"
    repo: isaac-mason/recast-navigation-js
    commit: 8a2ece9f8b4947fcb328e17c7ac76c41744021b3
    tech: "TypeScript, WebAssembly, Recast"
    licence: MIT
    summary: "A tile cache that stores compressed tile layers and rebuilds only the navmesh tiles affected by obstacle changes."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: isaac-mason/recast-navigation-js
        commit: 8a2ece9f8b4947fcb328e17c7ac76c41744021b3
        path: "packages/recast-navigation-core/src/tile-cache.ts"
        lines: [123, 135]
        sha256: 3fd2effebb32bc04770f982dd5a087529b89ae6dab93a16b3c768cad45ee7dc0
        licence: MIT
        note: "Tile cache notes: update rebuilds tiles touched by added or removed obstacles, up to 64 tiles per call, and reports whether it is up to date."
related:
  - ai.navmesh-building
  - ai.navmesh-pathfinding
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

The level geometry is built into a tiled navmesh. For each tile the cache keeps compressed layers, which describe the walkable surfaces before obstacles are applied, so a tile can be rebuilt without voxelising the level again.

Obstacles are added as boxes, cylinders or oriented boxes, and each gets a reference so it can be removed later. Adding or removing an obstacle marks the tiles it touches for rebuild.

An update processes pending obstacle requests and rebuilds touched tiles, up to a fixed number per call, and returns whether the cache is fully up to date. If few obstacles change, one update per game step is enough; if many change, update can be called several times until it is up to date or a limit is reached.

## Data contract

Inputs: the data named above. Settings: the tunable values named above. State: cached results and flags. Output: the result the application draws, sends or plays.

## Implementation sequence

1. Build the tiled navmesh and tile cache.
2. Add or remove obstacles as the level changes.
3. Mark touched tiles for rebuild.
4. Call update to rebuild a limited number of tiles.
5. Repeat until up to date, then query paths.

## Pitfalls and failure modes

Rebuilding the whole navmesh is slow. Too many obstacle requests between updates can hit limits. Paths cached before a rebuild may be stale.

## Performance notes

Only touched tiles are rebuilt, and compressed layers avoid re-voxelising.

## Test vectors

Adding a box obstacle blocks paths through its tiles. Removing it restores them. Untouched tiles are not rebuilt.

## Alternatives

Rebuilding the full navmesh. Dynamic avoidance without changing the navmesh.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: isaac-mason/recast-navigation-js (MIT), read at the pinned commit above. This card is the registry's own description of that code.
