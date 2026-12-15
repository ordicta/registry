---
id: rendering.raycast-grid-dungeon-view
title: "First-person grid dungeon drawn by raycasting"
summary: "Draw a first-person grid dungeon by casting one ray per screen column until it hits a wall, using distance to the camera plane so walls stay straight, storing each column's depth, then drawing floors, ceilings and billboards against it."
domain: rendering
tags:
  - raycasting
  - dungeon
  - first-person
  - dda
  - billboards
  - discovered-via-game-dna
status: draft
diagram:
  file: raycast-grid-dungeon-view.svg
  alt: "Outline of First-person grid dungeon drawn by raycasting. Left: the 5 steps of the implementation sequence in order, from \"Build the camera basis and plane\" to \"Draw walls, floors, ceilings and billboards against the depth\". Right: the implementation it describes: Game DNA raycast-dungeon module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/raycast-dungeon/module/raycast-dungeon.js"
    lines: [885, 900]
    sha256: 6cf61a13f6b479774481cc3fe88d9e802444c606dfb5f6279d14439db1c60d62
    licence: MIT
    note: "Casting one ray per column: the direction per column, grid steps and the distance to the next grid lines."
implementations:
  - id: lucemia-game-dna-raycast-dungeon
    variant: "Game DNA raycast-dungeon module"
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
        path: "elements/raycast-dungeon/module/raycast-dungeon.js"
        lines: [885, 900]
        sha256: 6cf61a13f6b479774481cc3fe88d9e802444c606dfb5f6279d14439db1c60d62
        licence: MIT
        note: "Casting one ray per column: the direction per column, grid steps and the distance to the next grid lines."
related:
  - voxels.dda-grid-traversal
  - rendering.camera-facing-billboard-sprites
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

The camera has a position, angle and field of view. For each screen column a ray direction is built from the camera direction and the camera plane, scaled by the column's position across the view.

The ray walks the grid one cell boundary at a time, always stepping to the nearer of the next vertical or horizontal line, which gives the side hit. The wall distance is measured perpendicular to the camera plane, so straight walls stay straight. The hit stores depth, side, cell, texture coordinate and kind. Doors are planes half a cell in that slide open sideways.

Wall columns are drawn from the depth, floors and ceilings per pixel, and billboards column by column, hidden where the stored wall depth is nearer.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Build the camera basis and plane.
2. For each column, set up the ray and distances to the next grid lines.
3. Step through the grid until a wall or door is hit.
4. Store perpendicular depth and texture coordinate per column.
5. Draw walls, floors, ceilings and billboards against the depth.

## Pitfalls and failure modes

Using euclidean distance causes fisheye. Gaps appear if rays skip cells. Sprites drawn without the depth buffer show through walls.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

A straight wall is drawn straight. A sprite behind a wall is hidden. A door opens by sliding.

## Alternatives

3D mesh rendering. Mode 7 style planes.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
