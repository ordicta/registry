---
id: terrain.blast-carved-destructible-ground
title: "Blast-carved destructible ground on a bitmap mask"
summary: "Make 2D ground that explosions carve: store it as a bitmap mask, remove a jagged crater per blast, redraw only changed chunks, and check that bodies still have support."
domain: terrain
tags:
  - destructible
  - terrain
  - crater
  - bitmap-mask
  - 2d
  - discovered-via-game-dna
status: draft
diagram:
  file: blast-carved-destructible-ground.svg
  alt: "Outline of Blast-carved destructible ground on a bitmap mask. Left: the 5 steps of the implementation sequence in order, from \"Build the ground mask from the level\" to \"Drop or settle bodies that lost support\". Right: the implementation it describes: Game DNA pixel-terrain module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/pixel-terrain/module/pixel-terrain.js"
    lines: [693, 705]
    sha256: f3347e7cec86491f154f85b61e21008ef576f6b3bf9419c2bf00096abe1d9b6e
    licence: MIT
    note: "Carving a blast: radius, jaggedness, rim, crater or circle shape, and the bounds of the area the blast can change."
implementations:
  - id: lucemia-game-dna-pixel-terrain
    variant: "Game DNA pixel-terrain module"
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
        path: "elements/pixel-terrain/module/pixel-terrain.js"
        lines: [693, 705]
        sha256: f3347e7cec86491f154f85b61e21008ef576f6b3bf9419c2bf00096abe1d9b6e
        licence: MIT
        note: "Carving a blast: radius, jaggedness, rim, crater or circle shape, and the bounds of the area the blast can change."
related:
  - terrain.vehicle-track-deformation
  - physics.breakable-props-and-debris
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

The ground is a mask with one cell per world pixel, solid or empty. Each cell can also be protected so it cannot be carved.

A blast removes cells inside a jagged outline. The default crater is round below the blast centre and has a flat floor so bodies and crates can rest; above the centre the walls lean outward as they rise, so nothing is trapped. Cells near the edge get a scorched rim.

The ground is drawn from cached chunks. A blast marks the cells it changed and only those chunks are redrawn. In a pixel style the edges are stepped pixels with a dark outline; in a smooth style the edges are vector outlines and carved soil below the original surface shows a dark back wall.

Bodies walk on the new surface. On changed ground a body stands only when enough of its foot row has ground under it; otherwise it shuffles onto support or falls.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Build the ground mask from the level.
2. Carve a jagged crater for each blast.
3. Mark changed cells and redraw only those chunks.
4. Recompute the surface under bodies and items.
5. Drop or settle bodies that lost support.

## Pitfalls and failure modes

Carving every pixel costs time on large blasts. Support rules that are too strict drop bodies on slopes. Caches must match the mask.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

A blast leaves a crater with a flat floor. Bodies rest on the floor. A crate bridging both rims stays up.

## Alternatives

Tile-based destruction. Physics-simulated terrain.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
