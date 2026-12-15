---
id: gameplay.motion-input-recognition
title: "Motion-input recognition from a fixed-step input buffer"
summary: "Record directions and buttons once per fixed step, match motions such as quarter circles, charges, spins and double taps backwards through that history within time windows, and pick the best move by priority."
domain: gameplay
tags:
  - fighting-game
  - input-buffer
  - special-moves
  - motion-inputs
  - fixed-step
  - discovered-via-game-dna
status: draft
diagram:
  file: motion-input-recognition.svg
  alt: "Outline of Motion-input recognition from a fixed-step input buffer. Left: the 5 steps of the implementation sequence in order, from \"Store each fixed step's direction and buttons in the ring buffer\" to \"Fire the move, consume the used history, and keep early presses buffered for a few steps\". Right: the implementation it describes: Game DNA motion inputs module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/motion-inputs/module/motion-inputs.js"
    lines: [196, 216]
    sha256: c0be5fc8fe0fb753e9422d903d09b7b3a2ccc5e4274c33ba1c67af3ea1768a40
    licence: MIT
    note: "Searching backwards through the history for a direction sequence, with limits on the press window, gaps between directions and the whole motion."
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/motion-inputs/module/motion-inputs.js"
    lines: [259, 274]
    sha256: 18f168a7c582792025906c042fbaeed96b7d3c813e09f5294f0464830e13f204
    licence: MIT
    note: "Trying every move, skipping those whose button was not pressed, and choosing by priority with a bonus when the last direction is still held."
implementations:
  - id: lucemia-game-dna-motion-inputs
    variant: "Game DNA motion inputs module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that keeps a ring of per-step input records, recognises motions, charges, full-circle spins and taps relative to the facing direction, buffers moves pressed slightly early, reports near misses for a hint display, and shows recognised inputs and move names."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/motion-inputs/module/motion-inputs.js"
        lines: [217, 225]
        sha256: 93077cbd735f97daceeed2bdccc74b7368759f8190b6771414b04e25a589310c
        licence: MIT
        note: "Matching a motion, with optional shortcuts for dragon-punch motions."
related:
  - gameplay.input-rebinding
  - tooling.fixed-timestep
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

A fixed-step loop, the stick direction and held buttons each step, the character's facing, and a list of moves with a motion sequence, kind, button and priority. Directions use numpad notation relative to facing, so forward is always forward.

## Reference mechanism

Each fixed step stores the direction and buttons in a ring buffer. When a button is pressed, or on every step for moves without a button, each move is tested. A direction sequence is matched backwards: find the last direction of the sequence within the press window, then look further back for each earlier direction within a gap limit, allowing each direction to be held for several steps. Limits also bound the time from the first to the last direction of the motion. Optional shortcuts accept a shorter form of a dragon-punch motion.

Charge moves also require that the opposite direction was held for a minimum number of steps before the motion. Spin moves require all four cardinal directions to appear within a window. Tap moves, such as a dash, fire when the last direction is entered and require a release between repeated taps.

All matching moves are scored by priority, with extra weight when the last direction of the motion is still being held down, so walking forward into a quarter circle gives a fireball rather than a dragon punch. The best move fires, and the history used by it is marked as consumed so it cannot trigger another move. Near misses, where the shape was entered too slowly, are reported for display only.

## Data contract

Inputs: per-step direction and buttons, facing, move list. Settings: press window, gap limit, motion window, charge length, shortcuts, input buffer length. State: ring of input records, charge counters, consumed range, buffered presses. Output: the move fired on this step, or none, and near-miss information.

## Implementation sequence

1. Store each fixed step's direction and buttons in the ring buffer.
2. Track how long charge directions are held.
3. On a press, test each move whose button is pressed using the matcher for its kind.
4. Score matches by priority and the held final direction, and choose the best.
5. Fire the move, consume the used history, and keep early presses buffered for a few steps.

## Pitfalls and failure modes

Reading input per rendered frame makes windows depend on frame rate. Matching forwards can accept old inputs; matching backwards from the press keeps timing tight. Without consuming history, one motion can fire twice. Ignoring facing mirrors left and right moves wrongly.

## Performance notes

Each press scans a short history for each move, which is small and constant.

## Test vectors

Down, down-forward, forward plus punch fires a fireball. Back held for the charge time then forward plus punch fires a charge move. Forward, forward with a release between fires a dash. A motion entered too slowly does not fire.

## Alternatives

Simple button combinations suit games without motion inputs. Gesture recognisers on touch screens map swipes to the same motions.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
