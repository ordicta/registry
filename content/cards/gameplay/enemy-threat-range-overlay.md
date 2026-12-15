---
id: gameplay.enemy-threat-range-overlay
title: "Enemy threat range overlay for tactics maps"
summary: "On request, work out every tile each enemy could reach with its movement, add the tiles it could attack from those stopping tiles, and paint the union as a translucent danger area that updates when units move."
domain: gameplay
tags:
  - threat-range
  - danger-zone
  - tactics
  - grid
  - overlay
  - discovered-via-game-dna
status: draft
diagram:
  file: enemy-threat-range-overlay.svg
  alt: "Outline of Enemy threat range overlay for tactics maps. Left: the 5 steps of the implementation sequence in order, from \"Gather the enemies to show\" to \"Recompute only when the signature of positions and terrain changes\". Right: the implementation it describes: Game DNA enemy threat range module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/threat-range/module/threat-range.js"
    lines: [192, 222]
    sha256: d988d4348ae638fe0eb1e8de9621125f65107cab2e1171c4d2582a5913da516d
    licence: MIT
    note: "Finding one unit's reachable tiles with a cheapest-first search, then adding attack tiles around each tile where it could stop."
implementations:
  - id: lucemia-game-dna-threat-range
    variant: "Game DNA enemy threat range module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that shows or hides the combined danger area of all enemies or of one hovered enemy, caches each unit's zone until positions or terrain change, draws the area with outlines and optional hatching, and places its toggle button clear of HUD elements."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/threat-range/module/threat-range.js"
        lines: [192, 222]
        sha256: d988d4348ae638fe0eb1e8de9621125f65107cab2e1171c4d2582a5913da516d
        licence: MIT
        note: "Finding one unit's reachable tiles with a cheapest-first search, then adding attack tiles around each tile where it could stop."
related:
  - gameplay.grid-movement-and-attack-range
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

A tile grid, unit positions and sides, each unit's movement allowance and attack range, terrain movement costs, and which tiles block movement. The module only reads the game.

## Reference mechanism

For one enemy, a cheapest-first search starts at its tile. Each neighbouring tile is entered if it is on the map, not occupied by an opposing unit, and passable; its cost is added to the cost so far, and it is kept if the total is within the movement allowance and cheaper than any earlier visit. Allies can be passed through but the search does not stop on them.

All reached tiles join the threat area. Tiles where the enemy could stop are those reached tiles that are empty or hold the enemy itself. Around each stopping tile, every tile whose grid distance lies between the minimum and maximum attack range is added to the threat area. If walls hide targets, impassable tiles are not added as attack tiles.

The threat areas of all chosen enemies are combined into one set. The overlay is recomputed only when a signature of unit positions, sides and terrain changes, and is drawn as filled tiles with an outline around the edge of the area.

## Data contract

Inputs: grid size, units, movement and range callbacks, terrain cost callback, occupancy. Settings: which enemies are shown, wall handling, colours, hatching, toggle button position. State: cached zones per unit and the combined set. Output: the drawn overlay and the set of threatened tiles.

## Implementation sequence

1. Gather the enemies to show.
2. For each, run the cheapest-first movement search within its movement allowance.
3. Collect stopping tiles and add attack tiles within its range around them.
4. Combine the zones and draw the union with an edge outline.
5. Recompute only when the signature of positions and terrain changes.

## Pitfalls and failure modes

Adding attack tiles around every reachable tile, including tiles the enemy only passes through, overstates the danger for units that cannot stop there. Ignoring minimum range paints tiles next to an archer as dangerous. Recomputing every frame wastes time on large maps.

## Performance notes

Each enemy costs a search over its reachable tiles plus range area per stopping tile. Caching by signature keeps the cost to when something changes.

## Test vectors

An enemy with movement 3 and melee range 1 threatens tiles up to 4 steps away on open ground. An archer with range 2 to 3 does not threaten adjacent tiles. A wall blocks movement and, when walls hide, attack tiles.

## Alternatives

Showing only movement range is simpler but hides ranged danger. Computing threat per tile by reversing attacks is possible but harder with variable movement costs.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
