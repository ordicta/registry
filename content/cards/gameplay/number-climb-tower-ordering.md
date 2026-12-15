---
id: gameplay.number-climb-tower-ordering
title: "Number-climb tower where order decides the outcome"
summary: "Make an ordering puzzle in a tower of rooms: the hero beats foes with smaller numbers and adds them, loses to equal or larger ones, and uses pick-ups, so the order of visits matters."
domain: gameplay
tags:
  - puzzle
  - ordering
  - numbers
  - tower
  - mini-game
  - discovered-via-game-dna
status: draft
diagram:
  file: number-climb-tower-ordering.svg
  alt: "Outline of Number-climb tower where order decides the outcome. Left: the 5 steps of the implementation sequence in order, from \"Build the tower from rooms and numbers\" to \"Unlock floors and check completion\". Right: the implementation it describes: Game DNA elements/power-tower/module/power-tower.js module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/power-tower/module/power-tower.js"
    lines: [7, 9]
    sha256: 20ec7b6523a3f07219d0213400935be20058af2f9437d7a7a65d6342d7590e0c
    licence: MIT
    note: "Module notes: a tower of floors with numbered foes and pick-ups, where a higher number wins and adds the foe's number, and lower or equal is a defeat."
implementations:
  - id: lucemia-game-dna-power-tower
    variant: "Game DNA power-tower module"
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
        path: "elements/power-tower/module/power-tower.js"
        lines: [7, 9]
        sha256: 20ec7b6523a3f07219d0213400935be20058af2f9437d7a7a65d6342d7590e0c
        licence: MIT
        note: "Module notes: a tower of floors with numbered foes and pick-ups, where a higher number wins and adds the foe's number, and lower or equal is a defeat."
related:
  - gameplay.pull-the-pin-rescue-puzzle
  - gameplay.crate-push-puzzle-rules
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

A tower is a cut-away of floors, each with rooms holding foes or pick-ups with power numbers. The hero starts with a number shown on a badge.

The player drags the hero into a room. A foe with a smaller number is beaten and its number is added to the hero's, with the number flying to the badge and counting up. An equal or bigger number defeats the hero, unless a shield blocks the hit.

Pick-ups change the number: add, multiply, divide, or a shield that blocks one defeat. Floors can be locked until the floor below is clear. Because foes add their numbers, the order of visits changes which rooms can be beaten, which is the puzzle.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Build the tower from rooms and numbers.
2. Drag the hero into a room.
3. Compare numbers and add the foe's number on a win.
4. Apply pick-ups and shields.
5. Unlock floors and check completion.

## Pitfalls and failure modes

Puzzles without a winning order frustrate players. Number growth must stay readable.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

Beating a smaller foe adds its number. An equal foe defeats the hero. A shield blocks one defeat.

## Alternatives

Auto-battlers. Stat comparison combat.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
