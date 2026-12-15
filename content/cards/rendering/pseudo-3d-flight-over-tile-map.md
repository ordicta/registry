---
id: rendering.pseudo-3d-flight-over-tile-map
title: "Pseudo-3D flight over a top-down tile map"
summary: "Switch a top-down game into flight: tilt the view until a horizon appears, then draw the tile map as a perspective ground below it, with a sky strip that turns with heading, a mount seen from behind that banks, and altitude shown by scale."
domain: rendering
tags:
  - pseudo-3d
  - flight
  - perspective
  - tile-map
  - mode-7
  - discovered-via-game-dna
status: draft
diagram:
  file: pseudo-3d-flight-over-tile-map.svg
  alt: "Outline of Pseudo-3D flight over a top-down tile map. Left: the 5 steps of the implementation sequence in order, from \"Start the rise when the mount is called\" to \"Draw the banking mount, then reverse the transition on landing\". Right: the implementation it describes: Game DNA pseudo3d-flight module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/pseudo3d-flight/module/pseudo3d-flight.js"
    lines: [390, 400]
    sha256: 78075057a2c7e17825d3f42b1c232d6b98e6e0949d5a7c8bcb7b91e5f1e0bf14
    licence: MIT
    note: "The fixed step while rising into flight: easing altitude and speed, moving forward and wrapping the position."
implementations:
  - id: lucemia-game-dna-pseudo3d-flight
    variant: "Game DNA pseudo3d-flight module"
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
        path: "elements/pseudo3d-flight/module/pseudo3d-flight.js"
        lines: [390, 400]
        sha256: 78075057a2c7e17825d3f42b1c232d6b98e6e0949d5a7c8bcb7b91e5f1e0bf14
        licence: MIT
        note: "The fixed step while rising into flight: easing altitude and speed, moving forward and wrapping the position."
related:
  - camera.third-person-camera
  - physics.banked-turn-flight-control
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

On the walking map the hero calls a mount. During the rise, over a short transition, the view zooms in, turns to the hero's facing and tilts until a horizon appears with sky above it. Altitude and speed ease in with a smooth curve, and the position wraps around the map edges.

In flight the ground is a perspective plane: the host's tile map is baked once into a texture with mip levels, and each ground row below the horizon samples it at a scale set by its distance. The sky is a strip baked once per size, as wide as one full turn of heading, and scrolls sideways as the heading changes.

The mount is drawn from behind with flap frames and bank steps. Landing reverses the transition and settles onto a landing spot.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Start the rise when the mount is called.
2. Ease altitude, speed and tilt to the flight view.
3. Draw the sky strip shifted by heading.
4. Draw the baked tile map as a perspective ground.
5. Draw the banking mount, then reverse the transition on landing.

## Pitfalls and failure modes

Sampling the ground without mip levels shimmers far away. A hard cut into flight is jarring. Wrapping must match the map.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

Rising shows a horizon. Turning changes the sky offset. Landing returns to the top-down view.

## Alternatives

Full 3D flight. Staying top-down with a height shadow.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
