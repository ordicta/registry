---
id: physics.kart-drift-charge-boost
title: "Kart drift that charges a staged boost"
summary: "Reward drifting in an arcade kart racer: hop and slide into a turn on a drift press, charge a boost while drifting, and release it as a boost whose length depends on the charge level."
domain: physics
tags:
  - kart
  - drift
  - boost
  - racing
  - arcade
  - discovered-via-game-dna
status: draft
diagram:
  file: kart-drift-charge-boost.svg
  alt: "Outline of Kart drift that charges a staged boost. Left: the 5 steps of the implementation sequence in order, from \"Read steering, throttle and drift input\" to \"End the drift and boost by level on release\". Right: the implementation it describes: Game DNA elements/kart-racer-3d/module/kart-racer-3d.js module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/kart-racer-3d/module/kart-racer-3d.js"
    lines: [774, 792]
    sha256: 03d48e3cf112d64f7a1b1c56ace664c1d4ae9f7869e1ba394a0c75049fd1dab1
    licence: MIT
    note: "Drift handling: starting a drift on a fresh press while steering at speed, ending it on release, low speed, off-road or walls, boosting by level, and charging faster on tighter steering."
implementations:
  - id: lucemia-game-dna-kart-racer-3d
    variant: "Game DNA kart-racer-3d module"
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
        path: "elements/kart-racer-3d/module/kart-racer-3d.js"
        lines: [774, 792]
        sha256: 03d48e3cf112d64f7a1b1c56ace664c1d4ae9f7869e1ba394a0c75049fd1dab1
        licence: MIT
        note: "Drift handling: starting a drift on a fresh press while steering at speed, ending it on release, low speed, off-road or walls, boosting by level, and charging faster on tighter steering."
related:
  - physics.vehicle-suspension
  - physics.mini-golf-ball-and-wall-collisions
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

A kart moves with arcade handling: throttle, braking, steering and grip that pulls its velocity toward its facing.

A drift starts on a fresh drift press while the kart is on the ground, steering more than a small amount and moving fast enough. The kart hops, locks the drift direction to the steering side, and slides with reduced grip.

While drifting on the ground, charge builds over time, faster when steering into the drift. Charge thresholds give levels one to three. The drift ends on release, when too slow, off-road or hitting a wall. On release at a level, the kart gets a boost lasting longer for higher levels, and for a moment afterwards the tyres grip hard.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Read steering, throttle and drift input.
2. Start a drift on a fresh press while steering at speed.
3. Slide with lower grip and build charge.
4. Map charge to a level.
5. End the drift and boost by level on release.

## Pitfalls and failure modes

Drifting while slow feels loose. Holding drift without steering into it charges slowly. Boosts stacking with pads need caps.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

Releasing after a long drift gives a longer boost. Releasing early gives no boost. A wall ends the drift.

## Alternatives

Simple grip turns. Simulation racing physics.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
