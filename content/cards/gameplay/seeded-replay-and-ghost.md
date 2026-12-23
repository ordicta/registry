---
id: gameplay.seeded-replay-and-ghost
title: "Seeded input replay with a racing ghost"
summary: "Record the seed of a run and the raw input on every fixed step, replay the run by feeding those inputs back into the game's own step, check that the state matches saved hashes, and draw the best run as a translucent ghost racing the player."
domain: gameplay
tags:
  - replay
  - ghost
  - determinism
  - fixed-step
  - time-trial
  - discovered-via-game-dna
status: draft
diagram:
  file: seeded-replay-and-ghost.svg
  alt: "Outline of Seeded input replay with a racing ghost. Left: the 6 steps of the implementation sequence in order, from \"Start a run with its seed and clear the recording\" to \"Draw the best run's pose as a ghost and show splits and replay controls\". Right: the implementation it describes: Game DNA seeded replay and ghost module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/seeded-replay/module/seeded-replay.js"
    lines: [350, 375]
    sha256: 4cbb140f38948a6c9d966e4efced42b88e3b6b8d8b99dab55c494c4037d393a3
    licence: MIT
    note: "One fixed step of input: recording the canonical input, pose and periodic state checks while live, or returning the recorded input and comparing checks during playback."
implementations:
  - id: lucemia-game-dna-seeded-replay
    variant: "Game DNA seeded replay and ghost module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that records runs, saves them as one compact line of text, verifies playback by hashing game state, plays the best run as a ghost with a live split against the best time, and offers a replay HUD with pause, scrubbing and speed."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/seeded-replay/module/seeded-replay.js"
        lines: [350, 375]
        sha256: 4cbb140f38948a6c9d966e4efced42b88e3b6b8d8b99dab55c494c4037d393a3
        licence: MIT
        note: "One fixed step of input: recording the canonical input, pose and periodic state checks while live, or returning the recorded input and comparing checks during playback."
related:
  - tooling.fixed-timestep
  - networking.deterministic-lockstep
discovered_via:
  name: "Game DNA"
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: game-dna-2026-12-15
updated: 2026-12-23
leave_alone:
  - "The game's own step and rules. The module only passes on the input for a step, live or recorded."
  - "The game state, which is read to make a short hash and never written by the check."
---

## Inputs and assumptions

The game runs on fixed steps and is deterministic: replaying a seed with identical inputs always ends in the identical state. The host provides a restart with a seed, one fixed step, a state object to hash that excludes frame counters, a pose for the ghost, and a way to draw it.

## Reference mechanism

At the start of a run the seed is stored. On every fixed step the module receives the device input, turns it into a canonical form and, while playing live, stores it in a list, together with a quantised pose for the ghost. Every so often it also stores a short hash of the game state. The input is then passed on to the game.

During playback the module ignores live input and returns the recorded input for the current step. At the steps where hashes were stored, it hashes the current state and compares; the first mismatch marks where the replay went out of sync, which usually means the game used randomness or time outside the seeded simulation.

Runs can be saved and loaded as compact text. The best finished run becomes a ghost: its stored poses are drawn translucently at the same step as the player, with a split showing whether the player is ahead or behind. A replay HUD lets the viewer pause, seek and change speed.

## Data contract

Inputs: seed, per-step raw input, host callbacks. State: recorded inputs as dictionary indexes, poses, periodic state hashes, best run, playback cursor and desync step. Output: the input the game should use this step, the drawn ghost and HUD, and verification results.

## Implementation sequence

1. Start a run with its seed and clear the recording.
2. Each fixed step, canonicalise the live input, store it with the pose, and store a state hash at intervals.
3. End the run, compare it with the best run and save it.
4. For playback, restart with the stored seed and feed recorded inputs step by step.
5. Compare state hashes during playback and report the first mismatch.
6. Draw the best run's pose as a ghost and show splits and replay controls.

## Pitfalls and failure modes

Recording rendered frames instead of fixed steps makes replays depend on frame rate. Using unseeded randomness, wall-clock time or floating point differences across platforms causes desyncs. Including frame counters in the hashed state reports false mismatches. Recording input after an autopilot overrides it records the wrong thing.

## Performance notes

Storage is one small input entry per step plus occasional hashes and poses. Playback costs the same as normal simulation.

## Test vectors

A recorded run replayed from its seed ends in the same state hash. Changing one recorded input changes the outcome and is detected by the checks. The ghost follows the best run's path step for step.

## Alternatives

Recording full state snapshots each step allows seeking without resimulation but uses far more storage. Input replays are also the basis of lockstep multiplayer.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
