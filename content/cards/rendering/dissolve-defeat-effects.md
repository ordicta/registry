---
id: rendering.dissolve-defeat-effects
title: "Dissolve effects for defeated units"
summary: "When a unit is defeated, copy its sprite, blink it white for a moment, then remove its pixels over time using a dithered threshold that mixes ordered dither, noise and height, with a coloured edge, or break it into falling chunks."
domain: rendering
tags:
  - dissolve
  - defeat
  - effects
  - dither
  - sprites
  - discovered-via-game-dna
status: draft
diagram:
  file: dissolve-defeat-effects.svg
  alt: "Outline of Dissolve effects for defeated units. Left: the 5 steps of the implementation sequence in order, from \"Snapshot the sprite and build silhouettes\" to \"Finish and call the completion callback\". Right: the implementation it describes: Game DNA dissolve defeat module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/dissolve-defeat/module/dissolve-defeat.js"
    lines: [128, 141]
    sha256: a101d34e5f413de1031badce3e5160d611097919e1a15d11ce58d02b238b2cea
    licence: MIT
    note: "Preparing an effect: snapshot, variant, seeded thresholds combining ordered dither, noise and vertical position."
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/dissolve-defeat/module/dissolve-defeat.js"
    lines: [196, 211]
    sha256: f387e3fec807f9540a9ee8c288cdbf3c0361dc86c55079a6b60d3304078150f2
    licence: MIT
    note: "Drawing the dither dissolve: pixels below the growing threshold are removed and pixels just above it take the edge colour."
implementations:
  - id: lucemia-game-dna-dissolve-defeat
    variant: "Game DNA dissolve defeat module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module with dither, slice, crumble, puff and flash variants, a white blink before the dissolve, seeded thresholds, coloured edges, falling chunks with gravity and bounce, and a completion callback or promise."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/dissolve-defeat/module/dissolve-defeat.js"
        lines: [143, 160]
        sha256: 0f2b605d663d9daa460b19acd1d3372e1738a1f96f60ad94613dd1a2aa543137
        licence: MIT
        note: "Making crumble pieces from small blocks of the sprite, released from the bottom upward."
related:
  - gameplay.hit-stop-and-screen-shake
discovered_via:
  name: "Game DNA"
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: game-dna-2026-12-15
updated: 2026-12-22
leave_alone:
  - "The original sprite. The effect works on a copy taken when the unit is defeated."
  - "The game's list of units. The game removes the unit itself; the effect only reports when it has finished."
  - "The interface and anything outside the play field, which the effect does not draw over."
---

## Inputs and assumptions

A defeated unit's sprite pixels or a way to draw it, its rectangle, a variant, and a seed. If pixels cannot be read, a simpler variant is used.

## Reference mechanism

The sprite is copied into a snapshot, and white and tinted silhouettes are made for the flash and edge. For the dither variant, each pixel gets a threshold that combines an ordered dither value, seeded noise and the pixel's vertical position, so the dissolve is patterned but starts lower.

The effect begins with a short white blink. Then progress grows from 0 to 1. Pixels whose threshold is below the progress are removed, and pixels just above it are drawn in the edge colour, giving a glowing rim along the dissolving front.

The crumble variant splits the sprite into small chunks that release over time, fall with gravity, bounce on the floor and disappear if they reach the buffer edge. Slice and puff variants slide rows apart or scatter dust.

## Data contract

Inputs: sprite, rectangle, variant, seed, duration, edge colour. State: snapshot, thresholds, particles, age. Output: the drawn effect and completion.

## Implementation sequence

1. Snapshot the sprite and build silhouettes.
2. Compute per-pixel thresholds or create chunks.
3. Blink white for the flash time.
4. Increase progress and remove pixels below the threshold, colouring the edge.
5. Finish and call the completion callback.

## Pitfalls and failure modes

Removing the sprite instantly loses feedback. Uniform random thresholds look like static; ordered dither gives structure. Chunks clipped by the buffer edge show straight edges, so they are removed instead.

## Performance notes

The dither variant loops over sprite pixels each frame. Chunks are few.

## Test vectors

A defeated unit blinks white, then dissolves with a coloured edge. The same seed gives the same pattern. Crumble pieces fall and bounce.

## Alternatives

A fade-out is simpler. Particle bursts from a general particle system can replace dissolve.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
