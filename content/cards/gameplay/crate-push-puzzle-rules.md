---
id: gameplay.crate-push-puzzle-rules
title: "Crate-pushing puzzle rules with dead-state detection"
summary: "Move a hero tile by tile, shoving one crate per move toward the goal tiles; crates and hero slide on ice. Record moves for undo, mark solved when every plate holds a crate, and detect states where a crate can never reach a plate."
domain: gameplay
tags:
  - sokoban
  - puzzle
  - crates
  - undo
  - deadlock
  - discovered-via-game-dna
status: draft
diagram:
  file: crate-push-puzzle-rules.svg
  alt: "Outline of Crate-pushing puzzle rules with dead-state detection. Left: the 5 steps of the implementation sequence in order, from \"Find the cell in front of the hero\" to \"Record the move, then check solved and dead states\". Right: the implementation it describes: Game DNA block-push-puzzle module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/block-push-puzzle/module/block-push-puzzle.js"
    lines: [101, 117]
    sha256: 1b39cc32268e021bdae7eefa8879589ce2e9f3543b509064878e595cb3956e71
    licence: MIT
    note: "One key press: moving the hero, pushing a crate, sliding on ice, and refusing moves into walls or blocked crates."
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/block-push-puzzle/module/block-push-puzzle.js"
    lines: [144, 150]
    sha256: 860eef73871166c9559d164e85ddfba35f44e448073a3ecec228ced0503a3e3b
    licence: MIT
    note: "Detecting a dead state: a crate on a cell it can never leave for a plate, or crates frozen together."
implementations:
  - id: lucemia-game-dna-block-push-puzzle
    variant: "Game DNA block-push-puzzle module"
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
        path: "elements/block-push-puzzle/module/block-push-puzzle.js"
        lines: [101, 117]
        sha256: 1b39cc32268e021bdae7eefa8879589ce2e9f3543b509064878e595cb3956e71
        licence: MIT
        note: "One key press: moving the hero, pushing a crate, sliding on ice, and refusing moves into walls or blocked crates."
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/block-push-puzzle/module/block-push-puzzle.js"
        lines: [144, 150]
        sha256: 860eef73871166c9559d164e85ddfba35f44e448073a3ecec228ced0503a3e3b
        licence: MIT
        note: "Detecting a dead state: a crate on a cell it can never leave for a plate, or crates frozen together."
related:
  - gameplay.single-step-undo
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

A level map with walls, floors, target plates, ice, the hero and crates.

## Reference mechanism

A move looks at the cell next to the hero in the chosen direction. If it is outside or blocks the hero, the move fails and the hero bumps. If a crate is there, the cell beyond it must be free and hold no crate, otherwise the push fails. The crate moves one cell, then keeps sliding while it stands on ice and the next cell is free.

The hero then moves into the next cell and also slides on ice until blocked. The result records the paths, whether a crate was pushed and whether anything slid.

The puzzle is solved when every target plate holds a crate.

Dead states are detected: static dead cells are cells from which a lone crate can never reach any plate, computed optimistically so a dead answer is always right. A state is dead if a crate off a plate stands on such a cell, or if crates are frozen in a block of crates and walls with one off its plate. Moves are stored so the player can undo.

## Data contract

Inputs: board, hero cell, crate cells, direction. State: move history. Output: new hero and crate positions, paths, solved and dead flags.

## Implementation sequence

1. Find the cell in front of the hero.
2. Refuse moves into walls.
3. Push a crate if the cell beyond is free, sliding on ice.
4. Move and slide the hero.
5. Record the move, then check solved and dead states.

## Pitfalls and failure modes

Pulling is not possible, so dead states must be undoable. Dead detection that is too eager marks solvable states. Sliding rules must stop at crates.

## Performance notes

Each move is constant time; dead-cell analysis runs once per level.

## Test vectors

Pushing a crate into a wall fails. A crate pushed onto ice slides until blocked. A crate in a corner off a plate is dead.

## Alternatives

Free movement puzzles. Solver-only analysis.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
