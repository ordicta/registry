---
id: water.spring-surface-splashes
title: "Side-view water surfaces made of springs, with splashes"
summary: "Model a side-view pool's surface as a row of spring columns joined to their neighbours: entering objects push water down and throw droplets, waves travel along the surface and reflect from the walls, and floaters bob, tilt and drift."
domain: water
tags:
  - water
  - springs
  - splashes
  - side-view
  - 2d
  - discovered-via-game-dna
status: draft
diagram:
  file: spring-surface-splashes.svg
  alt: "Outline of Side-view water surfaces made of springs, with splashes. Left: the 5 steps of the implementation sequence in order, from \"Step the springs in fixed sub-steps\" to \"Draw the surface, droplets and floaters\". Right: the implementation it describes: Game DNA water-surface module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/water-surface/module/water-surface.js"
    lines: [116, 137]
    sha256: f8d0487112aa41156a5a869c173b1c8c1b758e571784a282aae466019c6d49f3
    licence: MIT
    note: "One spring step: neighbour coupling and tension, damping, a small velocity smoothing, and clamping the amplitude."
implementations:
  - id: lucemia-game-dna-water-surface
    variant: "Game DNA water-surface module"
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
        path: "elements/water-surface/module/water-surface.js"
        lines: [116, 137]
        sha256: f8d0487112aa41156a5a869c173b1c8c1b758e571784a282aae466019c6d49f3
        licence: MIT
        note: "One spring step: neighbour coupling and tension, damping, a small velocity smoothing, and clamping the amplitude."
related:
  - water.heightfield-water-ripples
  - water.footprint-filtered-water-ripples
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

Pool rectangles, bodies with positions and velocities, floaters, and the game clock.

## Reference mechanism

Each pool surface is a row of columns. Each column has a height offset and a velocity. In a fixed sub-step, each column's acceleration comes from the difference to its neighbours, which spreads waves, a tension pulling it back to rest, and damping. Pool walls reflect waves because the edge columns use themselves as the missing neighbour.

Velocities are smoothed slightly so single columns do not spike. Offsets are clamped to a maximum amplitude.

When a body crosses the surface, tested along its path so fast objects are not missed, the columns under it are pushed down and those to the sides up, forming a crown. Droplets are thrown from both edges, more for faster or larger entries. Bodies moving through the surface make a bow wave.

Floaters bob, tilt with the local slope and drift, and push the water slightly themselves.

## Data contract

Inputs: pools, bodies, floaters. Settings: spacing, spread, tension, damping, maximum amplitude. State: column offsets and velocities, droplets. Output: drawn surface and splashes.

## Implementation sequence

1. Step the springs in fixed sub-steps.
2. Detect bodies entering or leaving the surface.
3. Push columns and spawn droplets.
4. Update floaters and their coupling.
5. Draw the surface, droplets and floaters.

## Pitfalls and failure modes

Large steps make springs unstable. Unclamped amplitudes grow too large. Missing fast entries loses splashes.

## Performance notes

Cost is linear in columns per sub-step.

## Test vectors

A dropped object makes a splash and waves that travel to both sides and reflect. Calm water keeps a small swell. A floater bobs with the waves.

## Alternatives

2D fluid simulation. Animated sprite splashes.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
