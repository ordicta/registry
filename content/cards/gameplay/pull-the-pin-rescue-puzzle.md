---
id: gameplay.pull-the-pin-rescue-puzzle
title: "Pull-the-pin puzzle with falling materials"
summary: "Build a cut-away puzzle of chambers where pins hold back materials such as sand, water or lava; pulling a pin lets material fall and flow through the grid, and materials react when they meet, while a hero seeks treasure away from danger."
domain: gameplay
tags:
  - puzzle
  - pins
  - falling-sand
  - materials
  - rescue
  - discovered-via-game-dna
status: draft
diagram:
  file: pull-the-pin-rescue-puzzle.svg
  alt: "Outline of Pull-the-pin puzzle with falling materials. Left: the 5 steps of the implementation sequence in order, from \"Parse the level into cells, materials and pins\" to \"Decide win or loss and report the outcome\". Right: the implementation it describes: Game DNA pin-rescue module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/pin-rescue/module/pin-rescue.js"
    lines: [82, 92]
    sha256: f1006caa12220f9af8cdfe71dd11f5ca41889c7d666327c91769c7e2e47fb924
    licence: MIT
    note: "Creating the simulation: material table, level parsing, cell arrays for material and pins, and the hero."
implementations:
  - id: lucemia-game-dna-pin-rescue
    variant: "Game DNA pin-rescue module"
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
        path: "elements/pin-rescue/module/pin-rescue.js"
        lines: [82, 92]
        sha256: f1006caa12220f9af8cdfe71dd11f5ca41889c7d666327c91769c7e2e47fb924
        licence: MIT
        note: "Creating the simulation: material table, level parsing, cell arrays for material and pins, and the hero."
related:
  - procedural.cellular-automata-caves
  - physics.sph-particle-fluid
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

A level is parsed into a grid of cells, each holding a material or nothing, plus pins that cover cells. Materials are data: whether they fall, flow sideways, and how they react with others.

The simulation is one object shared by play and headless checks. Each step, materials move according to their rules, falling into empty cells below or spreading sideways, and pins block cells they cover. When two materials meet they can react, for example turning into steam or melting.

The hero and foes stand in the chambers, and the reachable room around the hero is found by flood fill. Treasure is counted at the start, and the level is won when enough is collected; the hero or treasure can be lost to hazards.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Parse the level into cells, materials and pins.
2. Pull a pin and free the cells it covered.
3. Step materials: fall, flow and react.
4. Track the hero, foes, treasure and hazards.
5. Decide win or loss and report the outcome.

## Pitfalls and failure modes

Order-dependent updates make materials behave unevenly. Pins that do not fully block leak. Reactions must be symmetric.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

Pulling a pin lets sand fall. Water meeting lava reacts. Collecting enough treasure wins.

## Alternatives

Physics particles. Scripted falling sequences.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
