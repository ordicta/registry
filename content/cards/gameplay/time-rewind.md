---
id: gameplay.time-rewind
title: "Time rewind from recorded state snapshots"
summary: "Record a deep copy of the game state every fixed step in a ring buffer, and while the rewind control is held restore older copies at one to three times speed, dropping newer copies so play continues from the restored moment."
domain: gameplay
tags:
  - rewind
  - snapshots
  - ring-buffer
  - time-manipulation
  - discovered-via-game-dna
status: draft
diagram:
  file: time-rewind.svg
  alt: "Outline of Time rewind from recorded state snapshots. Left: the 6 steps of the implementation sequence in order, from \"Define snapshot and restore for every piece of state the next step depends on\" to \"On release, drop entries newer than the cursor and resume recording\". Right: the implementation it describes: Game DNA time rewind module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/time-rewind/module/time-rewind.js"
    lines: [256, 300]
    sha256: 56971872245dc3daf79880f12b47a032702b426f54072c6c64309f0b9088533f
    licence: MIT
    note: "The per-step gate: start rewinding when held, move the cursor back by the speed, restore that entry, and otherwise record a new snapshot."
implementations:
  - id: lucemia-game-dna-time-rewind
    variant: "Game DNA time rewind module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that deep-copies the game's state each fixed step into a ring buffer limited by seconds and bytes. Holding the key restores older copies at a chosen speed and returns true so the game skips its update; releasing drops newer copies. It also draws a rewind filter, indicator and history scrubber, and can limit use with a meter or charges."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/time-rewind/module/time-rewind.js"
        lines: [169, 189]
        sha256: bf84c0c0cd18983b25fd1a1dbf0a6a2156853ac7c2fec92197d3ece65d91f9d1
        licence: MIT
        note: "The ring buffer: capacity from seconds and stride, dropping the oldest entry, and truncating newer entries after a rewind."
related:
  - networking.rollback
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

A game that updates in fixed steps and can provide a snapshot of everything the next step reads or writes: positions, velocities, facing, animation state, health, cooldowns, enemies, projectiles, score, flags and ideally the random generator state. The game provides functions to take a snapshot and to restore one. Images, audio, constants and input state are not part of the snapshot.

## Reference mechanism

Each fixed step the module is called before the game's update. When not rewinding, and when recording is allowed, it takes a deep copy of the game's state and pushes it into a ring buffer. The buffer holds a fixed number of entries, computed from the history length in seconds and the stride, and also drops oldest entries when a byte limit is exceeded. A stride of 2 records every other step and halves memory.

When the rewind control is held and rewinding can start, the module begins rewinding from the newest entry. While rewinding, it accumulates the rewind speed divided by the stride each step, and moves the cursor back by the whole number accumulated, clamped to the oldest entry. It restores the entry at the cursor and returns true, which tells the game not to run its update, autopilot, sounds or events on that step. Speeds from 1 to 3 times are typical.

When the control is released, or a meter runs out, rewinding ends. Entries newer than the cursor are truncated, so the restored state becomes the newest, and the game continues forward from it, recording again.

When rewinding, saved values are copied back into the objects already in use, reusing the existing objects wherever their structure allows, so anything else holding a reference to them still sees the restored state. Facing and animation must be stored as state, because during a rewind characters move backwards while still facing where they faced. A filter, indicator and scrubber show the rewind. Recording is blocked on pause, menus and title screens, and history is cleared when a run starts.

## Data contract

Inputs: snapshot and restore callbacks, whether recording is allowed, rewind held state, step length. Settings: seconds of history, stride, speed, byte cap, energy mode (free, meter or charges). State: ring buffer of entries with copy, serial and byte size, cursor, accumulator, energy. Output: whether this step was a rewind step.

## Implementation sequence

1. Define snapshot and restore for every piece of state the next step depends on.
2. Size a ring buffer from the history length and stride.
3. Each fixed step, if not rewinding and recording is allowed, deep-copy the state and push it, dropping old entries past the limits.
4. When rewind is held and allowed, start from the newest entry.
5. While rewinding, move back by the rewind speed and restore that entry, skipping the game update.
6. On release, drop entries newer than the cursor and resume recording.
7. Draw the rewind effect and indicator.

## Pitfalls and failure modes

A shallow copy lets later steps change stored history. Missing a variable in the snapshot leaves it at its current value after restoring. Deriving facing from motion makes characters turn around during rewind. Running game events on rewind steps awards score for things that are being undone. Recording across a restart lets the player rewind into a previous run. Keeping references to old objects that restore replaces can point at stale state.

## Performance notes

Memory is roughly the state size per recorded step times the number of stored steps. The module's own notes measured about 4.6 KB per step for a small demo world and about 13.9 KB per step for a busier top-down scene. Copying costs scale with state size. No independent timings were taken for this card.

## Test vectors

From the module's documented check on 15 Dec 2026: with default settings and stride 1, after 30 steps of holding rewind at double speed, the world is back to how it was 60 steps (one second) earlier, and the three-second rewind budget has dropped by half a second.

## Alternatives

Storing inputs and replaying from periodic checkpoints, as in deterministic replays. A one-step undo that stores a single previous state. Rollback netcode, which restores snapshots to resimulate after late remote input.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
