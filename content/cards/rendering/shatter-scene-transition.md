---
id: rendering.shatter-scene-transition
title: "Shatter transition between scenes"
summary: "Capture the current frame, crack it into irregular shards from a focus point, spread the cracks outward over time, then let the shards spin and fall away to reveal the next scene, switching scenes while the screen is fully covered."
domain: rendering
tags:
  - transition
  - scene-change
  - shatter
  - shards
  - effects
  - discovered-via-game-dna
status: draft
diagram:
  file: shatter-scene-transition.svg
  alt: "Outline of Shatter transition between scenes. Left: the 6 steps of the implementation sequence in order, from \"Capture the current frame\" to \"Move, spin and drop shards to reveal the new scene, then finish\". Right: the implementation it describes: Game DNA shatter battle transition module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/battle-transition/module/battle-transition.js"
    lines: [144, 160]
    sha256: c78e0acbb9d0f18eb0ef9966549ce569eee8f2dada121cf938d3bf917ba48d3e
    licence: MIT
    note: "Building shards: a jittered grid of points split into triangles, with crack edges and their distance from the focus."
implementations:
  - id: lucemia-game-dna-battle-transition
    variant: "Game DNA shatter battle transition module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that captures the frame, offers shatter, swirl, pixelate and iris styles, spreads cracks from the contact point, moves shards with spin and gravity, switches scenes at the midpoint under cover, and holds input until the transition ends."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/battle-transition/module/battle-transition.js"
        lines: [144, 160]
        sha256: c78e0acbb9d0f18eb0ef9966549ce569eee8f2dada121cf938d3bf917ba48d3e
        licence: MIT
        note: "Building shards: a jittered grid of points split into triangles, with crack edges and their distance from the focus."
related:
  - animation.easing-functions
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

The current frame as an image or canvas, a focus point such as where a battle starts, a seed, and a callback that switches to the next scene. Input is ignored during the transition.

## Reference mechanism

The frame is copied into a snapshot. A grid of points covers the screen, and inner points are jittered by a seeded random offset so the pieces are irregular. Each grid cell is split into two triangles along one diagonal, chosen at random. The triangles are the shards. Edges between points are recorded as cracks, each with its distance from the focus divided by the farthest corner distance.

During the first half, cracks appear in order of distance from the focus, so the crack pattern spreads outward. In the second half, each shard moves away from the focus, falls with gravity and spins, revealing the next scene behind. The scene switch happens at the midpoint when the screen is fully covered. Other styles include a swirl, pixelation and an iris closing.

## Data contract

Inputs: frame snapshot, focus, seed, style, duration. State: shards with points, centres, velocities and spin, crack edges, phase and time. Output: the drawn transition and completion events.

## Implementation sequence

1. Capture the current frame.
2. Build jittered grid points and split cells into triangular shards.
3. Record crack edges with normalised distance from the focus.
4. Draw cracks spreading outward during the first half.
5. Switch scenes at the midpoint.
6. Move, spin and drop shards to reveal the new scene, then finish.

## Pitfalls and failure modes

Switching scenes before the screen is covered shows a jump. Regular grids look artificial; jitter breaks them up. Too many shards cost drawing time. Not blocking input lets players act during the transition.

## Performance notes

Shard count grows with grid size. Each shard is one clipped image draw.

## Test vectors

Cracks start at the focus and reach the edges by the midpoint. Shards fall and spin afterwards. The new scene is visible once shards leave. The same seed gives the same shard pattern.

## Alternatives

A simple fade or wipe is cheaper. A pixelate transition suits pixel-art games.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
