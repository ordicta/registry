---
id: networking.rollback
title: Rollback netcode
summary: Run the game immediately with predicted remote inputs, save state each frame, and when real inputs arrive differently, roll back and resimulate.
domain: networking
tags:
  - rollback
  - prediction
  - fighting-games
status: draft
diagram:
  file: rollback.svg
  alt: A row of frames. Frames 4 to 6 ran with a predicted remote input. During frame 6 the real input for frame 4 arrives and differs, so the game loads the state saved at frame 4 and resimulates frames 4, 5 and 6 with the correct input before showing the next frame.
demo:
  id: rollback
  animated: true
references:
  - kind: code
    repo: pond3r/ggpo
    commit: 7ddadef8546a7d99ff0b3530c6056bc8ee4b9c0a
    path: src/lib/ggpo/sync.cpp
    lines:
      - 144
      - 174
    sha256: 62799cf429e0094431ae7edd0c4b270c7eed565460ff1b75d62b6214947ee3b0
    licence: MIT
    note: GGPO frame save, load and resimulation logic.
  - kind: doc
    title: GGPO developer guide
    url: https://github.com/pond3r/ggpo/blob/master/doc/DeveloperGuide.md
related:
  - networking.reliable-udp
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
---

## Inputs and assumptions

A deterministic simulation step, a way to save and load full game state, local and remote inputs per frame.

## Reference mechanism

Each frame, use the latest known remote input (or repeat the last one) as a prediction, save state, and advance. When a confirmed remote input arrives for an earlier frame and differs from the prediction, load the saved state for that frame and resimulate to the present with corrected inputs. Input delay of a frame or two reduces how far rollbacks go. Time sync slows the side that runs ahead.

## Data contract

save_state() -> blob + checksum, load_state(blob), advance_frame(inputs). Simulation must be bit-for-bit deterministic.

## Implementation sequence

1. Make the sim deterministic.
2. Implement save and load.
3. Integrate the session and input exchange.
4. Compare checksums to detect desyncs.

## Pitfalls and failure modes

Floating-point differences across platforms cause desyncs. Expensive saves limit rollback depth.

## Performance notes

Worst case resimulates several frames in one.

## Test vectors

None yet.

## Alternatives

Server-authoritative snapshots with client prediction for many players.
