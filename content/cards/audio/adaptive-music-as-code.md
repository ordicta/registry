---
id: audio.adaptive-music-as-code
title: Adaptive music as code
summary: Write a game score as code with layers and sections that change with game state, rendered live in the browser.
domain: audio
tags:
  - music
  - adaptive
  - web-audio
  - procedural
status: draft
diagram:
  file: adaptive-music-as-code.svg
  alt: "Four lanes of a score: drums, bass, pads and melody. A game intensity curve rises over time; layers switch on and sections change only at bar lines, so changes stay in time."
references:
  - kind: code
    repo: DominikScholz/walzer
    commit: 45fb9de26cd9ab716c5fda67b9acb0ff6dddb4ea
    path: README.md
    lines:
      - 83
      - 95
    sha256: bbb4b1355e074fbe68a9a77b47e79717743d931c672d5fea15df1de37cc901bd
    licence: MIT
    note: README section describing how a Walzer score plays and reacts.
  - kind: doc
    title: Walzer repository
    url: https://github.com/DominikScholz/walzer
related:
  - audio.lookahead-scheduling
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
leave_alone:
  - "Sound effects and voice mixing. The score drives the music bus only."
  - "Game logic. Music reads game state to pick layers and sections and never changes it."
---

## Inputs and assumptions

A score file defining instruments, patterns and sections, and game parameters exposed to it.

## Reference mechanism

The score describes music in a small language. A player schedules it on the Web Audio clock. Game state changes switch sections or layers at musical boundaries rather than instantly, so transitions stay in time.

## Data contract

Read the repository documentation for the exact language; this card only describes the model.

## Implementation sequence

1. Write a score with intensity layers.
2. Map game state to parameters.
3. Change parameters at runtime.
4. Render offline from the command line for previews.

## Pitfalls and failure modes

Browsers block audio until a user gesture. Long scores need memory-aware sample loading.

## Performance notes

Depends on instrument count.

## Test vectors

None yet.

## Alternatives

Tone.js with hand-written transitions.
