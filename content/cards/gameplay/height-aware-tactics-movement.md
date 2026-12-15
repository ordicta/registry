---
id: gameplay.height-aware-tactics-movement
title: "Height-aware movement on a terraced tactics grid"
summary: "Find where a unit can move on a terraced tactics map: search within its move points, add climb costs, forbid steps beyond its jump and fall limits, and let it pass allies but not stop on them."
domain: gameplay
tags:
  - tactics
  - grid
  - height
  - movement
  - 3d
  - discovered-via-game-dna
status: draft
diagram:
  file: height-aware-tactics-movement.svg
  alt: "Outline of Height-aware movement on a terraced tactics grid. Left: the 5 steps of the implementation sequence in order, from \"Read heights, terrain and props\" to \"List stopping tiles and rebuild paths\". Right: the implementation it describes: Game DNA elements/tactics-grid-3d/module/tactics-grid-3d.js module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/tactics-grid-3d/module/tactics-grid-3d.js"
    lines: [399, 404]
    sha256: c174e47852b26b9be17fbc52c644f682a8990516308a4eafa5efe2bc58889229
    licence: MIT
    note: "Step cost: impassable tiles, height difference against jump and fall limits, and terrain cost plus climb cost for rising steps."
implementations:
  - id: lucemia-game-dna-tactics-grid-3d
    variant: "Game DNA tactics-grid-3d module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module implementing this technique, with drawing, input and deterministic timing driven by the game's own updates."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/tactics-grid-3d/module/tactics-grid-3d.js"
        lines: [399, 404]
        sha256: c174e47852b26b9be17fbc52c644f682a8990516308a4eafa5efe2bc58889229
        licence: MIT
        note: "Step cost: impassable tiles, height difference against jump and fall limits, and terrain cost plus climb cost for rising steps."
related:
  - gameplay.grid-movement-and-attack-range
  - gameplay.isometric-height-and-jump
discovered_via:
  name: "Game DNA"
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: game-dna-2026-12-15
updated: 2026-12-15
---

## Inputs and assumptions

The game's own state, input and update loop; the module adds the technique on top without changing the game's rules unless noted.

## Reference mechanism

The map is rows of heights, terrain types and props. Each tile has a height level, and terrain such as grass, stone, sand or water has a movement cost.

Moving to a neighbouring tile is impossible if it is water or blocked by a prop, or if the height difference is more than the unit can jump up or fall down. Otherwise the cost is the terrain cost plus a climb cost for each level climbed.

A search visits tiles cheapest first from the unit, keeping the cost to reach each tile while it is within the unit's move points. Enemies block movement; allies can be passed but not stopped on. The result lists reachable tiles, the tiles the unit can stop on, and previous tiles so a path can be rebuilt.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Read heights, terrain and props.
2. Compute step costs with terrain, climb and jump limits.
3. Search outward within move points.
4. Skip enemies and allow passing allies.
5. List stopping tiles and rebuild paths.

## Pitfalls and failure modes

Ignoring height lets units climb cliffs. Stopping on allies breaks turns. Large maps need a faster queue than scanning the open list.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

A unit cannot climb a wall higher than its jump. Climbing costs more move points. Allies can be passed but not stood on.

## Alternatives

Flat grid movement. Navigation meshes.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
