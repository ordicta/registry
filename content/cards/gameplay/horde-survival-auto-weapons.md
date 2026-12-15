---
id: gameplay.horde-survival-auto-weapons
title: "Horde survival with automatic weapons and timed spawns"
summary: "Run a top-down survival game where the player only moves and weapons fire by themselves on timers, such as orbiting blades; spawn enemies on a ring just outside the view, scale their health over time, and offer seeded level-up choices."
domain: gameplay
tags:
  - survival
  - auto-attack
  - spawning
  - horde
  - level-up
  - discovered-via-game-dna
status: draft
diagram:
  file: horde-survival-auto-weapons.svg
  alt: "Outline of Horde survival with automatic weapons and timed spawns. Left: the 5 steps of the implementation sequence in order, from \"Move the hero from input\" to \"Offer a seeded upgrade choice on level up\". Right: the implementation it describes: Game DNA horde-survival module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/horde-survival/module/horde-survival.js"
    lines: [182, 187]
    sha256: 3bdad47976c62c44f1ba0cf9e0314201cfdafa8e659bb258ecc0d822fb2c299d
    licence: MIT
    note: "Spawn ring just beyond the visible area, and the start of spawning an enemy."
implementations:
  - id: lucemia-game-dna-horde-survival
    variant: "Game DNA horde-survival module"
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
        path: "elements/horde-survival/module/horde-survival.js"
        lines: [182, 187]
        sha256: 3bdad47976c62c44f1ba0cf9e0314201cfdafa8e659bb258ecc0d822fb2c299d
        licence: MIT
        note: "Spawn ring just beyond the visible area, and the start of spawning an enemy."
related:
  - gameplay.upgrade-draft
  - gameplay.bullet-pattern-emitter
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

The hero moves from input, with velocity eased toward the input direction. Weapons keep their own cooldown timers and fire without a button: blades orbit the hero, bolts seek the nearest enemy, and other weapons have their own patterns. Enemies are stored in flat arrays and found through a spatial hash built by counting sort, so neighbour queries make no garbage.

New enemies appear on a ring around the camera, a fixed margin beyond the visible area, so they never pop in on screen; the module counts any spawn that would be visible. Enemy health grows with elapsed minutes. Pools hold gems, projectiles, particles and damage numbers.

When experience fills the level bar, the game pauses and offers a seeded choice of upgrades.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Move the hero from input.
2. Tick each weapon's timer and fire automatically.
3. Spawn enemies on the ring outside the view.
4. Update enemies, projectiles and pickups through the spatial hash.
5. Offer a seeded upgrade choice on level up.

## Pitfalls and failure modes

Spawning inside the view looks unfair. Per-object arrays without pooling cause garbage pauses. Unbounded enemy counts slow the game.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

Enemies appear outside the screen. Weapons fire without input. Levelling up pauses for a choice.

## Alternatives

Manual shooting. Wave-based spawning.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
