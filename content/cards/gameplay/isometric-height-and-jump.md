---
id: gameplay.isometric-height-and-jump
title: "Isometric tactics map with tile heights and jump limits"
summary: "Draw a tactics grid as isometric blocks with tile heights, allow steps up only within a unit's jump, give ranged attacks extra reach from high ground, and change damage by height and attack side."
domain: gameplay
tags:
  - isometric
  - height
  - tactics
  - jump
  - high-ground
  - discovered-via-game-dna
status: draft
diagram:
  file: isometric-height-and-jump.svg
  alt: "Outline of Isometric tactics map with tile heights and jump limits. Left: the 6 steps of the implementation sequence in order, from \"Read tile heights and project the grid isometrically\" to \"Draw blocks back to front with units interleaved\". Right: the implementation it describes: Game DNA isometric height module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/iso-height-map/module/iso-height-map.js"
    lines: [355, 380]
    sha256: d2f6db88b2053a9a4cf2096df57279c7ed47bfa5ebbf129426a889247a64c8c3
    licence: MIT
    note: "The step rule for climbing and dropping, and the cheapest-first search that finds reachable tiles under movement and height limits."
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/iso-height-map/module/iso-height-map.js"
    lines: [381, 397]
    sha256: 54c340df5ac6fa62feafea7a2fe3248029154325b188485751ee47a7fcb251d5
    licence: MIT
    note: "High-ground range bonus for ranged attacks, and whether a target can be hit given distance and height."
implementations:
  - id: lucemia-game-dna-iso-height-map
    variant: "Game DNA isometric height module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that projects a 2:1 isometric grid with per-tile heights and camera turns, picks tiles from screen positions, draws procedural block art with side faces and stairs, computes movement and attack reach with height rules, applies height and facing damage modifiers, and outlines units hidden behind taller blocks."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/iso-height-map/module/iso-height-map.js"
        lines: [399, 407]
        sha256: 1eb57626581c59bb25a35d58441a2e4b9458213b56129739849bd28608734717
        licence: MIT
        note: "Damage modifier from height difference and from attacking the front, side or back."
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

A grid where each tile has a height and terrain kind, units with positions, movement, jump and attack ranges, and facing. The game keeps its own rules and answers through callbacks.

## Reference mechanism

Tiles are projected in 2:1 isometric view, and each height level lifts the tile top by a fixed number of pixels. Blocks are drawn with a lit top and two shaded side faces, one band per height level.

Movement uses a cheapest-first search. A step to a neighbouring tile is allowed if the climb is no more than the unit's jump, and the drop is no more than its jump plus a fall allowance. Terrain cost is added, enemies block tiles, and tiles beyond the movement allowance are not reached. Tiles reached that are free are stopping tiles.

Attack reach is measured from stopping tiles. Melee attacks need the target within range and within a height limit. Ranged attacks gain extra range when the attacker stands higher than the target, one step of range for each height interval. Damage is multiplied by height: higher attackers do more and lower attackers do less, within limits. It is also multiplied when attacking the target's side or back, based on the target's facing.

## Data contract

Inputs: grid heights and terrain, units, callbacks for movement, jump, range and facing. Settings: jump, fall, high-ground range interval, high-ground damage per level, melee height limit, side and back multipliers. Output: reachable, stopping and attackable tiles, damage modifiers, and drawing.

## Implementation sequence

1. Read tile heights and project the grid isometrically.
2. Search reachable tiles with the climb and drop limits.
3. Mark free reached tiles as stopping tiles.
4. From stopping tiles, find attackable tiles using range, height limits and high-ground bonus.
5. Compute damage modifiers from height and facing.
6. Draw blocks back to front with units interleaved.

## Pitfalls and failure modes

Ignoring height lets units climb cliffs. Using straight-line distance for range on an isometric grid misleads players; use grid distance. Picking tiles from screen positions must account for tile height. Units behind tall blocks disappear unless outlined.

## Performance notes

Reach searches cover a small area around a unit. Drawing sorts tiles back to front.

## Test vectors

A unit with jump 3 can climb 3 levels and drop 5 if fall is 2. A ranged unit on high ground reaches further. Attacking from behind increases damage.

## Alternatives

Flat grids ignore height. Full 3D tactics maps show height directly but need more rendering.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
