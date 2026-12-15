---
id: gameplay.fog-of-war-explored-tiles
title: "Fog of war with explored tiles and last-seen enemies"
summary: "Track which tiles each player unit can see, remember tiles that were seen before, cover the rest with drifting dithered mist, and leave a faint ghost where an enemy was last seen until that tile is seen again."
domain: gameplay
tags:
  - fog-of-war
  - visibility
  - tactics
  - explored
  - ghosts
  - discovered-via-game-dna
status: draft
diagram:
  file: fog-of-war-explored-tiles.svg
  alt: "Outline of Fog of war with explored tiles and last-seen enemies. Left: the 6 steps of the implementation sequence in order, from \"Allocate visible, explored and eased level arrays for the map\" to \"Let the host query visibility to skip drawing unseen enemies\". Right: the implementation it describes: Game DNA fog of war module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/fog-of-war/module/fog-of-war.js"
    lines: [186, 194]
    sha256: 48fbd204266def33c1a0f946d3ecb88da4f722b3fd914d3519324cad1342d1bd
    licence: MIT
    note: "Casting one unit's sight: every tile in range is visible if a grid line to it, or back from it, is not blocked."
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/fog-of-war/module/fog-of-war.js"
    lines: [277, 300]
    sha256: e1a2ac5cbfdb63cea33c64b4535d56ce3b8ea3ba35d92ec51b078f9e297aa29b
    licence: MIT
    note: "Drawing the fog: per-pixel cover with soft edges toward clearer neighbours, two drifting noise layers and ordered dithering."
implementations:
  - id: lucemia-game-dna-fog-of-war
    variant: "Game DNA fog of war module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that recomputes sight for every living player unit after moves, keeps explored flags, fades fog levels toward their targets, shows last-seen enemy silhouettes and a short alert pop when an enemy first appears, and lets the host hide enemies on unseen tiles through a visibility query."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/fog-of-war/module/fog-of-war.js"
        lines: [202, 215]
        sha256: 5ca51a2565236a0778b49df971570a03f674aec251a7c11c1a4cdb7b0866b242
        licence: MIT
        note: "Recomputing sight from all player units and marking visible tiles as explored."
related:
  - ai.shadowcasting-fov
  - ui.minimap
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

A tile map with a size in columns and rows, a list of units, and callbacks for a unit's tile, whether it belongs to the player, whether it is alive, its sight range and whether a tile blocks sight. The module never moves units or changes game rules. The host asks whether a tile is visible before drawing enemies there.

## Reference mechanism

Sight is stored per tile in three levels: visible now, explored earlier, and never seen. Whenever units move, the visible flags are cleared and each living player unit casts its sight. For every tile inside the unit's range, shaped as a diamond, circle or square, the tile is visible if a straight grid line from the unit reaches it without crossing a blocking tile, or the line back from the tile to the unit does. Blocking results are cached for the recompute. Every visible tile becomes explored.

Enemies are tracked by identity. When an enemy's tile becomes visible for the first time, a reveal event fires and a small exclamation pop appears above it, unless it was seen less than a second earlier. An enemy that leaves sight stays drawn briefly, then leaves a ghost at its last seen tile if ghosts are enabled. A ghost disappears when its tile is seen again.

The drawn fog eases each tile's level toward its target so changes fade rather than snap. For each fogged tile, pixels near a neighbour with less fog ramp down toward that neighbour's level, giving soft edges. Two noise textures drift slowly in different directions and pick between a deep tone and a lighter mist tone; in pixel mode an ordered dither decides which pixels are covered at the edge. The ground under fog is partly desaturated before the fog is drawn over it.

## Data contract

Inputs: map size, tile size, units and callbacks. Settings: sight radius, shape, fog density, edge width, drift speed, fade time, ghosts, alert pop, never-seen shroud and colour scheme. State: visible flags, explored flags, eased fog levels, last-seen positions and ghosts. Output: the drawn fog and ghosts, visibility and explored queries, and reveal events.

## Implementation sequence

1. Allocate visible, explored and eased level arrays for the map.
2. On each recompute, clear visibility and cast sight from every living player unit, checking grid lines for blocking tiles.
3. Mark visible tiles explored and compare each enemy's visibility with its previous state to raise reveals, keep ghosts and clear ghosts.
4. Set target fog levels and ease the drawn levels toward them each update.
5. Draw fog per pixel with soft edges, drifting noise and optional dither, then draw ghosts and alert pops.
6. Let the host query visibility to skip drawing unseen enemies.

## Pitfalls and failure modes

If no living player unit is found, everything stays fogged, so check the player test and position callback. Testing sight in only one direction can make tiles beside walls flicker between visible and hidden; checking both directions avoids that. Removing a ghost too early reveals that an enemy moved; keep it until its tile is seen. Popping an alert every time an enemy walks along the edge of sight is noisy, so recent sightings are ignored.

## Performance notes

Sight costs units times range squared times line length, and blocking checks are cached per recompute. Drawing is per pixel over fogged tiles in view, into an offscreen buffer that is reused while the view size stays the same.

## Test vectors

A unit with radius 3 on open ground sees a diamond of tiles. A wall between the unit and a tile hides tiles behind the wall. Moving away leaves explored tiles under lighter fog than never-seen tiles. An enemy that walks out of sight leaves a ghost that vanishes when the tile is seen again.

## Alternatives

Recursive shadowcasting gives symmetric, smoother visibility at more code cost. A visibility polygon works for continuous spaces rather than tiles.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
