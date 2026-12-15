---
id: physics.mini-golf-ball-and-wall-collisions
title: "Mini-golf ball physics with fixed-step wall collisions"
summary: "Simulate a mini-golf ball as a circle against wall segments and round obstacles, stepping at a fixed 60 Hz with substeps that grow with speed; compile each hole into segments once, and share that step between play, previews and a par check."
domain: physics
tags:
  - mini-golf
  - collision
  - fixed-step
  - substeps
  - puzzles
  - discovered-via-game-dna
status: draft
diagram:
  file: mini-golf-ball-and-wall-collisions.svg
  alt: "Outline of Mini-golf ball physics with fixed-step wall collisions. Left: the 5 steps of the implementation sequence in order, from \"Compile the hole into segments, circles and zones\" to \"Reuse the step for previews and the par search\". Right: the implementation it describes: Game DNA mini-golf module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/mini-golf/module/mini-golf.js"
    lines: [148, 152]
    sha256: 47b07f7b5eedfb27896159d46bee56456c79c790d783ba6c68b79038f07192fd
    licence: MIT
    note: "Physics notes: circle against segments and circles, fixed frames with speed-based substeps, one step shared by play, preview and search."
implementations:
  - id: lucemia-game-dna-mini-golf
    variant: "Game DNA mini-golf module"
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
        path: "elements/mini-golf/module/mini-golf.js"
        lines: [148, 152]
        sha256: 47b07f7b5eedfb27896159d46bee56456c79c790d783ba6c68b79038f07192fd
        licence: MIT
        note: "Physics notes: circle against segments and circles, fixed frames with speed-based substeps, one step shared by play, preview and search."
related:
  - physics.separating-axis-test
  - gameplay.timing-bar-skill-check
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

A hole is plain data: an outline, walls, blocks, obstacles and zones. It is compiled once into line segments with thickness and circles, each with its own bounce and kick, and moving obstacles are evaluated at the frame time inside each substep.

The ball state is position and velocity. Each 60 Hz frame is split into substeps based on speed, so a fast ball cannot pass through thin walls. In each substep the ball moves, then contacts with segments and circles push it out and reflect its velocity with the surface's bounce. Ground zones such as slopes add force, and friction slows the ball until it stops.

The same step drives live play, shot previews, automated checks and a shot search that proves a hole can be finished within par.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Compile the hole into segments, circles and zones.
2. Split each fixed frame into speed-based substeps.
3. Move the ball and resolve contacts with segments and circles.
4. Apply zones and friction until the ball stops.
5. Reuse the step for previews and the par search.

## Pitfalls and failure modes

Without substeps fast balls tunnel through walls. Separate physics for previews drift from play. Corners between segments can catch the ball.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

A fast putt bounces off a wall instead of passing through. Preview and play end in the same place.

## Alternatives

Engine physics bodies. Continuous collision detection.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
