---
id: physics.tilting-marble-maze-support
title: "Tilting marble maze with support and falling edges"
summary: "Simulate a marble on a board the player tilts: accelerate it from the tilt, collide it with walls, and check what supports it; when the marble leaves its support, such as a board edge or a hole, it tips and falls."
domain: physics
tags:
  - marble
  - maze
  - tilt
  - physics
  - 3d
  - discovered-via-game-dna
status: draft
diagram:
  file: tilting-marble-maze-support.svg
  alt: "Outline of Tilting marble maze with support and falling edges. Left: the 5 steps of the implementation sequence in order, from \"Read tilt input\" to \"Tip and fall when unsupported, and check goals and holes\". Right: the implementation it describes: Game DNA marble-maze-3d module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/marble-maze-3d/module/marble-maze-3d.js"
    lines: [91, 104]
    sha256: ab42f0c67c23829c5aee1056c1bb5500b865aaa768ea87f3407259194f00a6d9
    licence: MIT
    note: "Support notes and helpers: distance from a point to a rectangle and the start of finding what holds the marble."
implementations:
  - id: lucemia-game-dna-marble-maze-3d
    variant: "Game DNA marble-maze-3d module"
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
        path: "elements/marble-maze-3d/module/marble-maze-3d.js"
        lines: [91, 104]
        sha256: ab42f0c67c23829c5aee1056c1bb5500b865aaa768ea87f3407259194f00a6d9
        licence: MIT
        note: "Support notes and helpers: distance from a point to a rectangle and the start of finding what holds the marble."
related:
  - physics.mini-golf-ball-and-wall-collisions
  - physics.vehicle-suspension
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

Levels are text maps plus data: walls, holes, moving platforms and goals. The player tilts the board with keys, a drag stick or device tilt.

The marble's velocity changes with the tilt direction and strength, and friction slows it. Walls reflect it.

Support is checked at the marble's position. Moving platforms are checked first; if the marble is on one, it is supported. Otherwise the board and its edges are checked. The support result says how far the marble's centre has left the supporting surface and the direction it tips toward, and whether it is on a floor, a mover, a rim or nothing. When unsupported, the marble falls, and falling into a hole or off the board loses the attempt.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Read tilt input.
2. Accelerate the marble by tilt and slow it with friction.
3. Resolve wall collisions.
4. Check support under the marble.
5. Tip and fall when unsupported, and check goals and holes.

## Pitfalls and failure modes

Support checks that ignore marble radius fall late. Fast marbles can pass thin walls without substeps. Tilt input needs smoothing.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

Tilting right rolls the marble right. A marble past an edge falls. Reaching the goal wins.

## Alternatives

Full rigid body physics. 2D maze games.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
