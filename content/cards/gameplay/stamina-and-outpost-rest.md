---
id: gameplay.stamina-and-outpost-rest
title: "Stamina costs for marching and attacking, with rest sites"
summary: "Give units stamina spent on every march and attack; at zero they are exhausted, so attacks are refused or slower until they recover, and resting at an outpost restores stamina, shown as pips placed clear of the interface."
domain: gameplay
tags:
  - stamina
  - rest
  - exhaustion
  - pips
  - strategy
  - discovered-via-game-dna
status: draft
diagram:
  file: stamina-and-outpost-rest.svg
  alt: "Outline of Stamina costs for marching and attacking, with rest sites. Left: the 5 steps of the implementation sequence in order, from \"Apply costs for marches and attacks\" to \"Place and draw pip strips\". Right: the implementation it describes: Game DNA stamina-rest module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/stamina-rest/module/stamina-rest.js"
    lines: [157, 160]
    sha256: fe25755725d73ff20d0b4f84704be3f628f18af59635ea8770ca781bcb5aef79
    licence: MIT
    note: "Section of the module that applies stamina changes."
implementations:
  - id: lucemia-game-dna-stamina-rest
    variant: "Game DNA stamina-rest module"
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
        path: "elements/stamina-rest/module/stamina-rest.js"
        lines: [157, 160]
        sha256: fe25755725d73ff20d0b4f84704be3f628f18af59635ea8770ca781bcb5aef79
        licence: MIT
        note: "Section of the module that applies stamina changes."
related:
  - gameplay.energy-turn-system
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

Units with stamina, movement and attack actions, rest sites, and a turn or real-time clock.

## Reference mechanism

Each march and attack costs stamina. Costs depend on a pace setting, with presets for different clocks. When stamina reaches zero the unit is exhausted: attacks are refused, or it moves and swings more slowly, until it recovers.

Rest sites such as outposts restore stamina when the unit stays there. In real time, a site may need to be held alone for a capture time.

The shown value follows the real one: refills tick up pip by pip on a turn clock, while drains show at once. Pip strips are placed in a slot clear of the interface, other units and other strips, trying above, below, then a compact badge beside the unit, and hidden while the interface covers every slot.

## Data contract

Inputs: units, actions, sites, clock. Settings: costs, pace, recovery. State: stamina per unit, site captures. Output: allowed actions and pip displays.

## Implementation sequence

1. Apply costs for marches and attacks.
2. Mark exhausted units at zero.
3. Refuse or slow their attacks.
4. Restore stamina at rest sites.
5. Place and draw pip strips.

## Pitfalls and failure modes

Costs that are too high stall play. Displays covering units hide information. Exhaustion rules must be clear to players.

## Performance notes

Small updates per unit.

## Test vectors

Marching lowers stamina. An exhausted unit cannot attack. Resting at an outpost refills pips.

## Alternatives

Action points per turn. Cooldowns.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
