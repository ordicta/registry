---
id: gameplay.on-map-attack-exchange
title: "Attack exchanges played out on the map"
summary: "Play a tactics attack where the map units stand: pause the world, plan the exchange once, step fighters apart so sprites never overlap, then animate lunges, hits, flashes, damage numbers and counters on a timeline and return units to tiles."
domain: gameplay
tags:
  - tactics
  - combat
  - animation
  - timeline
  - map
  - discovered-via-game-dna
status: draft
diagram:
  file: on-map-attack-exchange.svg
  alt: "Outline of Attack exchanges played out on the map. Left: the 5 steps of the implementation sequence in order, from \"Pause the world and read both fighters\" to \"Return units to their tiles and resume\". Right: the implementation it describes: Game DNA on-map-skirmish module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/on-map-skirmish/module/on-map-skirmish.js"
    lines: [179, 190]
    sha256: 9d198cbabc4fb8f2c1496aec3862b3782f8836607ea1621e8b2bad81362336a4
    licence: MIT
    note: "Planning the exchange once at play time: reading both fighters, their boxes and the direction between them."
implementations:
  - id: lucemia-game-dna-on-map-skirmish
    variant: "Game DNA on-map-skirmish module"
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
        path: "elements/on-map-skirmish/module/on-map-skirmish.js"
        lines: [179, 190]
        sha256: 9d198cbabc4fb8f2c1496aec3862b3782f8836607ea1621e8b2bad81362336a4
        licence: MIT
        note: "Planning the exchange once at play time: reading both fighters, their boxes and the direction between them."
related:
  - gameplay.side-view-clash-cut-in
  - ui.combat-forecast-window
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

When an attack happens, the world is paused and the exchange is planned once. The plan reads the attacker and defender, their drawn boxes, teams, health and names, and computes the screen direction from one to the other and the facing each should show.

Along the attack axis the two fighters are eased apart so their drawn boxes never overlap and a lunge stops short of the target. A boss stays put and the other fighter takes the whole step. The game's own positions are not changed.

The scene is then a function of a clock through a fixed timeline: approach, lunge, hit flash, damage numbers, recoil, counterattack if any, and return. Flash and hurt layers are drawn from an offscreen copy so sprites stay opaque.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Pause the world and read both fighters.
2. Compute direction, facing and stand-off offsets.
3. Lay out the timeline of lunges, hits and counters.
4. Draw the scene from the clock, with flashes and numbers.
5. Return units to their tiles and resume.

## Pitfalls and failure modes

Overlapping sprites hide the hit. Changing the game's positions breaks tile logic. Planning every frame wastes work.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

Two adjacent units separate slightly during the exchange. The hit flash appears on the timeline. Units end on their original tiles.

## Alternatives

Separate battle screens. Instant damage without animation.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
